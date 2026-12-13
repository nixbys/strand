#!/usr/bin/env python3
"""Layout-shift check for the Orbit demo: does the page jump while it loads?
Usage: python cls-check.py <folder-of-html> [--max 0.1] [--font-delay 600]
Each page loads on a phone profile (390 px, CPU 4x slower) with web fonts held back, as on a slow network,
so the fallback font shows first and is then swapped. Fails (exit 1) when a page's cumulative layout shift
(CLS) is above --max, the "good" threshold in Core Web Vitals.
Needs: pip install playwright && playwright install chromium"""
import argparse, asyncio, glob, os, subprocess, sys, time
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder')
ap.add_argument('--max', type=float, default=0.1); ap.add_argument('--font-delay', type=int, default=600)
ap.add_argument('--port', type=int, default=8797)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
OBSERVE = """window.__cls = 0; window.__shifts = [];
new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value;
  window.__shifts.push([e.value, (e.sources || []).map(s => s.node ? (s.node.nodeName + '.' + (s.node.className && s.node.className.baseVal === undefined ? s.node.className : '')).slice(0, 40) : '?').join(' ')]); } })
  .observe({ type: 'layout-shift', buffered: true });"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'; res = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            await ctx.add_init_script(OBSERVE)
            async def slow(route):
                await asyncio.sleep(a.font_delay / 1000); await route.continue_()
            await ctx.route('**/*.woff2', slow)
            pg = await ctx.new_page()
            cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            for name in pages:
                await pg.goto(base + name, wait_until='load'); await pg.wait_for_timeout(1200)
                cls, shifts = await pg.evaluate('[window.__cls, window.__shifts]')
                res.append((cls, name, sorted(shifts, reverse=True)[:2]))
            await b.close()
    finally:
        srv.terminate()
    res.sort(reverse=True)
    for cls, name, shifts in res[:8]: print(f'{cls:.3f}  {name}  {shifts}')
    bad = [r for r in res if r[0] > a.max]
    print(f'pages over {a.max}: {len(bad)} of {len(res)}')
    sys.exit(1 if bad else 0)

asyncio.run(main())
