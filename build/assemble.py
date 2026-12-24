"""Join src/ into dist/: core from src/core/ in the order tools/modules.json gives, each module from
src/modules/<name>/, then the all-in-one files. Also writes the design-tool bundle in docs/components/."""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import COMPONENTS, DIST, ROOT, SRC
M = json.load(open(os.path.join(ROOT, 'tools', 'modules.json')))
os.makedirs(DIST, exist_ok=True)
for f in os.listdir(DIST): os.remove(os.path.join(DIST, f))
read = lambda p: open(p).read()
def write(name, text):
    open(os.path.join(DIST, name), 'w').write(text)
core = {k: ''.join(read(os.path.join(SRC, 'core', f)) for f in M['core_files'][k]) for k in ('css', 'js')}
for k in ('css', 'js'): write(f'strand.core.{k}', core[k])
every = dict(core); bundle = dict(core)
# Optional modules (M['optional']) get their own files and the design-tool bundle, but stay out of strand.all
for n in M['modules']:
    for k in ('css', 'js'):
        p = os.path.join(SRC, 'modules', n, f'{n}.{k}')
        if os.path.exists(p):
            t = read(p); write(f'strand.{n}.{k}', t); bundle[k] += t
            if n not in M.get('optional', []): every[k] += t
for k in ('css', 'js'): write(f'strand.all.{k}', every[k])
for f in ('modules.json', 'strand-build.mjs'): write(f, read(os.path.join(ROOT, 'tools', f)))
# design-tool bundle: everything in one file; fonts sit two folders up from docs/components/
open(os.path.join(COMPONENTS, 'bundle.css'), 'w').write(bundle['css'].replace('url("../fonts/', 'url("../../fonts/'))
open(os.path.join(COMPONENTS, 'bundle.js'), 'w').write(bundle['js'])
print('assembled', len(os.listdir(DIST)), 'files')
