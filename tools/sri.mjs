// Writes dist/integrity.json: a Subresource Integrity hash (sha384) for each minified file,
// for <link integrity> and <script integrity> when the files are served from another origin.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const out = {};
for (const f of readdirSync('dist').filter((f) => /\.min\.(css|js)$/.test(f)).sort()) out[f] = 'sha384-' + createHash('sha384').update(readFileSync('dist/' + f)).digest('base64');
writeFileSync('dist/integrity.json', JSON.stringify(out, null, 2) + '\n');
console.log(`integrity: ${Object.keys(out).length} files`);
