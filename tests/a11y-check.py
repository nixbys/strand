#!/usr/bin/env python3
"""Accessibility and runtime check for the Orbit demo.
Usage: python a11y-check.py <folder-of-html> [--axe path/to/axe.min.js] [--tabs 40]
Fails (exit 1) on:
  axe       WCAG 2.2 A/AA violations from axe-core, in light and dark themes, and at tablet width (Chromium)
  runtime   console errors, uncaught exceptions or failed requests (Chromium, Firefox, WebKit)
  focus     a control that receives keyboard focus without a visible focus indicator (Chromium, Firefox)
Needs: pip install playwright && playwright install; npm ci --prefix build/mod (for axe-core)"""
import argparse, asyncio, collections, glob, os, subprocess, sys, time
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder')
here = os.path.dirname(os.path.abspath(__file__))
ap.add_argument('--axe', default=os.path.join(here, '..', 'build', 'mod', 'node_modules', 'axe-core', 'axe.min.js'))
ap.add_argument('--tabs', type=int, default=40); ap.add_argument('--port', type=int, default=8795)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
AXE = open(a.axe).read()
TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
FOCUS = r"""() => { const e = document.activeElement; if (!e || e === document.body) return null;
 // focus inside an iframe belongs to the framed document, which draws its own ring; the iframe element matches no focus selector
 if (e.tagName === 'IFRAME') return '';
 const s = getComputedStyle(e), r = e.getBoundingClientRect();
 const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
 return ring || r.width === 0 ? '' : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label') + ']' : ''); }"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'
    found = collections.defaultdict(set)
    try:
        async with async_playwright() as p:
            for eng in ('chromium', 'firefox', 'webkit'):
                b = await getattr(p, eng).launch()
                for theme in (('light', 'dark') if eng == 'chromium' else ('light',)):
                    ctx = await b.new_context(viewport={'width': 1280, 'height': 900}, color_scheme=theme, reduced_motion='reduce')
                    await ctx.add_init_script(f"try{{localStorage.setItem('st-scheme','{theme}')}}catch(e){{}}")
                    pg = await ctx.new_page(); errs = []
                    pg.on('console', lambda m: errs.append('console: ' + m.text[:120]) if m.type == 'error' else None)
                    pg.on('pageerror', lambda e: errs.append('exception: ' + str(e)[:120]))
                    # a video or its captions still downloading when the check moves to the next page are cancelled, which is not a failure
                    pg.on('requestfailed', lambda r: None if r.resource_type in ('media', 'texttrack') and any(w in (r.failure or '').lower() for w in ('abort', 'cancel')) else errs.append('request failed: ' + r.url.replace(base, '')[:120]))
                    pg.on('response', lambda r: errs.append(f'HTTP {r.status}: ' + r.url.replace(base, '')[:120]) if r.status >= 400 else None)
                    for name in pages:
                        errs.clear()
                        await pg.goto(base + name); await pg.wait_for_timeout(400)
                        # headless Firefox runs pages as hidden, so it skips (and logs) the cross-document
                        # view transition from strand.motion; visible pages are not affected
                        errs[:] = [e for e in errs if 'Skipped ViewTransition due to document being hidden' not in e]
                        for e in errs:
                            if not (name == '404.html' and 'HTTP 404' in e): found[('runtime', eng, e)].add(name)
                        if eng == 'chromium':
                            await pg.evaluate(AXE)
                            res = await pg.evaluate("async t => (await axe.run(document, {runOnly: {type: 'tag', values: t}})).violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes[0].target.join(' ')])", TAGS)
                            for vid, impact, n, target in res: found[('axe', theme, f'{vid} ({impact}) e.g. {target[:80]}')].add(name)
                            if theme == 'light':  # tablet layouts hide labels and change navigation: check them too
                                await pg.set_viewport_size({'width': 820, 'height': 1000}); await pg.wait_for_timeout(150)
                                res = await pg.evaluate("async t => (await axe.run(document, {runOnly: {type: 'tag', values: t}})).violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes[0].target.join(' ')])", TAGS)
                                for vid, impact, n, target in res: found[('axe', '820px', f'{vid} ({impact}) e.g. {target[:80]}')].add(name)
                                await pg.set_viewport_size({'width': 1280, 'height': 900}); await pg.wait_for_timeout(100)
                        if eng in ('chromium', 'firefox') and theme == 'light':
                            await pg.evaluate("document.activeElement && document.activeElement.blur(); window.scrollTo(0,0)")
                            for _ in range(a.tabs):
                                await pg.keyboard.press('Tab')
                                miss = await pg.evaluate(FOCUS)
                                if miss: found[('focus', eng, miss)].add(name)
                    await ctx.close()
                await b.close()
    finally:
        srv.terminate()
    for (kind, where, what), names in sorted(found.items()):
        print(f'{kind:8} {where:8} {what}  [{len(names)} pages, e.g. {sorted(names)[0]}]')
    print('a11y/runtime findings:', len(found))
    sys.exit(1 if found else 0)

asyncio.run(main())
