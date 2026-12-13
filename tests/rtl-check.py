#!/usr/bin/env python3
"""Right-to-left check: does every page mirror cleanly under dir="rtl" (Arabic, Hebrew, Persian)?
Usage: python rtl-check.py <folder-of-html> [--widths 390,1280] [--tolerance 2]
Each page loads twice, left to right and right to left. Every visible block-level box (not inline text runs,
which keep their own order inside a line) must sit at the mirrored position: its left edge in one direction
equals the viewport width minus its right edge in the other, within --tolerance px. Inline-level boxes
(inline-block badges, <kbd>) are skipped too: inside an English phrase they keep left-to-right order, as they should.
Fails (exit 1) on:
  mirror   a box that did not move to the mirrored position (a physical left/right left in the CSS or a script)
  icon     an arrow or chevron that kept pointing the same way
  keys     in a tab list, ArrowLeft does not move to the next tab (the next item is on the left)
Left alone on purpose: SVG internals (charts), video timelines (they play left to right in every language), and the
contents of any container set to the other direction, such as one-time code inputs.
Run tests/layout-check.py --dir rtl as well for spill and overlap in right-to-left.
Needs: pip install playwright && playwright install chromium"""
import argparse, asyncio, collections, glob, os, subprocess, sys, time
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder')
ap.add_argument('--widths', default='390,1280'); ap.add_argument('--tolerance', type=float, default=2)
ap.add_argument('--port', type=int, default=8806)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))

BOXES = r"""() => {
  const out = [], all = document.querySelectorAll('body *');
  for (let i = 0; i < all.length; i++) {
    const e = all[i];
    if (e.closest('svg, .st-pl-bar, [dir="ltr"], [aria-hidden="true"], [popover]:not(:popover-open), dialog:not([open])')) continue;
    // a container set to the other direction on purpose (code inputs): its children keep their own order
    if (e.parentElement && getComputedStyle(e.parentElement).direction !== getComputedStyle(document.documentElement).direction) continue;
    const s = getComputedStyle(e);
    if (s.display.startsWith('inline') || s.display === 'contents' || s.visibility === 'hidden') continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;  // 1 px boxes are visually hidden text
    out.push([i, r.left, r.right, r.top, (e.tagName + '.' + (typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')).slice(0, 50)]);
  }
  const flip = [...document.querySelectorAll('.st-ico--flip')].filter(e => !e.closest('.st-pl-bar, [dir="ltr"]') && e.getBoundingClientRect().width)
    .map(e => new DOMMatrix(getComputedStyle(e).transform).a);
  return [all.length, out, flip, document.documentElement.scrollWidth - innerWidth];
}"""

async def snap(pg, url, rtl):
    await pg.goto(url)
    if rtl: await pg.evaluate("document.documentElement.dir = 'rtl'")
    await pg.wait_for_timeout(400); await pg.evaluate('scrollTo(0, 0)')
    return await pg.evaluate(BOXES)

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'; found = collections.defaultdict(set); skipped = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            for vw in map(int, a.widths.split(',')):
                ctx = await b.new_context(viewport={'width': vw, 'height': 900}, reduced_motion='reduce'); pg = await ctx.new_page()
                for name in pages:
                    n1, ltr, _, _ = await snap(pg, base + name, False)
                    n2, rtl, flip, over = await snap(pg, base + name, True)
                    if n1 != n2: skipped.append(f'{vw} {name}'); continue
                    if over > 1: found[('scroll', vw, f'page scrolls sideways by {over} px')].add(name)
                    at = {i: (l, r, t, d) for i, l, r, t, d in ltr}
                    bad = set()
                    for i, l, r, t, d in rtl:
                        if i not in at: continue
                        L, Rr, T, _ = at[i]
                        if abs(t - T) > a.tolerance: continue  # different line wrapping, not a mirroring question
                        if abs(l - (vw - Rr)) > a.tolerance and abs(r - (vw - L)) > a.tolerance:
                            bad.add((i, d))
                    # report the outermost boxes only: children of a box that did not mirror follow it
                    idx = sorted(bad)
                    for i, d in idx[:3]: found[('mirror', vw, d)].add(name)
                    if any(x > 0 for x in flip): found[('icon', vw, 'arrow or chevron not mirrored')].add(name)
                    if vw == int(a.widths.split(',')[-1]) and await pg.locator('[data-st-tabs] [role=tab]').count() > 1:
                        await pg.locator('[data-st-tabs] [role=tab]').first.focus(); await pg.keyboard.press('ArrowLeft')
                        if not await pg.evaluate("document.activeElement === document.querySelectorAll('[data-st-tabs] [role=tab]')[1]"):
                            found[('keys', vw, 'ArrowLeft does not move to the next tab')].add(name)
                await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    for (kind, w, what), names in sorted(found.items()):
        print(f'{kind:7} {w:5} {what}  [{len(names)} pages, e.g. {sorted(names)[0]}]')
    if skipped: print('skipped (content differs between loads):', ', '.join(skipped))
    print('rtl findings:', len(found))
    sys.exit(1 if found else 0)

asyncio.run(main())
