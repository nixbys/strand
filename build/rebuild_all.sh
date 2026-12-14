set -e
B="$(cd "$(dirname "$0")" && pwd)"; R="$(dirname "$B")"
python3 "$B/assemble.py"
python3 "$B/scss_gen.py" >/dev/null
node --check "$R/dist/strand.all.js"
cd "$R/dist"
E="$B/mod/node_modules/.bin/esbuild"
for f in strand.*.js; do case $f in *.min.js) continue;; esac; $E $f --minify --outfile=${f%.js}.min.js --log-level=error; done
for f in strand.*.css; do case $f in *.min.css) continue;; esac; $E $f --minify --outfile=${f%.css}.min.css --log-level=error; done
cd "$R" && node tools/sri.mjs
cd "$R/orbit/src" && python3 assets_gen.py && for f in pages_admin pages_suite pages_public pages_app pages_site pages_dash emails_gen; do python3 $f.py >/dev/null; done
python3 "$B/errors_gen.py" >/dev/null
echo rebuilt
