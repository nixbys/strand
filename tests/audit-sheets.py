#!/usr/bin/env python3
"""Contact sheets for manual design reviews of the Orbit demo (not run in CI).
Usage: python tests/audit-sheets.py <group> <width> <scheme> [--site orbit/site] [--out DIR] [--max 60]
Shoots every part of one group across all demo pages at one width and colour scheme, and writes
DIR/index.html: the shots side by side, each captioned with its page and selector, so inconsistencies
between parts that should match are easy to spot. Groups: """
import argparse, glob, html, http.server, functools, os, sys, tempfile, threading

GROUPS = {
    'tables': '.st-table-wrap, table.st-table, .st-invoice',
    'navigation': '.st-tabs, .st-crumbs, .st-steps, .st-pager, .st-sidenav, .st-toc, .st-side, .st-bottomnav, .st-footer',
    'headers': '.st-page-head, main > section:first-child, .st-hero',
    'cards': '.st-card, .st-art-card, .st-product, .st-kcard',
    'forms': 'form, .st-field, .st-choices, .st-form-actions',
    'feedback': '.st-callout, .st-empty, .st-error-summary, .st-progress, .st-badge, .st-interrupt',
    'overlays': '.st-menu, dialog, [popover], .st-toasts, .st-tour-pop',
    'media': '.st-gallery, .st-player, .st-vcard, .st-carousel, .st-art',
    'charts': '.st-chart, .st-donut, .st-gauge, .st-heat, .st-hbar, .st-funnel, .st-spark',
    'social': '.st-post, .st-composer, .st-comment, .st-chatdock, .st-stories',
    'commerce': '.st-product, .st-cart, .st-line, .st-rating, .st-stars, .st-qty',
    'shell': '.st-topbar, .st-sitehead, .st-side, .st-app-main > header',
    'auth': '.st-auth, .st-auth-card, .st-lock-card',
}
__doc__ += ', '.join(GROUPS) + '.\nNeeds: pip install playwright && playwright install chromium'

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('group', choices=sorted(GROUPS)); ap.add_argument('width', type=int); ap.add_argument('scheme', choices=['light', 'dark'])
ap.add_argument('--site', default='orbit/site'); ap.add_argument('--out'); ap.add_argument('--max', type=int, default=60)
a = ap.parse_args()
out = a.out or os.path.join(tempfile.gettempdir(), f'strand-audit-{a.group}-{a.width}-{a.scheme}')
os.makedirs(out, exist_ok=True)

from playwright.sync_api import sync_playwright
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.site))
threading.Thread(target=srv.serve_forever, daemon=True).start(); base = f'http://127.0.0.1:{srv.server_address[1]}/'
http.server.SimpleHTTPRequestHandler.log_message = lambda *x: None
shots = []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': a.width, 'height': 900}, color_scheme=a.scheme)
    ctx.add_init_script(f"try{{localStorage.setItem('st-scheme','{a.scheme}');localStorage.setItem('st-consent',JSON.stringify({{cats:{{}},at:'t'}}))}}catch(e){{}}")
    pg = ctx.new_page()
    for f in sorted(glob.glob(os.path.join(a.site, '*.html'))):
        name = os.path.basename(f)
        pg.goto(base + name); pg.wait_for_timeout(250)
        # outermost matches only, visible and not tiny
        n = pg.evaluate("""s => { const all = [...document.querySelectorAll(s)];
            const keep = all.filter(e => !all.some(o => o !== e && o.contains(e)) && e.getBoundingClientRect().width > 8 && e.getBoundingClientRect().height > 8);
            keep.forEach((e, i) => e.setAttribute('data-audit', i)); return keep.length; }""", GROUPS[a.group])
        for i in range(n):
            if len(shots) >= a.max: break
            el = pg.locator(f'[data-audit="{i}"]')
            cls = el.evaluate("e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '')")
            png = f'{len(shots):03}-{name[:-5]}.png'
            try: el.screenshot(path=os.path.join(out, png), timeout=3000)
            except Exception: continue
            shots.append((png, name, cls))
    b.close()
srv.shutdown()
bg = '#09090b' if a.scheme == 'dark' else '#fafafa'; fg = '#f4f4f5' if a.scheme == 'dark' else '#18181b'
tiles = ''.join(f'<figure><img src="{html.escape(s)}" alt=""><figcaption>{html.escape(n)}<br><code>{html.escape(c)}</code></figcaption></figure>' for s, n, c in shots)
open(os.path.join(out, 'index.html'), 'w').write(f'<!doctype html><meta charset="utf-8"><title>{a.group} at {a.width}px, {a.scheme}</title>'
    f'<style>body{{margin:24px;font:13px/1.4 system-ui;background:{bg};color:{fg}}}main{{display:grid;gap:24px;grid-template-columns:repeat(auto-fill,minmax(min({a.width}px,100%),1fr));align-items:start}}'
    f'figure{{margin:0}}img{{max-width:100%;border:1px dashed #888}}code{{opacity:.7}}</style><h1>{a.group}, {a.width}px, {a.scheme}: {len(shots)} parts</h1><main>{tiles}</main>')
print(f'{len(shots)} shots: {os.path.join(out, "index.html")}')
