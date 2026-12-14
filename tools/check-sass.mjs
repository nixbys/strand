// Sass support: Strand must build with Dart Sass the way a site would load it, with no warnings.
// Checks that a default build writes exactly the tokens in tokens.css, that `with (...)` changes them,
// that variables do maths, that a partial build leaves the other modules out, and that every file in
// dist/ loads through `pkg:`. Run after the build: node tools/check-sass.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const R = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sass = createRequire(path.join(R, 'build', 'mod', 'package.json'))('sass');
// A throwaway project with Strand installed, as a site would have it
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'strand-sass-'));
fs.mkdirSync(path.join(site, 'node_modules', '@nixbys'), { recursive: true });
fs.symlinkSync(R, path.join(site, 'node_modules', '@nixbys', 'strand'), 'dir');
let bad = 0;
const fail = (m) => { console.log('FAIL', m); bad++; };
function build(src) {
  const warn = [];
  const css = sass.compileString(src, {
    url: new URL('file://' + path.join(site, 'style.scss')),
    importers: [new sass.NodePackageImporter(site)],
    logger: { warn: (m) => warn.push(m.split('\n')[0]), debug: () => {} },
  }).css;
  if (warn.length) fail('warning: ' + warn[0]);
  return css;
}
// Custom properties per selector; comments, spacing and quotes in attribute selectors ignored
// (Sass writes [data-theme="dark"] as [data-theme=dark], the same selector)
function props(css) {
  const out = {};
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim().replace(/\s+/g, ' ').replace(/"/g, '');
    for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) (out[sel] ||= {})[d[1]] = d[2].trim().replace(/\s+/g, ' ');
  }
  return out;
}

// 1. Default build: the tokens module writes exactly what tokens.css has, and the full build adds all of Strand
const all = build('@use "pkg:@nixbys/strand";');
const want = props(fs.readFileSync(path.join(R, 'tokens.css'), 'utf8')), got = props(build('@use "pkg:@nixbys/strand/scss/tokens";'));
let n = 0;
for (const [sel, ps] of Object.entries(want)) for (const [k, v] of Object.entries(ps)) {
  n++; if (got[sel]?.[k] !== v) fail(`${sel} ${k}: tokens.css has "${v}", Sass wrote "${got[sel]?.[k]}"`);
}
if (!/\.st-btn\b/.test(all) || !/\.st-kanban\b/.test(all) || !/--accent:\s*#d92d1a/.test(all)) fail('default build is missing the tokens or components');
if (!/\.display-xl\s*\{/.test(all)) fail('default build is missing the type classes from tokens.css');

// 2. Settings change the tokens, light and dark
const full = build('@use "pkg:@nixbys/strand" with ($accent: #0b6e4f);');
if (!/--accent:\s*#0b6e4f/.test(full)) fail('with () on the whole package did not reach the tokens');
const set = props(build('@use "pkg:@nixbys/strand/scss/tokens" with ($accent: #0b6e4f, $accent-dark: #3ddc97, $radius-lg: 4px);'));
if (set[':root, [data-theme=light]']?.['--accent'] !== '#0b6e4f') fail('$accent did not set --accent');
if (set['[data-theme=dark]']?.['--accent'] !== '#3ddc97') fail('$accent-dark did not set the dark --accent');
if (!Object.values(set).some((p) => p['--radius-lg'] === '4px')) fail('$radius-lg did not set --radius-lg');

// 3. Variables are Sass values: maths and colour functions work
const maths = build('@use "sass:color"; @use "pkg:@nixbys/strand/scss/tokens" as st; .x { padding: st.$space-4 * 2; color: color.adjust(st.$accent, $lightness: -10%); }');
if (!/padding:\s*32px/.test(maths)) fail('$space-4 * 2 is not 32px');
if (!/\.x\s*\{[^}]*color:\s*(#|rgb|hsl)/.test(maths)) fail('color.adjust($accent) did not give a colour');

// 4. Partial build: tokens and core only
const part = build('@use "pkg:@nixbys/strand/scss/tokens"; @use "pkg:@nixbys/strand/dist/strand.core";');
if (!/\.st-btn\b/.test(part)) fail('partial build is missing core');
if (/\.st-kanban\b/.test(part)) fail('partial build pulled in the kanban module');

// 5. Every stylesheet in dist/ loads through pkg:
const files = fs.readdirSync(path.join(R, 'dist')).filter((f) => f.endsWith('.css'));
for (const f of files) build(`@use "pkg:@nixbys/strand/dist/${f.replace(/\.css$/, '')}";`);

fs.rmSync(site, { recursive: true, force: true });
console.log(`sass ${sass.info.split('\t')[1]}: ${n} tokens match tokens.css, ${files.length} dist files load, ${bad} failures`);
process.exit(bad ? 1 : 0);
