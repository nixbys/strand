#!/usr/bin/env python3
"""Hardened-browser check for the Orbit demo: does the site still work for people who run privacy protections?
Usage: python hardened-check.py <folder-of-html>
Fails (exit 1) on:
  runtime  console errors or uncaught exceptions in Firefox with resistFingerprinting (as Tor Browser uses),
           page fonts blocked and all site storage blocked
  motion   the Reduce motion switch does not apply when storage is blocked
  notice   a failing widget does not show the "can't load" notice (what, why, what to do)
  canvas   "theme from image" shows colours that are not in the image (canvas data randomised or blanked
           by the browser must give a clear message instead), or shows the message in a normal browser
  no-js    with JavaScript off: an icon left blank, or an empty box at least 100 px tall that is not
           explained by a notice (Tor Browser "Safest", NoScript)
Needs: pip install playwright && playwright install chromium firefox"""
import argparse, asyncio, glob, os, struct, subprocess, sys, tempfile, time, zlib
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--port', type=int, default=8796)
a = ap.parse_args()
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
HARDENED = {
    'privacy.resistFingerprinting': True,       # Tor Browser and Firefox "resist fingerprinting"
    'browser.display.use_document_fonts': 0,    # site fonts blocked
    'network.cookie.cookieBehavior': 2,         # cookies and localStorage blocked
}
RGB = (23, 111, 201)
IGNORE = ('Skipped ViewTransition due to document being hidden',)  # headless pages are hidden

def png(path, rgb, n=32):
    row = b'\x00' + bytes(rgb) * n
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', n, n, 8, 2, 0, 0, 0))
                           + chunk(b'IDAT', zlib.compress(row * n)) + chunk(b'IEND', b''))

async def from_image(pg, base, img):
    """'ok' (right colour shown), 'protected' (clear message), or what went wrong."""
    await pg.goto(base + 'settings.html'); await pg.wait_for_timeout(300)
    inp = pg.locator('[data-st-theme-panel] input[type=file]').first
    if not await inp.count(): return 'no theme panel on settings.html'
    await inp.set_input_files(img); await pg.wait_for_timeout(800)
    panel = pg.locator('[data-st-theme-panel]').first
    if 'protects image data' in (await panel.inner_text()): return 'protected'
    hexes = await panel.locator('.st-tp-pal .st-tp-sw').evaluate_all('b => b.map(x => x.title)')
    near = [h for h in hexes if len(h) == 7 and max(abs(int(h[i:i + 2], 16) - c) for i, c in zip((1, 3, 5), RGB)) <= 12]
    return 'ok' if near else f'wrong colours {hexes[:4]}'

# visible boxes with no content at all, ignoring overlays that are empty on purpose
NOJS_EMPTY = r"""() => [...document.querySelectorAll('body *')].filter(e => {
  if (e.children.length || e.textContent.trim() || e.closest('svg, template, [hidden], dialog, [popover], .st-scrim, [aria-hidden="true"]')) return false;
  if (/^(IMG|VIDEO|INPUT|TEXTAREA|SELECT|IFRAME|CANVAS|HR|BR)$/.test(e.tagName)) return false;
  const r = e.getBoundingClientRect(); return r.width > 40 && r.height >= 100;
}).map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''))"""

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
    base = f'http://localhost:{a.port}/'; fails = []
    img = os.path.join(tempfile.mkdtemp(), 'blue.png'); png(img, RGB)
    try:
        async with async_playwright() as p:
            ff = await p.firefox.launch(firefox_user_prefs=HARDENED)
            ctx = await ff.new_context(viewport={'width': 1280, 'height': 900})
            pg = await ctx.new_page(); errs = []
            pg.on('console', lambda m: errs.append('console: ' + m.text[:140]) if m.type == 'error' else None)
            pg.on('pageerror', lambda e: errs.append('exception: ' + str(e)[:140]))
            for name in pages:
                errs.clear(); await pg.goto(base + name); await pg.wait_for_timeout(300)
                for e in errs:
                    if not any(i in e for i in IGNORE) and not (name == '404.html' and '404' in e): fails.append(('runtime', name, e))
            await pg.goto(base + 'settings.html'); await pg.wait_for_timeout(300)
            sw = pg.locator('[data-st-motion-toggle]').first
            if not await sw.count(): fails.append(('motion', 'settings.html', 'no Reduce motion switch'))
            else:
                tab = await sw.evaluate("e => { const p = e.closest('[role=tabpanel]'); return p ? p.getAttribute('aria-labelledby') : null; }")
                if tab: await pg.locator('#' + tab).click(); await pg.wait_for_timeout(150)   # open its tab, as a user would
                await pg.locator('label:has([data-st-motion-toggle])').first.click(); await pg.wait_for_timeout(100)
                if await pg.evaluate("document.documentElement.getAttribute('data-st-motion')") != 'reduce':
                    fails.append(('motion', 'settings.html', 'switch did not set data-st-motion'))
            # a widget that fails says what, why and what to do, in its own place; the page keeps working
            n = await pg.evaluate("""() => { const t = () => { const a = document.createElement('div'); document.body.appendChild(a);
                Strand.guard(a, 'Chart', () => { throw new Error('test'); }); const n = a.querySelector('.st-unavailable'); return n ? [n.getAttribute('role'), n.innerText] : null; };
                const plain = t(); document.dispatchEvent(new Event('securitypolicyviolation')); return [plain, t()]; }""")
            ok = bool(n[0]) and n[0][0] == 'status' and 'Chart can’t load here' in n[0][1] and 'Reload' in n[0][1]
            print('notice  ', 'shown' if ok else n)
            if not ok: fails.append(('notice', 'settings.html', f'unavailable notice missing or incomplete {n}'))
            if not (n[1] and 'Content Security Policy' in n[1][1]): fails.append(('notice', 'settings.html', f'CSP reason not named {n[1]}'))
            r = await from_image(pg, base, img)
            print('canvas   firefox hardened:', r)
            if r not in ('ok', 'protected'): fails.append(('canvas', 'firefox hardened', r))
            await ff.close()

            cr = await p.chromium.launch()
            ctx = await cr.new_context(viewport={'width': 1280, 'height': 900}); pg = await ctx.new_page()
            r = await from_image(pg, base, img)
            print('canvas   chromium default:', r)
            if r != 'ok': fails.append(('canvas', 'chromium default', r))
            await ctx.close()
            ctx = await cr.new_context(viewport={'width': 1280, 'height': 900}, java_script_enabled=False); pg = await ctx.new_page()
            for name in pages:
                await pg.goto(base + name)
                n = await pg.locator('i[data-icon]').count()
                if n: fails.append(('no-js', name, f'{n} icons blank'))
                for box in await pg.evaluate(NOJS_EMPTY): fails.append(('no-js', name, f'empty box {box} with no notice'))
            await cr.close()
    finally:
        srv.terminate()
    for kind, where, what in fails: print(f'{kind:8} {where}: {what}')
    print('hardened findings:', len(fails))
    sys.exit(1 if fails else 0)

asyncio.run(main())
