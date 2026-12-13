#!/usr/bin/env python3
"""Performance matrix for the Orbit demo: how do pages load and respond on slower networks and devices?
Usage: python perf-check.py <folder-of-html> [--pages feed,chat,...] [--all]
Every page loads cold (cache off) under three profiles, set through the Chrome DevTools Protocol:
  desktop   1280 px, fast 4G (9 Mbps down, 60 ms round trip), full CPU                 report only
  phone     390 px, slow 4G (1.6 Mbps, 150 ms), CPU 4x slower                           GATED
  low-end   390 px, 3G (0.4 Mbps, 400 ms), CPU 6x slower, 2 CPU cores, memory pressure   report only
Measured per page: largest contentful paint (LCP), load event, layout shift (CLS), the longest task while
scrolling, the slowest response to a click (input to next paint, from the Event Timing API; "–" when the
page has no in-place control in view), and the bytes transferred.
Fails (exit 1) when a page on the phone profile misses a Core Web Vitals "good" threshold:
LCP over 2.5 s, CLS over 0.1, a click slower than 200 ms, or a task over 200 ms while scrolling.
Needs: pip install playwright && playwright install chromium"""
import argparse, asyncio, glob, os, subprocess, sys, time
from playwright.async_api import async_playwright

PAGES = 'index,feed,chat,watch,shop,admin-calendar,admin-tasks,admin-inbox'
ap = argparse.ArgumentParser(); ap.add_argument('folder')
ap.add_argument('--pages', default=PAGES); ap.add_argument('--all', action='store_true')
ap.add_argument('--port', type=int, default=8805)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html'))) if a.all \
    else [p + '.html' for p in a.pages.split(',')]

def net(mbps, rtt, up):
    return {'offline': False, 'latency': rtt, 'downloadThroughput': mbps * 125000, 'uploadThroughput': up * 125000}
# name, width, height, network, CPU slowdown, CPU cores (None = real), memory pressure, gated
PROFILES = [
    ('desktop', 1280, 900, net(9, 60, 1.5), 1, None, False, False),
    ('phone', 390, 844, net(1.6, 150, 0.75), 4, None, False, True),
    ('low-end', 390, 844, net(0.4, 400, 0.4), 6, 2, True, False),
]
LIMIT = {'lcp': 2500, 'cls': 0.1, 'click': 200, 'task': 200}

OBSERVE = """window.__p = { lcp: 0, cls: 0, long: [], ev: [] };
const __o = (type, f, extra) => { try { new PerformanceObserver(l => l.getEntries().forEach(f)).observe(Object.assign({ type, buffered: true }, extra)); } catch (e) {} };
__o('largest-contentful-paint', e => { __p.lcp = e.startTime; });
__o('layout-shift', e => { if (!e.hadRecentInput) __p.cls += e.value; });
__o('longtask', e => __p.long.push(e.duration));
__o('event', e => __p.ev.push(e.duration), { durationThreshold: 16 });"""
# buttons that change the page in place without leaving it
CLICKABLE = '[popovertarget], [role=tab], button[aria-expanded], .st-switch input'

async def measure(pg, url):
    await pg.goto(url, wait_until='load', timeout=120000); await pg.wait_for_timeout(800)
    load = await pg.evaluate("Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)")
    kb = await pg.evaluate("Math.round([...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].reduce((t, e) => t + (e.transferSize || 0), 0) / 1024)")
    lcp, cls = await pg.evaluate('[Math.round(__p.lcp), __p.cls]')
    # click: up to three in-place controls in view; Event Timing reports input to next paint
    await pg.evaluate('__p.ev = []')
    n = await pg.evaluate(f"""() => [...document.querySelectorAll('{CLICKABLE}')].filter(e => {{ const r = e.getBoundingClientRect();
        return r.width > 0 && r.top > 0 && r.bottom < innerHeight && !e.disabled; }}).length""")
    clicked = 0
    for i in range(min(n, 3)):
        el = pg.locator(CLICKABLE).filter(visible=True).nth(i)
        try: await el.click(timeout=3000); clicked += 1
        except Exception: continue
        await pg.wait_for_timeout(250); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
    # under 16 ms the Event Timing API reports nothing, so a click with no entry was faster than that
    click = await pg.evaluate('Math.max(0, ...__p.ev)') if clicked else None
    # scroll in steps, as a reader would
    await pg.evaluate('__p.long = []')
    h = await pg.evaluate('document.documentElement.scrollHeight - innerHeight')
    for y in list(range(0, min(h, 3000) + 1, 300)):
        await pg.mouse.wheel(0, 300); await pg.wait_for_timeout(60)
    task = await pg.evaluate('Math.round(Math.max(0, ...__p.long))')
    return {'lcp': lcp, 'load': load, 'kb': kb, 'cls': round(cls, 3), 'click': click, 'task': task}

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'; bad = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()
            for name, w, h, network, cpu, cores, pressure, gated in PROFILES:
                print(f'\n{name}: {w} px, {network["downloadThroughput"] / 125000:g} Mbps, {network["latency"]} ms, CPU {cpu}x'
                      + (f', {cores} cores' if cores else '') + (', memory pressure' if pressure else '') + (' (gated)' if gated else ' (report only)'))
                print(f'  {"page":22} {"LCP":>7} {"load":>7} {"CLS":>6} {"click":>6} {"task":>6} {"KB":>6}')
                for page in pages:
                    # a fresh context per page: cold cache, clean observers
                    ctx = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 500, has_touch=w < 500)
                    await ctx.add_init_script(OBSERVE); pg = await ctx.new_page()
                    cdp = await ctx.new_cdp_session(pg)
                    await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', {'cacheDisabled': True})
                    await cdp.send('Network.emulateNetworkConditions', network)
                    if cpu > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
                    if cores: await cdp.send('Emulation.setHardwareConcurrencyOverride', {'hardwareConcurrency': cores})
                    if pressure: await cdp.send('Memory.simulatePressureNotification', {'level': 'critical'})
                    r = await measure(pg, base + page); await ctx.close()
                    over = [k for k, v in LIMIT.items() if (r[k] or 0) > v]
                    print(f'  {page:22} {r["lcp"]:>5} ms {r["load"]:>4} ms {r["cls"]:>6} {(str(r["click"]) + " ms") if r["click"] is not None else "–":>6} {r["task"]:>3} ms {r["kb"]:>6}'
                          + (('  OVER: ' + ', '.join(over)) if over else ''))
                    if gated and over: bad.append(f'{page}: {", ".join(over)}')
            await b.close()
    finally:
        srv.terminate()
    print(f'\nphone profile pages over a limit: {len(bad)} of {len(pages)}')
    for x in bad: print('  ' + x)
    sys.exit(1 if bad else 0)

asyncio.run(main())
