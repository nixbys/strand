#!/usr/bin/env python3
"""Content Security Policy check: does Strand work on a site with a strict policy?
Usage: python csp-check.py <folder-of-html>
Serves the demo with a strict policy (no 'unsafe-inline' for styles or scripts, no eval) and fails (exit 1)
on any violation while pages load and while the shortcuts sheet and command palette open, in Chromium and
Firefox. The demo pages themselves use inline styles and scripts for brevity, so the test server first
rewrites those (static style="" becomes data-st-style, which Strand applies through the CSSOM; inline
scripts become files). Whatever is left is what Strand or the demo's scripts do at runtime.
Needs: pip install playwright && playwright install chromium firefox"""
import argparse, asyncio, collections, glob, http.server, os, re, sys, threading
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--port', type=int, default=8801)
a = ap.parse_args()
ROOT = os.path.abspath(a.folder)
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(ROOT, '*.html')))
POLICY = ("default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; "
          "font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
INLINE = {}

def rewrite(html):
    def script(m):
        key = f'/__inline/{len(INLINE)}.js'; INLINE[key] = m.group(2).encode(); return f'<script{m.group(1)} src="{key}"></script>'
    html = re.sub(r'<script((?:(?!\bsrc=)[^>])*)>(.*?)</script[^>]*>', script, html, flags=re.S | re.I)
    return re.sub(r'(<[^>]*?\s)style=', r'\1data-st-style=', html)

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *k, **kw): super().__init__(*k, directory=ROOT, **kw)
    def log_message(self, *k): pass
    def end_headers(self):
        self.send_header('Content-Security-Policy', POLICY); super().end_headers()
    def do_GET(self):
        path = self.path.split('?')[0]
        if path in INLINE: return self.send_body(INLINE[path], 'text/javascript')
        # only files inside the served folder: resolve the path, then check where it landed
        full = os.path.realpath(os.path.join(ROOT, path.lstrip('/')))
        if full.endswith('.html') and full.startswith(os.path.realpath(ROOT) + os.sep) and os.path.isfile(full):
            return self.send_body(rewrite(open(full, encoding='utf-8').read()).encode(), 'text/html; charset=utf-8')
        super().do_GET()
    def send_body(self, body, kind):
        self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)

LISTEN = """window.__csp = []; document.addEventListener('securitypolicyviolation', e =>
  window.__csp.push([e.effectiveDirective || e.violatedDirective, (e.blockedURI || '').slice(0, 60), (e.sourceFile || '').split('/').pop() + ':' + e.lineNumber, (e.sample || '').slice(0, 60)]));"""

async def main():
    srv = http.server.ThreadingHTTPServer(('localhost', a.port), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://localhost:{a.port}/'; found = collections.defaultdict(set)
    try:
        async with async_playwright() as p:
            for eng in ('chromium', 'firefox'):
                b = await getattr(p, eng).launch(); ctx = await b.new_context(viewport={'width': 1280, 'height': 900})
                await ctx.add_init_script(LISTEN); pg = await ctx.new_page()
                # canary: this browser must report a deliberate violation, or a clean result means nothing
                await pg.goto(base + pages[0]); await pg.wait_for_timeout(200)
                await pg.evaluate("document.body.insertAdjacentHTML('beforeend', '<i id=\"csp-canary\" style=\"color:red\"></i>')"); await pg.wait_for_timeout(200)
                if not any('style-src' in v[0] for v in await pg.evaluate('window.__csp || []')):
                    found[(eng, ('canary', '', '', 'the browser did not report a deliberate violation'))].add(pages[0])
                for name in pages:
                    await pg.goto(base + name); await pg.wait_for_timeout(400)
                    await pg.keyboard.press('Shift+Slash'); await pg.wait_for_timeout(150); await pg.keyboard.press('Escape')
                    await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(150); await pg.keyboard.press('Escape')
                    for v in await pg.evaluate('window.__csp || []'): found[(eng, tuple(v))].add(name)
                await b.close()
    finally:
        srv.shutdown()
    for (eng, v), names in sorted(found.items()):
        print(f'{eng:8} {v[0]:16} {v[2]:28} {v[1] or v[3]}  [{len(names)} pages, e.g. {sorted(names)[0]}]')
    print('csp findings:', len(found))
    sys.exit(1 if found else 0)

asyncio.run(main())
