"""Write scss/_tokens.scss from tokens.css, for sites that build with Sass.
Each token becomes a Sass variable with !default (dark theme values end in -dark), and the
file writes them back out as the same custom properties, so a default build equals tokens.css
and themes still switch at runtime. Numbers and colours stay Sass values, so `$space-4 * 2`
works; anything else (font shorthands, shadows, lists, colours with alpha) is passed through as written."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT
import re

SIMPLE = re.compile(r'^(-?(\d+\.?\d*|\.\d+)(px|em|rem|%|ms|s|deg)?|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})$')   # hex with alpha is passed through: Sass would rewrite it as rgba()
DECL = re.compile(r'^(\s*)--([a-z0-9-]+):\s*(.*?);\s*(?:/\*\s*(.*?)\s*\*/)?\s*$')

def value(v):
    if SIMPLE.match(v): return v
    return 'string.unquote("' + v.replace('\\', '\\\\').replace('"', '\\"') + '")'

src = open(f'{ROOT}/tokens.css').read().splitlines()
names, defs, body, block = set(), [], [], None
for line in src:
    if line.rstrip().endswith('{'): block = line.strip()[:-1].strip()
    m = DECL.match(line)
    if m and block in (':root, [data-theme="light"]', '[data-theme="dark"]', ':root'):
        ind, name, v, doc = m.groups()
        var = name + ('-dark' if block == '[data-theme="dark"]' else '')
        if var in names: raise SystemExit(f'scss_gen: ${var} defined twice in tokens.css')
        names.add(var)
        if doc: defs.append(f'/// {doc}')
        defs.append(f'${var}: {value(v)} !default;')
        body.append(f'{ind}--{name}: #{{${var}}};')
    else:
        if line.startswith('/*') and not body: continue  # tokens.css header comment
        body.append(line)

out = ['// Generated from tokens.css by build/scss_gen.py on every build. Do not edit.',
       '// Set any value before Strand is compiled:',
       '//   @use "pkg:@nixbys/strand" with ($accent: #0b6e4f, $accent-dark: #3ddc97);',
       '// Dark theme values end in -dark. The variables are written out as custom properties,',
       '// so themes and Strand.theme still change them at runtime.', '@use "sass:string";', '']
open(f'{ROOT}/scss/_tokens.scss', 'w').write('\n'.join(out + defs + [''] + body).rstrip() + '\n')
print('scss:', len(names), 'variables')
