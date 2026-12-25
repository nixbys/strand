// Fails if gzip size budgets are exceeded.
import fs from 'node:fs'; import zlib from 'node:zlib';
const budget = { 'strand.core.min.css': 13.5, 'strand.core.min.js': 17.5, 'strand.all.min.css': 30, 'strand.all.min.js': 55, 'strand.video.min.css': 4, 'strand.video.min.js': 9.5 }; // KB gzip. Core stays fixed; opt-in modules left out of 'all' (video, 2026-12-24) have their own (video JS 3 -> 4 on 2026-12-24 for the queue and mini player; CSS 2 -> 2.5 and JS 4 -> 5 on 2026-12-24 for shorts; CSS 2.5 -> 3 and JS 5 -> 6.5 on 2026-12-24 for channel, subscriptions and history; CSS 3 -> 3.5 and JS 6.5 -> 7.5 on 2026-12-24 for comments; CSS 3.5 -> 4 and JS 7.5 -> 8 on 2026-12-24 for live chat; JS 8 -> 9.5 on 2026-12-24 for upload; #19); 'all' grows as opt-in modules are added (40 -> 44 on 2026-12-13 for theme personalities and scoping; 44 -> 47 on 2026-12-13 for the consent, carousel and tour modules; 47 -> 50 on 2026-12-14 for the nav and pickers modules; 50 -> 54 on 2026-12-14 for the qr and data modules and the marquee; JS 54 -> 55 on 2026-12-24 for charts that redraw at their real width and the align icons, review #26). Core CSS 12 -> 13 on 2026-12-13 for base details (sanitize.css / HTML5 Boilerplate parity); 13 -> 13.5 on 2026-12-24 for scroll edge fades and phone toast offsets (review #26, findings 16 and 40). Core JS 17 -> 17.5 on 2026-12-24: form validation checks required checkboxes and selects (review #26, finding 34).
let bad = 0;
for (const [f, kb] of Object.entries(budget)) {
  const n = zlib.gzipSync(fs.readFileSync(new URL('../dist/' + f, import.meta.url))).length / 1024;
  console.log(f.padEnd(24), n.toFixed(1), '/', kb, 'KB'); if (n > kb) bad = 1;
}
// --table prints the README size table (CSS and JavaScript together), so it is pasted, not measured by hand
if (process.argv.includes('--table')) {
  const size = (fs_) => fs_.reduce((t, f) => { const b = fs.readFileSync(new URL('../dist/' + f, import.meta.url)); return [t[0] + b.length, t[1] + zlib.gzipSync(b).length]; }, [0, 0]);
  console.log('| Bundle | min | gzip |\n|---|---|---|');
  for (const [name, n] of [['core', 'core'], ['everything', 'all'], ['theme module', 'theme']]) { const [m, g] = size([`strand.${n}.min.css`, `strand.${n}.min.js`]); console.log(`| ${name} | ${Math.round(m / 1024)} KB | ${Math.round(g / 1024)} KB |`); }
}
process.exit(bad);
