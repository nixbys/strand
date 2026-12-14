#!/usr/bin/env python3
"""Checks what only appears after a click: menus and their submenus, popovers, dialogs, dropdowns,
tooltips and disclosures. Every trigger on every page is opened, one level of submenus is followed,
and each surface that opens is checked for:
  icon      an icon squeezed under 10px (a control sized for something else)
  target    a control under 24 x 24 px (links inside running text are exempt)
  clipped   text cut off without an ellipsis
  overlap   two pieces of text drawn on top of each other
  column    rows of a list or menu whose text starts 2 to 12px away from the other rows
  offscreen a surface that opens partly outside the window
Usage: open-check.py <folder> [--widths 1280,390]. Mark a deliberate case with data-st-align on the surface.
Needs: pip install playwright && playwright install chromium"""
import sys, glob, os, argparse, subprocess, time, collections
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--widths', default='1280,390'); ap.add_argument('--port', type=int, default=8794); a = ap.parse_args()
SURF = "dialog[open], [popover], [role=menu], [role=listbox], [role=dialog], [role=tooltip], .st-pl-menu, details[open] > :not(summary)"
TRIG = "[aria-haspopup]:not([aria-haspopup=false]), [aria-expanded=false], [data-st-open], [popovertarget], summary, [data-a=settings]"
JS = r"""([mode, SURF, TRIG]) => {
 const vis = e => e.checkVisibility && e.checkVisibility({checkVisibilityCSS: true}) && e.getBoundingClientRect().width > 0 && (!e.matches('[popover]') || e.matches(':popover-open'));
 const d = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className == 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
 const surfaces = () => [...document.querySelectorAll(SURF)].filter(vis);
 if (mode === 'mark') { document.querySelectorAll('[data-oc-pre]').forEach(e => e.removeAttribute('data-oc-pre')); surfaces().forEach(e => e.setAttribute('data-oc-pre', '')); return null; }
 if (mode === 'triggers') return [...document.querySelectorAll(TRIG)].filter(e => vis(e) && !e.closest(SURF) && !e.closest('[aria-hidden=true],[inert]')).slice(0, 40).map((e, i) => { e.setAttribute('data-oc-t', i); return [i, d(e)]; });
 if (mode === 'subs') { const s = surfaces().filter(e => !e.hasAttribute('data-oc-pre')); const out = []; s.forEach(x => x.querySelectorAll('[data-sub], [aria-haspopup]:not([aria-haspopup=false])').forEach(e => { if (vis(e)) { e.setAttribute('data-oc-s', out.length); out.push([out.length, d(e)]); } })); return out.slice(0, 8); }
 const res = [], S = surfaces().filter(e => !e.hasAttribute('data-oc-pre') && !e.closest('[data-st-align]'));
 for (const s of S) {
  const sr = s.getBoundingClientRect(), name = d(s);
  if (sr.left < -1 || sr.right > innerWidth + 1) res.push(['offscreen', name, Math.round(sr.left) + '..' + Math.round(sr.right)]);
  s.querySelectorAll('svg').forEach(v => { if (!vis(v)) return; const r = v.getBoundingClientRect(); if ((r.width < 10 || r.height < 10) && !v.closest('.st-sr')) res.push(['icon', name + ' > ' + d(v.parentElement), Math.round(r.width) + 'x' + Math.round(r.height)]); });
  s.querySelectorAll('a[href],button,input:not([type=hidden]),select,[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=option]').forEach(e => { if (!vis(e)) return; const lb = e.matches('input[type=checkbox],input[type=radio],input[type=file]') && e.closest('label'); const r = (lb || e).getBoundingClientRect();
   const inline = e.matches('a') && getComputedStyle(e).display === 'inline'; if (!inline && (r.width < 24 || r.height < 24) && !e.matches('input[type=checkbox],input[type=radio],input[type=range]')) res.push(['target', name + ' > ' + d(e), Math.round(r.width) + 'x' + Math.round(r.height)]); });
  s.querySelectorAll('*').forEach(e => { if (!vis(e) || e.children.length || !e.textContent.trim()) return; const cs = getComputedStyle(e); if (cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2) res.push(['clipped', name + ' > ' + d(e), e.textContent.trim().slice(0, 24)]); });
  const outside = (e, r) => { for (let p = e.parentElement; p && p !== s.parentElement; p = p.parentElement) { const c = getComputedStyle(p); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') { const b = p.getBoundingClientRect(); if (r.bottom <= b.top + 1 || r.top >= b.bottom - 1 || r.right <= b.left + 1 || r.left >= b.right - 1) return true; } } return false; };
  const L = [], w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); let n;
  while (n = w.nextNode()) { if (!n.textContent.trim() || !vis(n.parentElement) || n.parentElement.closest('.st-sr')) continue; const g = document.createRange(); g.selectNodeContents(n); const r = [...g.getClientRects()].filter(r => r.width > 2 && r.height > 2)[0]; if (r && !outside(n.parentElement, r)) L.push({e: n.parentElement, r, t: n.textContent.trim().slice(0, 20)}); }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j]; if (p.e.contains(q.e) || q.e.contains(p.e)) continue;
   const x = Math.min(p.r.right, q.r.right) - Math.max(p.r.left, q.r.left), y = Math.min(p.r.bottom, q.r.bottom) - Math.max(p.r.top, q.r.top); if (x > 3 && y > 4) res.push(['overlap', name, p.t + ' / ' + q.t]); }
  // rows of a menu or list: the first text of each row should start in one column
  const list = s.matches('[role=menu],[role=listbox],.st-pl-menu,.st-menu,ul,ol') ? s : s.querySelector('[role=menu],[role=listbox],.st-menu');
  if (list) { const rows = [...list.children].filter(vis), starts = [];
   for (const r of rows) { const w2 = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let m, x = null; while (m = w2.nextNode()) { if (!m.textContent.trim() || !vis(m.parentElement) || m.parentElement.closest('small,kbd,.st-kbd,.st-badge,.st-sr')) continue; const g = document.createRange(); g.selectNodeContents(m); const rr = g.getClientRects()[0]; if (rr) { x = rr.left; break; } } if (x !== null) starts.push([x, r]); }
   if (starts.length >= 3) { const c = {}; starts.forEach(([x]) => { const k = Math.round(x); c[k] = (c[k] || 0) + 1; }); const mode = +Object.entries(c).sort((p, q) => q[1] - p[1])[0][0];
    starts.forEach(([x, r]) => { const off = Math.abs(x - mode); if (off >= 2 && off <= 12) res.push(['column', name + ' > ' + d(r), Math.round(off) + 'px']); }); } }
 }
 return res;
}"""
CLOSE = """() => { document.querySelectorAll('dialog[open]').forEach(x => { if (!x.hasAttribute('data-oc-pre')) x.close(); });
 document.querySelectorAll('[popover]').forEach(x => { try { if (x.matches(':popover-open') && !x.hasAttribute('data-oc-pre')) x.hidePopover(); } catch (e) {} });
 document.querySelectorAll('details[open]').forEach(x => { if (!x.querySelector(':scope > [data-oc-pre]')) x.open = false; }); }"""
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
found = collections.defaultdict(set)
def run(g, pg):
    for r in g.evaluate(JS, ['check', SURF, TRIG]): found[tuple(r[:2])].add((pg, r[2]))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    for w in map(int, a.widths.split(',')):
        c = b.new_context(viewport={'width': w, 'height': 900 if w > 640 else 844}, is_mobile=w <= 640, has_touch=w <= 640)
        c.add_init_script("try{localStorage.setItem('orbit-consent',JSON.stringify({cats:{},at:'check'}))}catch(e){}")
        g = c.new_page(); url = lambda pg: f'http://localhost:{a.port}/{pg}'
        for pg in pages:
            g.goto(url(pg)); g.wait_for_timeout(300)
            g.evaluate(JS, ['mark', SURF, TRIG]); trig = g.evaluate(JS, ['triggers', SURF, TRIG])
            for i, desc in trig:
                try:
                    if g.url.split('#')[0].split('?')[0] != url(pg):
                        g.goto(url(pg)); g.wait_for_timeout(300); g.evaluate(JS, ['mark', SURF, TRIG]); g.evaluate(JS, ['triggers', SURF, TRIG])
                    t = g.locator(f'[data-oc-t="{i}"]')
                    if not t.count() or not t.is_visible(): continue
                    t.click(timeout=1500); g.wait_for_timeout(200)
                    run(g, pg)
                    for j, sd in g.evaluate(JS, ['subs', SURF, TRIG]):
                        s = g.locator(f'[data-oc-s="{j}"]')
                        if s.count() and s.is_visible():
                            s.click(timeout=1500); g.wait_for_timeout(150); run(g, pg)
                            g.keyboard.press('Escape'); g.evaluate(CLOSE); g.wait_for_timeout(100)
                            if g.locator(f'[data-oc-t="{i}"]').is_visible(): g.locator(f'[data-oc-t="{i}"]').click(timeout=1500); g.wait_for_timeout(150)
                    g.keyboard.press('Escape'); g.evaluate(CLOSE); g.wait_for_timeout(100)
                    if g.evaluate("[...document.querySelectorAll('dialog[open]')].some(d => !d.hasAttribute('data-oc-pre'))"):
                        g.goto(url(pg)); g.wait_for_timeout(300); g.evaluate(JS, ['mark', SURF, TRIG]); g.evaluate(JS, ['triggers', SURF, TRIG])
                except Exception:
                    g.goto(url(pg)); g.wait_for_timeout(300); g.evaluate(JS, ['mark', SURF, TRIG]); g.evaluate(JS, ['triggers', SURF, TRIG])
        c.close()
    b.close()
srv.terminate()
for (k, sel), xs in sorted(found.items()):
    ps = sorted({x[0] for x in xs}); print(f'{k:9} {sel[:80]:80} {sorted(xs)[0][1]:>12}  [{len(ps)} pages, e.g. {", ".join(ps[:3])}]')
print(f'open-surface findings: {len(found)}'); sys.exit(1 if found else 0)
