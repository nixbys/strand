#!/usr/bin/env python3
"""Make PNG icons from an SVG icon: 192 and 512 px, a maskable 512 px (icon inside the 80% safe zone on a
full-bleed background) and a 180 px Apple touch icon. Renders in Chromium, which the checks already use.
Usage: python3 tools/make-icons.py [icon.svg] [out-folder] [--bg "#18181b"]
Needs: pip install playwright && playwright install chromium"""
import argparse, os
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('svg', nargs='?', default='templates/site/icon.svg')
ap.add_argument('out', nargs='?', default='templates/site'); ap.add_argument('--bg', default='#18181b')
a = ap.parse_args()
svg = open(a.svg).read()
SIZES = [('icon-192.png', 192, False), ('icon-512.png', 512, False), ('icon-maskable-512.png', 512, True), ('apple-touch-icon.png', 180, True)]
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size, full in SIZES:
        pg = b.new_page(viewport={'width': size, 'height': size}, color_scheme='light')
        inner = int(size * .8) if full else size
        bg = a.bg if full else 'transparent'
        pg.set_content(f'<html><body style="margin:0;background:{bg};display:grid;place-items:center;width:{size}px;height:{size}px">'
                       f'<div style="width:{inner}px;height:{inner}px">{svg}</div><style>svg{{width:100%;height:100%;display:block}}</style></body></html>')
        pg.screenshot(path=os.path.join(a.out, name), omit_background=not full)
        pg.close(); print('wrote', name)
    b.close()
