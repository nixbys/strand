#!/usr/bin/env python3
"""Static checks for the Orbit demo (no browser needed).
Usage: python site-check.py <folder-of-html>
Fails (exit 1) on: links or assets that point to missing files, #anchors with no matching id on the
target page, duplicate ids, a missing or duplicate <title>, not exactly one <h1>, a missing lang
attribute or meta description, <img> without alt, an attribute given twice on one element, an app sidebar
(.st-side) that doesn't mark exactly one current item, "1" followed by a plural noun, and a count badge showing 0."""
import collections, glob, os, re, sys
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote

root = sys.argv[1]
pages = sorted(glob.glob(os.path.join(root, '*.html')))

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
PLURAL = re.compile(r'\b1 (comments|replies|likes|items|results|members|messages|notifications|people|tasks|files|photos|videos|views|days|hours|minutes|weeks|months|years|sources|seats|users|orders|tickets|reviews|steps|pages)\b', re.I)

class P(HTMLParser):
    def __init__(s):
        super().__init__(); s.ids = []; s.refs = []; s.h1 = 0; s.title = ''; s.in_title = False
        s.lang = False; s.desc = False; s.noalt = 0; s.dupattr = []; s.stack = []; s.side = None; s.current = 0
        s.badge = False; s.zero = 0; s.text = []
    def handle_starttag(s, tag, attrs):
        a = dict(attrs)
        if len(a) < len(attrs): s.dupattr.append(tag + ' ' + ','.join(k for k in a if [x for x, _ in attrs].count(k) > 1))
        cls = (a.get('class') or '').split()
        if tag not in VOID:
            s.stack.append(tag)
            if 'st-side' in cls and s.side is None: s.side = len(s.stack)
        if s.side and 'aria-current' in a: s.current += 1
        s.badge = 'st-badge' in cls and 'hidden' not in a
        if 'id' in a: s.ids.append(a['id'])
        for k in ('href', 'src', 'poster'):
            if a.get(k): s.refs.append((tag, k, a[k]))
        if tag == 'source' and a.get('srcset'): s.refs.append((tag, 'srcset', a['srcset'].split()[0]))
        if tag == 'h1': s.h1 += 1
        if tag == 'title': s.in_title = True
        if tag == 'html' and a.get('lang'): s.lang = True
        if tag == 'meta' and a.get('name') == 'description' and a.get('content'): s.desc = True
        if tag == 'img' and 'alt' not in a: s.noalt += 1
    def handle_endtag(s, tag):
        if tag == 'title': s.in_title = False
        if tag in VOID or not s.stack: return
        if s.side == len(s.stack): s.side = 0
        s.stack.pop()
    def handle_data(s, d):
        if s.in_title: s.title += d
        if s.badge and d.strip() == '0': s.zero += 1
        s.badge = False
        s.text.append(d)

info = {}
for f in pages:
    p = P(); p.feed(open(f, encoding='utf-8').read()); info[os.path.basename(f)] = p

bad = []
titles = collections.Counter(p.title.strip() for p in info.values())
for name, p in info.items():
    dup = [i for i, n in collections.Counter(p.ids).items() if n > 1]
    if dup: bad.append((name, 'duplicate id', ', '.join(dup[:5])))
    if not p.title.strip(): bad.append((name, 'missing title', ''))
    elif titles[p.title.strip()] > 1: bad.append((name, 'duplicate title', p.title.strip()))
    if p.h1 != 1 and name != '404.html' or (name == '404.html' and p.h1 > 1): bad.append((name, 'h1 count', str(p.h1)))
    if not p.lang: bad.append((name, 'missing lang', ''))
    if not p.desc: bad.append((name, 'missing meta description', ''))
    if p.noalt: bad.append((name, 'img without alt', str(p.noalt)))
    for d in p.dupattr: bad.append((name, 'attribute given twice', d))
    if p.side is not None and p.current != 1: bad.append((name, 'sidebar current items', str(p.current)))
    for m in sorted(set(PLURAL.findall(' '.join(' '.join(p.text).split())))): bad.append((name, 'copy: "1" with a plural', '1 ' + m))
    if p.zero: bad.append((name, 'count badge showing 0', str(p.zero)))
    for tag, k, v in p.refs:
        u = urlparse(v)
        if u.scheme in ('http', 'https', 'mailto', 'tel', 'data', 'blob', 'javascript') or v.startswith('//'): continue
        path = unquote(u.path)
        if path:
            target = os.path.normpath(os.path.join(root, path))
            if not os.path.exists(target): bad.append((name, f'missing file ({tag} {k})', v)); continue
            tname = os.path.basename(target)
        else:
            tname = name
        if u.fragment and tname in info and u.fragment not in info[tname].ids and not (tag == 'a' and v == '#'):
            bad.append((name, 'missing #anchor', v))

for b in bad: print('%-26s %-28s %s' % b)
print('site findings:', len(bad))
sys.exit(1 if bad else 0)
