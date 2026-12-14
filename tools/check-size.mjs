// Fails if gzip size budgets are exceeded.
import fs from 'node:fs'; import zlib from 'node:zlib';
const budget = { 'strand.core.min.css': 13, 'strand.core.min.js': 17, 'strand.all.min.css': 30, 'strand.all.min.js': 54 }; // KB gzip. Core stays fixed; 'all' grows as opt-in modules are added (40 -> 44 on 2026-12-13 for theme personalities and scoping; 44 -> 47 on 2026-12-13 for the consent, carousel and tour modules; 47 -> 50 on 2026-12-14 for the nav and pickers modules; 50 -> 54 on 2026-12-14 for the qr and data modules and the marquee). Core CSS 12 -> 13 on 2026-12-13 for base details (sanitize.css / HTML5 Boilerplate parity).
let bad = 0;
for (const [f, kb] of Object.entries(budget)) {
  const n = zlib.gzipSync(fs.readFileSync(new URL('../dist/' + f, import.meta.url))).length / 1024;
  console.log(f.padEnd(24), n.toFixed(1), '/', kb, 'KB'); if (n > kb) bad = 1;
}
process.exit(bad);
