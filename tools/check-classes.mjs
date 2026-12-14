// Fails if a module redefines the base rule of a class that core or another module owns
// (a rule whose selector is exactly ".st-name"). Modules may extend a class in context,
// such as ".st-product .st-art", but not take over its name.
import { readFileSync, readdirSync } from 'node:fs';
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@(media|supports|container)[^{]*\{/g, '');
const owners = new Map(); let bad = 0;
// Clashes that existed when this check was added; to be resolved before 1.0. Do not add to this list.
const known = new Set(['st-price core|gallery', 'st-kbd core|hotkeys', 'st-msgr-form core|messenger', 'st-ev core|calendar', 'st-donut-c core|charts', 'st-composer-row core|feed']);
const extend = 'module motion';   // motion only adds transitions and keyframes to existing classes
function scan(file, owner) {
  const css = strip(readFileSync(file, 'utf8'));
  for (const m of css.matchAll(/(^|\})\s*([^{}@]+)\{/g)) {
    for (const sel of m[2].replace(/\([^()]*\)/g, '()').split(',').map((s) => s.trim())) {
      const c = /^\.(st-[a-z0-9-]+)$/.exec(sel); if (!c) continue;
      const prev = owners.get(c[1]);
      if (prev && prev !== owner && owner !== extend && prev !== extend) { const k = c[1] + ' ' + prev.replace('module ', '') + '|' + owner.replace('module ', ''); if (!known.has(k)) { console.log(`${c[1]} is defined in ${prev} and again in ${owner}`); bad++; } }
      else if (!prev || prev === extend) owners.set(c[1], owner);
    }
  }
}
for (const f of readdirSync('src/core').filter((f) => f.endsWith('.css'))) scan(`src/core/${f}`, 'core');
for (const d of readdirSync('src/modules')) for (const f of readdirSync(`src/modules/${d}`).filter((f) => f.endsWith('.css'))) scan(`src/modules/${d}/${f}`, `module ${d}`);
console.log(bad ? `${bad} class name clashes` : `class names: no clashes (${owners.size} base classes)`);
process.exit(bad ? 1 : 0);
