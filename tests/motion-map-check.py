#!/usr/bin/env python3
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '../build'))
from paths import OUT
"""Motion map checks on the demo: overlay exit, tabs, below-fold charts, hover lift, reduced motion, CLS. Chromium, Firefox, WebKit."""
import asyncio, sys
from playwright.async_api import async_playwright
B = sys.argv[1] if len(sys.argv) > 1 else f'file://{OUT}/'
CLS = "new Promise(r=>{let s=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)s+=e.value}).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(s),1800)})"
async def run(p, name):
    res = []; ok = lambda n, c: res.append((n, bool(c)))
    b = await getattr(p, name).launch()
    ctx = await b.new_context(viewport={'width': 1280, 'height': 700}); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    # popover exit
    await pg.goto(B + 'feed.html'); await pg.wait_for_timeout(400)
    await pg.click('#bell')
    try: await pg.wait_for_function("+getComputedStyle(document.getElementById('np')).opacity>.95", timeout=5000)   # a cold WebKit paints its first page late
    except Exception: pass   # reported by the check below
    ok('popover opens, fully opaque', await pg.evaluate("(()=>{const e=document.getElementById('np');return e.matches(':popover-open')&&+getComputedStyle(e).opacity>.95})()"))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(450)
    ok('popover closes and is hidden', await pg.evaluate("(()=>{const e=document.getElementById('np');return !e.matches(':popover-open')&&getComputedStyle(e).display==='none'})()"))
    await pg.click('#bell'); await pg.wait_for_timeout(300)
    ok('popover reopens', await pg.evaluate("document.getElementById('np').matches(':popover-open')"))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
    # dialog (command palette)
    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(350)
    ok('palette opens', await pg.evaluate("document.getElementById('orbit-cmd').open"))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(450)
    ok('palette closes and is hidden', await pg.evaluate("(()=>{const d=document.getElementById('orbit-cmd');return !d.open&&getComputedStyle(d).display==='none'})()"))
    # tabs
    await pg.goto(B + 'admin-settings.html'); await pg.wait_for_timeout(300)
    await pg.evaluate("document.querySelectorAll('[role=tab]')[1].click()")
    ok('tab panel swap class applied', await pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(!!document.querySelector('[role=tabpanel]:not([hidden]).st-pane-swap')))))"))
    # charts wait below fold and run once visible
    await pg.goto(B + 'admin.html'); await pg.wait_for_timeout(500)
    waiting = await pg.evaluate("document.querySelectorAll('.st-wait').length")
    ok('below-fold charts hold (st-wait=%d)' % waiting, waiting >= 1)
    await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await pg.wait_for_timeout(500)
    ok('charts released after scroll', await pg.evaluate("document.querySelectorAll('.st-wait').length===0"))
    ok('donut draws (animation set)', await pg.evaluate("(()=>{const c=document.querySelector('.st-donut svg [stroke-dasharray]');return !c||getComputedStyle(c).animationName==='st-dash'})()"))
    # hover lift
    await pg.goto(B + 'shop.html'); await pg.wait_for_timeout(900)
    await pg.evaluate("window.scrollTo(0,0)")
    el = await pg.query_selector('.st-product')
    await el.scroll_into_view_if_needed(); await el.hover()
    # wait for the transition to settle instead of sampling it mid-way (slow CI runners)
    try: await pg.wait_for_function("(()=>{const e=document.querySelector('.st-product:hover');return e&&['0px -2px','0 -2px'].includes(getComputedStyle(e).translate)})()", timeout=3000)
    except Exception: pass
    tr = await pg.evaluate("getComputedStyle(document.querySelector('.st-product:hover')||document.body).translate")
    ok('product lifts 2px on hover (' + tr + ')', tr in ('0px -2px', '0 -2px'))
    ok('product still revealed (opacity 1)', await pg.evaluate("+getComputedStyle(document.querySelector('.st-product:hover')||document.querySelector('.st-product')).opacity===1"))
    # CLS
    worst = 0
    for pgname in ('feed.html', 'admin.html', 'shop.html', 'index.html'):
        for w in (390, 1280):
            q = await ctx.new_page(); await q.set_viewport_size({'width': w, 'height': 800}); await q.goto(B + pgname)
            worst = max(worst, await q.evaluate(CLS)); await q.close()
    ok('CLS under 0.05 on 8 loads (worst %.3f)' % worst, worst < 0.05)
    ok('no page errors', not errs)
    await ctx.close()
    # reduced motion
    ctx = await b.new_context(reduced_motion='reduce', viewport={'width': 390, 'height': 700}); pg = await ctx.new_page()
    await pg.goto(B + 'admin.html'); await pg.wait_for_timeout(400)
    ok('reduced: nothing waits', await pg.evaluate("document.querySelectorAll('.st-wait').length===0"))
    await pg.goto(B + 'feed.html'); await pg.wait_for_timeout(300)
    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(200)
    ok('reduced: palette still opens', await pg.evaluate("document.getElementById('orbit-cmd').open"))
    await ctx.close(); await b.close()
    bad = [n for n, c in res if not c]
    print(name, len(res) - len(bad), '/', len(res), 'FAIL:' if bad else 'ok', bad); return not bad
async def main():
    async with async_playwright() as p:
        allok = True
        for n in ('chromium', 'firefox', 'webkit'): allok &= await run(p, n)
    sys.exit(0 if allok else 1)
asyncio.run(main())
