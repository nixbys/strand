import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..'))
from paths import DIST, ROOT, SRC
import re,os,json,subprocess,shutil
V=SRC+'/'
OUT=DIST
os.makedirs(OUT,exist_ok=True)
for _f in os.listdir(OUT):
    try: os.remove(os.path.join(OUT,_f))
    except OSError: pass
r=lambda f:open(V+f).read()
def cut(s,marks):
    idx=[s.index(m) for m in marks]; idx.append(len(s)); return [s[idx[i]:idx[i+1]] for i in range(len(marks))], s[:idx[0]]
mods={}  # name -> dict(css,js,desc,needs)
# ---- CSS ----
base=r('base.css'); ext=r('ext.css'); e2=r('ext2.css'); e3=r('ext3.css')
patch_side='.st-side { overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }'
e3=e3.split(patch_side)[0]
parts,pre=cut(ext,['/* layout primitives */','/* motion */','/* responsive app shell','/* site header / footer */','/* feed */','/* content */','/* commerce */','/* forms and misc */','/* workspace'])
ws,wtail=parts[8].split('.st-panel .st-tablewrap',1); wtail='.st-panel .st-tablewrap'+wtail
core_css=base+pre+''.join(parts[:4])+parts[7]+wtail+patch_side+'\n'+r('prefs.css')
mods['feed']=dict(css=parts[4]); mods['content']=dict(css=parts[5]); mods['commerce']=dict(css=parts[6]); mods['workspace']=dict(css=ws)
mk=['/* kanban */','/* full calendar */','/* messenger */','/* mail */','/* forum */','/* gantt */','/* file manager */','/* charts */','/* permissions, checklist, editor, invoice */']
p2,pre2=cut(e2,mk); n2=['kanban','calendar','messenger','mail','forum','gantt','files','charts','adminkit']
for n,p in zip(n2,p2): mods[n]=dict(css=p)
mods['mail']['css']+='@media (max-width: 760px) { .st-mail { align-content: start; grid-template-rows: auto; } .st-mail-folders { align-items: center; padding: 6px; } .st-mail-folders .st-side-item { flex: none; } }\n'
mods['adminkit']['css']+='.st-sla { white-space: nowrap; }\n'
p3,pre3=cut(e3.split('/* hotkeys */')[0]+'/* hotkeys */'+e3.split('/* hotkeys */')[1],['/* hotkeys */','/* auth */','/* gallery / lightbox */'])
player_css=pre3.split('===== */',1)[1]
mods['player']=dict(css=player_css); mods['hotkeys']=dict(css=p3[0]); mods['auth']=dict(css=p3[1]); mods['gallery']=dict(css=p3[2])
# ---- JS ----
bj=open('/tmp/stage.js').read(); xj=r('ext.js'); j2=r('ext2.js'); j3=r('ext3.js')
core_js=bj+xj
PRE_END='  /* ---------- kanban'
pre_js=j2[:j2.index(PRE_END)]
hook="  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }\n"
js_marks=['  /* ---------- kanban','  /* ---------- full calendar','  /* ---------- messenger','  /* ---------- mail','  /* ---------- charts','  /* ---------- delegated']
jp,_=cut(j2,js_marks)
def wrap(pre,body,tail): return pre+hook+body+tail+'\n})();\n'
mods['kanban']['js']=wrap(pre_js,jp[0],"  S.kanban = kanban; hook(function (r) { $$('.st-kanban', r).forEach(kanban); });")
mods['calendar']['js']=wrap(pre_js,jp[1],"  S.fullCal = fullCal;")
mods['messenger']['js']=wrap(pre_js,jp[2],"  S.messenger = messenger;")
mods['mail']['js']=wrap(pre_js,jp[3],"  S.mail = mail;")
mods['charts']['js']=wrap(pre_js,jp[4],"  S.donut = donut; S.gauge = gauge; S.funnel = funnel; S.hbar = hbar; S.heatmap = heatmap;")
deleg=jp[5]; deleg=deleg[:deleg.index('  function init(root)')]+"""  function init(root) {
    root = root || D;
    $$('.st-checklist', root).forEach(function (cl) { if (cl.__c) return; cl.__c = 1; var all = $$('input[type=checkbox]', cl); if (all.length) { var n = all.filter(function (i) { return i.checked; }).length, bar = $('[data-st-progress]', cl.parentNode); if (bar) { bar.style.width = n / all.length * 100 + '%'; var lab = $('[data-st-progress-label]', cl.parentNode); if (lab) lab.textContent = n + ' of ' + all.length + ' done'; } } });
    $$('.st-file', root).forEach(function (f) { f.tabIndex = 0; });
    try { var k = JSON.parse(localStorage.getItem('st-widgets') || '{}'); Object.keys(k).forEach(function (id) { var el = D.querySelector('[data-w="' + id + '"]'), cb = D.querySelector('[data-st-wtoggle="' + id + '"]'); if (el) el.hidden = !k[id]; if (cb) cb.checked = k[id]; }); } catch (x) { }
  }
"""
mods['forum']['js']=None
mods['adminkit']['js']=wrap(pre_js,deleg,"  hook(init);")  # votes, files, editor, checklist, widgets
# ext3
pre3js=j3[:j3.index('  /* ---------- hotkeys')]
m3=['  /* ---------- hotkeys','  /* ---------- player','  /* ---------- OTP']
q,_=cut(j3,m3)
mods['hotkeys']['js']=wrap(pre3js,q[0],"  S.hotkeys = hotkeys; hook(declarative);")
mods['player']['js']=wrap(pre3js,q[1],"  S.player = player; hook(function (r) { $$('[data-st-player]', r).forEach(player); });")
auth=q[2]; auth=auth[:auth.index('  function init(root)')]
ci=auth.index("  D.addEventListener('click'"); li=auth.index('  function lightbox(')
auth_main,click,light=auth[:ci],auth[ci:li],auth[li:]
gline=[l for l in click.split('\n') if "st-gallery button'); if (g)" in l][0]
click_r=click.replace(gline+'\n','')
mods['auth']['js']=wrap(pre3js,auth_main+click_r,"  hook(function (r) { $$('.st-otp', r).forEach(otp); });")
mods['gallery']['js']=wrap(pre3js,"  D.addEventListener('click', function (e) {\n"+gline+"\n  });\n"+light,"")
mods['theme']=dict(css=open(f'{SRC}/theme/theme.css').read(),js=open(f'{SRC}/theme/theme.js').read())
mods['motion']=dict(css=open(f'{SRC}/motion/motion.css').read(),js=open(f'{SRC}/motion/motion.js').read())
# ---- write ----
core=dict(css=core_css,js=core_js)
def w(n,css,js):
    if css is not None: open(f'{OUT}/strand.{n}.css','w').write(css)
    if js is not None: open(f'{OUT}/strand.{n}.js','w').write(js)
w('core',core_css,core_js)
for n,m in mods.items(): w(n,m.get('css'),m.get('js'))
ALL=['core','feed','content','commerce','workspace','kanban','calendar','messenger','mail','forum','gantt','files','charts','adminkit','player','hotkeys','auth','gallery','theme','motion']
open(f'{OUT}/strand.all.css','w').write(''.join(open(f'{OUT}/strand.{n}.css').read() for n in ALL if os.path.exists(f'{OUT}/strand.{n}.css')))
seen=[];js=''
for n in ALL:
    f=f'{OUT}/strand.{n}.js'
    if os.path.exists(f) and n!='gallery': js+=open(f).read()
open(f'{OUT}/strand.all.js','w').write(js)
shutil.copy(f'{ROOT}/tools/modules.json',OUT); shutil.copy(f'{ROOT}/tools/strand-build.mjs',OUT)
print('written')
