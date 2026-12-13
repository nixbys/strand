#!/usr/bin/env node
// Compose a custom Strand bundle from the pre-minified module files.
//   node strand-build.mjs kanban calendar hotkeys          -> strand.custom.min.css/js
//   node strand-build.mjs --out app messenger mail charts  -> app.min.css/js
//   node strand-build.mjs --list                           -> modules and sizes
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'modules.json'), 'utf8'));
const args = process.argv.slice(2); let out = 'strand.custom';
const oi = args.indexOf('--out'); if (oi > -1) { out = args[oi + 1]; args.splice(oi, 2); }
const size = f => { try { const b = fs.readFileSync(path.join(dir, f)); return [b.length, zlib.gzipSync(b).length]; } catch { return [0, 0]; } };
if (args.includes('--list')) { for (const m of ['core', ...Object.keys(manifest.modules)]) { const c = size(`strand.${m}.min.css`), j = size(`strand.${m}.min.js`); console.log(m.padEnd(10), ((c[0] + j[0]) / 1024).toFixed(1).padStart(6), 'KB min', ((c[1] + j[1]) / 1024).toFixed(1).padStart(6), 'KB gz'); } process.exit(0); }
const want = ['core', ...args.filter(a => a !== 'core')]; const bad = want.filter(m => m !== 'core' && !manifest.modules[m]);
if (bad.length) { console.error('Unknown module(s): ' + bad.join(', ') + '. Run with --list.'); process.exit(1); }
let css = '', js = '';
for (const m of want) { const c = path.join(dir, `strand.${m}.min.css`), j = path.join(dir, `strand.${m}.min.js`); if (fs.existsSync(c)) css += fs.readFileSync(c, 'utf8') + '\n'; if (fs.existsSync(j)) js += fs.readFileSync(j, 'utf8') + '\n'; }
fs.writeFileSync(path.join(dir, out + '.min.css'), css); fs.writeFileSync(path.join(dir, out + '.min.js'), js);
const g = s => (zlib.gzipSync(s).length / 1024).toFixed(1);
console.log(`Built ${out}.min.css (${(css.length / 1024).toFixed(1)} KB, ${g(css)} KB gz) and ${out}.min.js (${(js.length / 1024).toFixed(1)} KB, ${g(js)} KB gz) from: ${want.join(', ')}`);
