#!/usr/bin/env python3
"""Scroll check for the Orbit demo: nothing may draw over the sticky bars, and scrolling must stay smooth.
Usage: python scroll-check.py <folder-of-html> [--max-task 200]
Each page scrolls down and back up in steps at 1280 px and at 390 px (phone, CPU 4x slower).
Fails (exit 1) on:
  overlap  page content drawn on top of the top bar (or the phone bottom bar) at any scroll position,
           or an open menu that floats over a bar or away from its button while the page scrolls
  collide  on a phone, two fixed layers (bottom bar, + button, toasts, chat dock...) cover each other
  lag      a main-thread task longer than --max-task ms while scrolling
Reports (does not fail): the slowest frame per page.
Needs: pip install playwright && playwright install chromium"""
import argparse, asyncio, collections, glob, os, subprocess, sys, time
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder')
ap.add_argument('--max-task', type=int, default=200); ap.add_argument('--port', type=int, default=8803)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
INIT = """window.__long = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__long.push(e.duration))).observe({ type: 'longtask', buffered: false }); } catch (e) {}"""
# topmost element at points along each bar; anything not inside the bar, an open layer or a toast counts
PROBE = r"""() => {
  const bars = [...document.querySelectorAll('.st-topbar, .st-sitehead, .st-bottomnav')].filter(b => { const s = getComputedStyle(b); return s.display !== 'none' && (s.position === 'sticky' || s.position === 'fixed'); });
  const out = [], d = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  for (const b of bars) {
    const r = b.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight || r.height < 8) continue;
    for (const f of [0.08, 0.3, 0.5, 0.7, 0.92]) {
      const x = r.left + r.width * f, y = r.top + r.height / 2, e = document.elementFromPoint(x, y);
      if (!e || b.contains(e)) continue;
      if (e.closest('[popover], dialog[open], .st-menu, .st-toasts, .st-toast, .st-chatdock, .st-skip, .st-scrim, [role=menu], [role=dialog]')) continue;
      out.push(d(b) + ' covered by ' + d(e));
    }
  }
  return out; }"""

# phone only: fixed layers that cover each other (a toast over the + button, the + button over the bottom bar)
COLLIDE = r"""() => {
  if (window.Strand && Strand.toast) Strand.toast({ title: 'Check' });
  const skip = '[data-st-consent], .st-scrim, dialog, [popover], .st-skip, [aria-hidden=true]';
  const els = [...document.querySelectorAll('body *')].filter(e => {
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    return s.position === 'fixed' && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 4 && r.height > 4
      && r.width * r.height < innerWidth * innerHeight * 0.5 && !e.closest(skip); });
  const top = els.filter(e => !els.some(o => o !== e && o.contains(e)));
  const d = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '');
  const out = [];
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
    const a = top[i].getBoundingClientRect(), b = top[j].getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 4 && h > 4) out.push(d(top[i]) + ' and ' + d(top[j]) + ' overlap');
  }
  return out; }"""

async def run(pg, base, name, step):
    await pg.goto(base + name); await pg.wait_for_timeout(300)
    collide = set()
    if pg.viewport_size['width'] < 500:
        collide = set(await pg.evaluate(COLLIDE)); await pg.wait_for_timeout(50)
    await pg.evaluate('window.__long = []')
    h = await pg.evaluate('document.documentElement.scrollHeight - innerHeight')
    seen, slow = set(), 0.0
    if h < 200: return collide, 0.0, []
    stops = list(range(0, min(h, 4000) + 1, step)); stops += stops[-2::-1]
    for y in stops:
        t = await pg.evaluate("y => new Promise(r => { const t0 = performance.now(); scrollTo(0, y); requestAnimationFrame(() => requestAnimationFrame(() => r(performance.now() - t0))); })", y)
        slow = max(slow, t)
        await pg.wait_for_timeout(40)
        for o in await pg.evaluate(PROBE): seen.add(o)
    # an open menu must stay next to the button that opened it, or close; it may never float over a bar
    await pg.evaluate('scrollTo(0, 400)'); await pg.wait_for_timeout(150)
    i = await pg.evaluate("""() => [...document.querySelectorAll('[popovertarget]')].findIndex(b => { const r = b.getBoundingClientRect();
        return !b.closest('.st-topbar, .st-sitehead, .st-bottomnav, [popover]') && r.top > 120 && r.bottom < innerHeight - 120 && r.width > 0; })""")
    if i >= 0:
        btn = pg.locator('[popovertarget]').nth(i); await btn.click(); await pg.wait_for_timeout(200)
        await pg.mouse.move(200, 400)
        for dy in (-120, -120, -120, -120, 240, 240):
            await pg.mouse.wheel(0, dy); await pg.wait_for_timeout(120)
            bad = await pg.evaluate("""i => { const b = document.querySelectorAll('[popovertarget]')[i], p = document.getElementById(b.getAttribute('popovertarget'));
                let open = p.hasAttribute('data-popover-open'); try { open = open || p.matches(':popover-open'); } catch (e) {}
                if (!open) return null;
                const r = p.getBoundingClientRect(), o = b.getBoundingClientRect();
                const bar = [...document.querySelectorAll('.st-topbar, .st-sitehead')].map(x => x.getBoundingClientRect()).find(x => x.height > 8 && x.bottom > 0);
                if (bar && r.top < bar.bottom - 2 && r.bottom > bar.top) return 'menu over the top bar';
                if (Math.min(Math.abs(r.top - o.bottom), Math.abs(o.top - r.bottom)) > 16) return 'menu left its button';
                return null; }""", i)
            if bad: seen.add(bad + ' after scrolling'); break
        await pg.keyboard.press('Escape')
    return seen | collide, slow, await pg.evaluate('window.__long')

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'; found = collections.defaultdict(set); slowest = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            for w, h, throttle, step in ((1280, 900, 1, 300), (390, 844, 4, 250)):
                ctx = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 500, has_touch=w < 500)
                await ctx.add_init_script(INIT); pg = await ctx.new_page()
                if throttle > 1:
                    cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': throttle})
                for name in pages:
                    seen, slow, longs = await run(pg, base, name, step)
                    for o in seen: found[('collide' if o.endswith(' overlap') else 'overlap', w, o)].add(name)
                    worst = max(longs, default=0)
                    if worst > a.max_task: found[('lag', w, f'task of {int(worst)} ms while scrolling')].add(name)
                    slowest.append((slow, w, name))
                await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    for s, w, n in sorted(slowest, reverse=True)[:5]: print(f'frame    {w:5} {s:6.0f} ms  {n}')
    for (kind, w, what), names in sorted(found.items()):
        print(f'{kind:8} {w:5} {what}  [{len(names)} pages, e.g. {sorted(names)[0]}]')
    print('scroll findings:', len(found))
    sys.exit(1 if found else 0)

asyncio.run(main())
