set -e
cd "$(dirname "$0")/../src"
P="$(cd ../docs/components && pwd)"
python3 - <<'PY'
b=open('base.js').read()
x=open('icons_extra.js').read()
x=x[x.index('= {\n')+4:x.rindex('};')]  # the entries only, without the wrapper
b=b.replace("var ICONS = {\n","var ICONS = {\n"+x,1)
b=b.replace('icons: Object.keys(ICONS)','icons: Object.keys(ICONS), addIcons: function (m) { Object.assign(ICONS, m); }')
# ext runs after Strand is exported
tail="  W.Strand = {"
open('/tmp/stage.js','w').write(b)
PY
cat /tmp/stage.js ext.js ext2.js ext3.js theme/theme.js motion/motion.js > $P/bundle.js
cat base.css ext.css ext2.css ext3.css theme/theme.css motion/motion.css prefs.css | sed 's#url("\.\./fonts/#url("../../fonts/#' > $P/bundle.css
node --check $P/bundle.js && echo built
