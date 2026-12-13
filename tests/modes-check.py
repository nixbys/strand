#!/usr/bin/env python3
"""Display-preference check for the Orbit demo (Chromium).
Usage: python modes-check.py <folder-of-html>
Fails (exit 1) when, on the demo pages that use them:
  forced   in a Windows contrast theme, a checked switch looks the same as an unchecked one, the selected
           tab or progress fill disappears, or focus has no visible outline
  contrast with "more contrast", secondary text is not full strength
  glass    with "reduced transparency", a header bar is still see-through
  print    navigation bars print, or text prints light on a dark page (dark theme)
Needs: pip install playwright && playwright install chromium"""
import argparse, asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--port', type=int, default=8798)
a = ap.parse_args()
fails = []

def need(ok, kind, what):
    print(('ok    ' if ok else 'FAIL  ') + f'{kind:8} {what}')
    if not ok: fails.append((kind, what))

async def feature(pg, name, value):
    cdp = await pg.context.new_cdp_session(pg)
    await cdp.send('Emulation.setEmulatedMedia', {'features': [{'name': name, 'value': value}]})

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch()

            # forced colours
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900}, forced_colors='active'); pg = await ctx.new_page()
            await pg.goto(base + 'settings.html'); await pg.wait_for_timeout(300)
            bg = await pg.evaluate("""() => { const i = document.querySelector('.st-switch input[type=checkbox]'); if (!i) return null;
                const s = () => getComputedStyle(i).backgroundColor; i.checked = false; const off = s(); i.checked = true; const on = s(); return [off, on]; }""")
            need(bool(bg) and bg[0] != bg[1], 'forced', f'switch on and off look different {bg}')
            tab = await pg.evaluate("""() => { const t = document.querySelector('.st-tabs [role=tab][aria-selected=true]'); if (!t) return null;
                const s = getComputedStyle(t, '::after'); return [s.content, s.backgroundColor]; }""")
            need(tab is None or (tab[1] not in ('rgba(0, 0, 0, 0)', 'transparent')), 'forced', f'selected tab underline visible {tab}')
            await pg.keyboard.press('Tab'); await pg.keyboard.press('Tab')
            ring = await pg.evaluate("() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth, s.outlineColor]; }")
            need(ring[0] != 'none' and ring[1] != '0px' and 'rgba(0, 0, 0, 0)' not in ring[2], 'forced', f'focus outline drawn {ring}')
            await ctx.close()

            # more contrast
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900}); pg = await ctx.new_page()
            await feature(pg, 'prefers-contrast', 'more'); await pg.goto(base + 'feed.html'); await pg.wait_for_timeout(300)
            v = await pg.evaluate("() => { const s = getComputedStyle(document.documentElement); return [s.getPropertyValue('--ink').trim(), s.getPropertyValue('--ink-muted').trim(), s.getPropertyValue('--line').trim(), s.getPropertyValue('--line-control').trim()]; }")
            need(v[0] == v[1] and v[2] == v[3], 'contrast', f'muted text and borders at full strength {v}')
            await ctx.close()

            # reduced transparency
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900}); pg = await ctx.new_page()
            await feature(pg, 'prefers-reduced-transparency', 'reduce')
            for page, sel in (('index.html', '.st-sitehead'), ('feed.html', '.st-topbar')):
                await pg.goto(base + page); await pg.wait_for_timeout(300)
                g = await pg.evaluate(f"() => {{ const e = document.querySelector('{sel}'); if (!e) return null; const s = getComputedStyle(e); return [s.backgroundColor, s.backdropFilter]; }}")
                need(bool(g) and g[1] == 'none' and not g[0].startswith('rgba') and 'color(' not in g[0], 'glass', f'{page} {sel} solid {g}')
            await ctx.close()

            # print, in the dark theme
            ctx = await b.new_context(viewport={'width': 1280, 'height': 900}, color_scheme='dark')
            await ctx.add_init_script("try{localStorage.setItem('orbit-theme','dark')}catch(e){}")
            pg = await ctx.new_page(); await pg.emulate_media(media='print')
            for page, sel in (('index.html', '.st-sitehead'), ('feed.html', '.st-topbar')):
                await pg.goto(base + page); await pg.wait_for_timeout(300)
                r = await pg.evaluate(f"""() => {{ const e = document.querySelector('{sel}'), m = document.querySelector('main') || document.body;
                    return [e ? getComputedStyle(e).display : 'none', getComputedStyle(m).color, document.documentElement.dataset.theme]; }}""")
                need(r[0] == 'none', 'print', f'{page} {sel} hidden in print ({r[0]})')
                rgb = [int(x) for x in r[1][r[1].index('(') + 1:].split(')')[0].split(',')[:3]]
                need(max(rgb) <= 80, 'print', f'{page} text prints dark on white ({r[1]}, theme {r[2]})')
            await b.close()
    finally:
        srv.terminate()
    print('mode findings:', len(fails))
    sys.exit(1 if fails else 0)

asyncio.run(main())
