#!/usr/bin/env python3
"""Icon and text alignment check for Strand pages.
Usage: python icon-align-check.py <folder-of-html> [--widths 390,768,1280] [--engines chromium,firefox] [--tol 1.5]
For every visible icon (svg.st-ico) that sits on the same line as text, compares the icon's
vertical centre with the centre of that text line. Fails (exit 1) when they differ by more than
--tol px, so icons never ride high or low next to their labels (see docs/ALIGNMENT.md).
Ignored on purpose: icons stacked above or below text (cards, bottom nav), closed popovers and
dialogs, aria-hidden subtrees, and elements marked data-st-align="reason".
Needs: pip install playwright && playwright install chromium firefox"""
import argparse, asyncio, collections, glob, os, subprocess, sys, time
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder')
ap.add_argument('--widths', default='390,768,1280'); ap.add_argument('--engines', default='chromium,firefox')
ap.add_argument('--tol', type=float, default=1.5); ap.add_argument('--port', type=int, default=8793)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))

JS = r"""(tol) => {
 const skip = '[hidden],[aria-hidden=true]:not(svg),[popover]:not(:popover-open),dialog:not([open]),[data-st-align]';
 const d = e => e.tagName.toLowerCase() + (typeof e.className == 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
 const shown = e => { for (; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
 const vh=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.position==='absolute'&&(s.clip!=='auto'||s.clipPath!=='none')&&r.width<=1&&r.height<=1};
 const out = [];
 document.querySelectorAll('svg.st-ico').forEach(svg => {
  const p = svg.parentElement; if (!p || svg.closest(skip) || !shown(svg)) return;
  const r = svg.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
  const cy = r.top + r.height / 2;
  // the nearest text on the same line: direct text nodes or sibling elements without their own icon
  let best = null;
  for (const n of p.childNodes) {
   if (n === svg) continue;
   if (n.nodeType === 1 && (n.matches('svg,img,.st-avatar,.st-badge,.st-dot,.st-kbd,input,select,textarea') || n.querySelector('svg,img'))) continue;
   if (n.nodeType !== 1 && n.nodeType !== 3) continue;
   if (!n.textContent.trim()) continue;
   if (n.nodeType === 1 && (!shown(n) || vh(n))) continue;
   const g = document.createRange(); g.selectNodeContents(n);
   const lines = [...g.getClientRects()].filter(x => x.width > 2 && x.height > 4);
   for (const l of lines) {
    if (l.bottom < r.top || l.top > r.bottom) continue;          // not on the icon's line
    const dist = Math.min(Math.abs(l.left - r.right), Math.abs(r.left - l.right));
    if (!best || dist < best.dist) best = {l, dist, t: n.textContent.trim().slice(0, 20)};
   }
  }
  if (!best || best.dist > 24) return;
  const dy = cy - (best.l.top + best.l.height / 2);
  if (Math.abs(dy) > tol) out.push([d(p), d(p.parentElement || p), best.t, Math.round(dy * 10) / 10, Math.round(r.height)]);
 });
 return out; }"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    found = collections.defaultdict(list)
    try:
        async with async_playwright() as p:
            for eng in a.engines.split(','):
                b = await getattr(p, eng).launch()
                for w in [int(x) for x in a.widths.split(',')]:
                    pg = await b.new_page(viewport={'width': w, 'height': 900})
                    for name in pages:
                        await pg.goto(f'http://localhost:{a.port}/{name}'); await pg.wait_for_timeout(250)
                        for el, parent, text, dy, h in await pg.evaluate(JS, a.tol):
                            found[(el, parent)].append((eng, w, name, text, dy, h))
                    await pg.close()
                await b.close()
    finally:
        srv.terminate()
    for (el, parent), hits in sorted(found.items(), key=lambda kv: -len(kv[1])):
        dys = sorted({h[4] for h in hits}); eng = sorted({h[0] for h in hits}); ex = hits[0]
        print(f'{len(hits):4}x  {el}  (in {parent})  dy {dys[0]}..{dys[-1]} px  icon {ex[5]}px  {",".join(eng)}  e.g. {ex[2]} @{ex[1]} "{ex[3]}"')
    print(f'icon alignment findings: {len(found)} components')
    sys.exit(1 if found else 0)

asyncio.run(main())
