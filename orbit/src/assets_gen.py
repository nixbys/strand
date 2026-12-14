import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'build'))
from paths import DEMO_SRC, ROOT
import json,os,re,shutil
from common import OUT
os.makedirs(OUT+'/assets',exist_ok=True)
P=ROOT
shutil.copy(ROOT+'/brand/strand-mark.svg',OUT+'/assets/strand-mark.svg')
# one source of truth: the published tokens.css, comments stripped
open(OUT+'/assets/tokens.css','w').write(re.sub(r'\s*/\*.*?\*/','',open(ROOT+'/tokens.css').read(),flags=re.S))
shutil.copytree(ROOT+'/fonts',OUT+'/fonts',dirs_exist_ok=True)
shutil.copy(DEMO_SRC+'/favicon.svg',OUT+'/favicon.svg')
json.dump({'name':'Orbit, a Strand demo','short_name':'Orbit','start_url':'index.html','display':'standalone','background_color':'#ffffff','theme_color':'#ffffff','icons':[{'src':'favicon.svg','sizes':'any','type':'image/svg+xml'}]},open(OUT+'/manifest.webmanifest','w'),indent=2); open(OUT+'/manifest.webmanifest','a').write('\n')
# fonts: self-hosted in fonts/ (copied to demo/fonts above); no third-party requests
import glob
for f in glob.glob(OUT+'/assets/strand.*'): os.remove(f)
for f in glob.glob(P+'/dist/strand.*.min.*'):
    if not os.path.basename(f).startswith('strand.all'): shutil.copy(f,OUT+'/assets/'+os.path.basename(f))
open(OUT+'/assets/orbit.css','w').write('''
.skip{position:absolute;inset-inline-start:8px;top:8px;transform:translateY(-250%);z-index:100;background:var(--inverse);color:var(--ink-inverse);padding:8px 14px;border-radius:var(--radius-md)}.skip:focus{transform:none}
.st-only-mobile{display:none}@media(max-width:820px){.st-only-mobile{display:block}}
.hero-art{position:absolute;inset:0;pointer-events:none;overflow:hidden;color:var(--line)}.hero-art .st-web{position:absolute;inset-inline-end:-10%;top:-30%;width:90%;aspect-ratio:1}
.hero{position:relative;padding-block:clamp(56px,10vw,136px) clamp(40px,7vw,96px)}.hero .st-container{position:relative}
.mock{border:1px solid var(--line);border-radius:var(--radius-2xl);background:var(--canvas-subtle);padding:clamp(8px,2vw,20px);box-shadow:var(--shadow-lg)}
.mock .st-post{max-width:560px;margin:auto}
.cover{position:relative;width:100%;height:clamp(160px,28vw,340px);border-radius:0 0 var(--radius-lg) var(--radius-lg);overflow:hidden;border:1px solid var(--line);border-top:0}.cover svg{position:absolute;inset:0;width:100%;height:100%}
.profile-head{display:flex;flex-wrap:wrap;align-items:flex-start;gap:16px;margin-top:-48px;padding:0 var(--gutter);position:relative}.profile-head .st-avatar{width:112px;height:112px;font-size:36px;border:4px solid var(--canvas)}
.photo-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;border-radius:var(--radius-md);overflow:hidden}.photo-grid .st-art{aspect-ratio:1;border:0}
.tabline{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid var(--line);padding:0 var(--gutter);scrollbar-width:none}.tabline a{padding:14px 14px;color:var(--ink-muted);text-decoration:none;font-weight:500;border-bottom:2px solid transparent;white-space:nowrap}.tabline a[aria-current=page]{color:var(--ink);border-color:var(--accent)}.tabline a:hover{color:var(--ink)}
.navicons{display:flex;gap:2px;margin-inline:auto}.navicons{align-self:stretch;align-items:center}.navicons a{position:relative;display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border-radius:var(--radius-md);font:500 14px/20px var(--font-sans);color:var(--ink-muted);text-decoration:none;transition:color var(--dur-fast),background var(--dur-fast)}.navicons a:hover{background:var(--surface-sunken);color:var(--ink)}.navicons a .st-badge{min-width:18px;text-align:center}.ev-row{padding:16px;display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:16px;align-items:center}@media(max-width:420px){.ev-row{grid-template-columns:56px minmax(0,1fr);gap:12px}.ev-row>:last-child{grid-column:2;justify-self:start}}@media(max-width:1000px){.navicons .navlabel{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}.navicons a[aria-current=page]{color:var(--ink)}.navicons a[aria-current=page]::after{content:"";position:absolute;inset-inline-start:8px;inset-inline-end:8px;bottom:-8px;height:2px;border-radius:calc(var(--radius-xs) * .5);background:var(--accent)}@media(max-width:760px){.navicons{display:none}.topsearch{display:none}}
.rail{position:sticky;top:72px;display:grid;gap:16px;align-self:start}.rail h3{margin:0 0 8px;font:600 15px/20px var(--font-sans);color:var(--ink-muted)}
.skel-post{padding:16px;display:grid;gap:12px}
.pill-note{display:inline-flex;gap:8px;align-items:center;padding-block: 4px; padding-inline: 4px 12px;border:1px solid var(--line);border-radius:var(--radius-pill);background:var(--surface);font-size:13px;color:var(--ink-muted)}.pill-note b{background:var(--accent);color:var(--on-accent);border-radius:var(--radius-pill);padding:2px 8px;font-weight:600}
.feature-ico{width:44px;height:44px;border-radius:var(--radius-lg);display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-ink)}
.price-grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));align-items:stretch}
.price-card{display:flex;flex-direction:column;gap:16px;padding:28px;border:1px solid var(--line);border-radius:var(--radius-xl);background:var(--surface)}.price-card--hot{border-color:var(--ink);box-shadow:var(--shadow-md)}.price-card ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}.price-card li{display:flex;gap:8px;align-items:flex-start}.price-card li .st-ico{color:var(--success);flex:none;margin-top:2px}.price-card .amt{font:600 44px/1 var(--font-sans);letter-spacing:-.04em}
.st-app[data-shell=top] .admin-nav-note{display:none}.admin-nav-note{padding:12px;margin:8px;border:1px solid var(--line);border-radius:var(--radius-lg);background:var(--surface);font-size:12px;color:var(--ink-muted)}@media(min-width:744px) and (max-width:1199px){.admin-nav-note{display:none}}
.mod-card{display:grid;gap:12px;padding:16px;border:1px solid var(--line);border-radius:var(--radius-lg);background:var(--surface);transition:opacity var(--dur-slow),transform var(--dur-slow) var(--ease-standard)}.mod-card[data-gone]{opacity:0;transform:translateX(calc(24px * var(--st-x, 1)))}
.stat-big{font:600 clamp(2.25rem,1.6rem+3vw,4rem)/1 var(--font-sans);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
''')
open(OUT+'/assets/orbit.js','w').write('''
document.addEventListener('st:theme',function(e){try{localStorage.setItem('orbit-theme',(e.detail&&e.detail.theme)||document.documentElement.getAttribute('data-theme'))}catch(x){}});
document.addEventListener('click',function(e){var b=e.target.closest('[data-st-theme-toggle]');if(b)setTimeout(function(){try{localStorage.setItem('orbit-theme',document.documentElement.getAttribute('data-theme'))}catch(x){}},0)});
document.addEventListener('click',function(e){var a=e.target.closest('a[href="#"]');if(a)e.preventDefault()});
document.addEventListener('click',function(e){var b=e.target.closest('[data-demo]');if(!b)return;var a=b.getAttribute('data-demo');if(a==='shortcuts'&&window.Strand&&Strand.hotkeys)Strand.hotkeys.sheet();else if(a==='print')window.print();else if(a==='pick-file'){var i=document.querySelector('#dz input');if(i)i.click()}});
document.addEventListener('st:command',function(e){var a=e.detail.action||'';if(a.indexOf('go:')===0)location.href=a.slice(3)});
(function(){function go(){if(!window.Strand||!Strand.hotkeys)return setTimeout(go,30);(window.ORBIT_GO||[]).forEach(function(p){Strand.hotkeys.register({keys:p[2],desc:'Go to '+p[1],group:'Go to',run:function(){location.href=p[0]}})})}go()})();
''')
open(OUT+'/assets/orbit.css','a').write('a.st-side-item{text-decoration:none}.st-topbar .st-brand{font-size:18px}.contact-row{display:flex;gap:10px;align-items:center;padding:6px 8px;border-radius:var(--radius-md)}.contact-row:hover{background:var(--surface-sunken)}.rail .st-panel-body{padding:12px}.rail .st-list-item>.st-ico{color:var(--ink-muted)}.rail .st-list-item:hover>.st-ico{color:var(--ink)}.sponsored{display:grid;gap:8px;grid-template-columns:96px 1fr;align-items:center}.sponsored .st-art{aspect-ratio:1;border-radius:var(--radius-md);border:1px solid var(--line)}')

open(OUT+'/assets/orbit.css','a').write(open(f'{DEMO_SRC}/extra.css').read())
# page-specific rules that used to be inline <style> blocks (kept out of pages for a strict Content Security Policy)
open(OUT+'/assets/orbit.css','a').write('.st-only-wide{display:inline}@media(max-width:1000px){.st-only-wide{position:absolute;width:1px;height:1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}@media(max-width:960px){#pg{grid-template-columns:minmax(0,1fr)!important}}')
open(OUT+'/assets/orbit.js','a').write(open(f'{DEMO_SRC}/extra.js').read())
