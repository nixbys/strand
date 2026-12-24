import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'build'))
from paths import BUILD, DIST, OUT
import sys,os
from art import art
LOGO='<svg class="st-ico st-ico--24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><ellipse cx="12" cy="12" rx="9.5" ry="4.5" transform="rotate(-28 12 12)"/></svg>'
I=lambda n,c='':f'<i data-icon="{n}"{(" class=%s"%chr(34)+c+chr(34)) if c else ""}></i>'
def av(t,n=1,s=''): return f'<span class="st-avatar{(" st-avatar--"+s) if s else ""}" style="background:var(--hue-{n});color:var(--canvas)" aria-hidden="true">{t}</span>'
PEOPLE=[('Ada Okafor','AO',3),('Mika Kato','MK',2),('Dee Marlowe','DL',4),('Jordan Reyes','JR',5),('Sam Alvarez','SA',6),('Priya Nair','PN',1),('Leo Berg','LB',2)]
def head(title,desc='Orbit - stay close to what matters.',cls='st-stage st-flush'):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#09090b" media="(prefers-color-scheme: dark)"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{title} - Orbit</title><meta name="description" content="{desc}"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="manifest" href="manifest.webmanifest">
<script>try{{var t=localStorage.getItem('st-scheme')||'system';if(t==='system')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t);if(sessionStorage.getItem('orbit-dir')==='rtl')document.documentElement.dir='rtl'}}catch(e){{}}</script>
<link rel="stylesheet" href="assets/tokens.css"><link rel="stylesheet" href="assets/strand.css"><link rel="stylesheet" href="assets/orbit.css"><script src="assets/strand.js"></script><script src="assets/orbit.js" defer></script></head><body class="{cls}"><a class="skip" href="#main">Skip to content</a>
'''
from catalog import PAGES
def palette():
    groups={}
    for f,t,g,i,k in PAGES: groups.setdefault(g,[]).append((f,t,i,k))
    h='<dialog class="st-cmd" id="orbit-cmd" aria-label="Command palette"><div class="st-cmd-head"><i data-icon="search" class="st-ico--20"></i><input class="st-cmd-input" placeholder="Search pages and actions..." aria-label="Command"><span class="st-kbd">Esc</span></div><div class="st-cmd-list" role="listbox"><div class="st-menu-label">Actions</div><button class="st-cmd-item" data-action="theme:toggle"><i data-icon="moon"></i>Toggle theme<span class="st-kbd">Shift D</span></button><button class="st-cmd-item" data-action="toast:info|Shortcuts|Press ? any time to see all keyboard shortcuts."><i data-icon="info"></i>Keyboard shortcuts<span class="st-kbd">?</span></button>'
    for g,items in groups.items():
        h+=f'<div class="st-menu-label">{g}</div>'+''.join(f'<button class="st-cmd-item" data-action="go:{f}"><i data-icon="{i}"></i>{t}{("<span class=%sst-kbd%s>%s</span>"%(chr(34),chr(34),k.upper())) if k else ""}</button>' for f,t,i,k in items)
    return h+'</div><div class="st-cmd-empty" hidden>No matches.</div><div class="st-cmd-foot"><span>Up / Down</span><span>Enter to open</span><span>Esc to close</span></div></dialog>'
def hotkey_js():
    import json
    return '<script>window.ORBIT_GO='+json.dumps([[f,t,k] for f,t,g,i,k in PAGES if k])+';</script>'
def foot_scripts(extra=''): return f'{extra}{palette()}{hotkey_js()}<script>if(window.Strand)Strand.init();</script></body></html>'
PUB=[('index.html','Home'),('blog.html','Journal'),('shop.html','Shop'),('videos.html','Videos'),('pricing.html','Pricing'),('docs.html','Help'),('contact.html','Contact'),('sitemap.html','All pages')]
# A page hero that stands alone is centred (DESIGN.md, hero alignment)
def hero(kicker,title,lead,extra=''): return f'<section class="st-section--sunken" style="border-top:0;padding-block:clamp(40px,7vw,88px)"><div class="st-container st-container--narrow st-stack" style="--gap:16px;text-align:center;align-items:center"><span class="st-kicker">{kicker}</span><h1 class="st-display" style="font-size:var(--fs-h1)">{title}</h1><p class="st-lead" style="margin:0;max-width:56ch">{lead}</p>{extra}</div></section>'
def sitehead(active):
    nav=''.join(f'<a href="{h}"{" aria-current=page" if h==active else ""}>{t}</a>' for h,t in PUB)
    return f'''<header class="st-sitehead"><div class="st-container"><a class="st-brand" href="index.html" style="font-size:18px">{LOGO}Orbit</a><nav class="st-sitenav" aria-label="Primary">{nav}<a class="st-only-mobile" href="login.html">Log in</a></nav>
<div class="st-actions st-cluster" style="--gap:8px"><button class="st-btn st-btn--icon st-btn--ghost" data-st-theme-toggle aria-label="Toggle theme">{I('moon')}</button><a class="st-btn st-btn--ghost" href="login.html">Log in</a><a class="st-btn st-btn--primary st-btn--arrow" href="signup.html">Join Orbit {I('arrow-right')}</a></div>
<button class="st-btn st-btn--icon st-btn--ghost st-menu-btn" data-st-menu-btn aria-expanded="false" aria-label="Menu">{I('menu')}</button></div></header>'''
def sitefoot():
    cols={'Product':[('feed.html','Social feed'),('chat.html','Messenger'),('pricing.html','Pricing'),('shop.html','Shop'),('videos.html','Videos')],'Resources':[('docs.html','Help center'),('safety.html','Report harassment'),('data-start.html','Get a copy of your data'),('variants-auth.html','Layout variants'),('emails.html','Email templates'),('changelog.html','Changelog'),('status.html','System status'),('gallery.html','Gallery')],'Company':[('about.html','About'),('accessibility.html','Accessibility'),('cookies.html','Cookies'),('careers.html','Careers'),('events.html','Events'),('blog.html','Journal'),('contact.html','Contact')],'More':[('principles.html','Principles'),('legal.html','Privacy and terms'),('sitemap.html','Sitemap'),('admin.html','Admin demo'),('login.html','Log in')]}
    c=''.join(f'<div><h2>{k}</h2><ul>'+''.join(f'<li><a href="{h}">{t}</a></li>' for h,t in v)+'</ul></div>' for k,v in cols.items())
    return f'''<footer class="st-foot"><div class="st-container"><div class="st-foot-cols"><div class="st-stack" style="--gap:12px"><a class="st-brand" href="index.html" style="font-size:18px">{LOGO}Orbit</a><p class="st-muted" style="margin:0;max-width:34ch">A demo site built entirely with the <a href="https://github.com/nixbys/strand" class="orbit-built"><img src="assets/strand-mark.svg" width="16" height="16" alt="">Strand design pack</a>. Every page, form and feed is a fictional example.</p></div>{c}</div><div class="st-foot-base"><span>&copy; 2026 Orbit (demo). No real accounts exist. <a class="orbit-link-btn" href="settings.html#ap">Appearance</a> <span aria-hidden="true">&middot;</span> <button type="button" class="orbit-link-btn" data-st-consent-open="#cprefs">Cookie settings</button></span><span><button class="st-btn st-btn--ghost st-btn--sm" popovertarget="lang" aria-label="Language: English">{I("globe")}English</button><div popover class="st-menu st-lang" id="lang"><a class="st-menu-item" href="?lang=en" hreflang="en" lang="en" aria-current="true">English</a><a class="st-menu-item" href="?lang=es" hreflang="es" lang="es">Español</a><a class="st-menu-item" href="?lang=de" hreflang="de" lang="de">Deutsch</a><a class="st-menu-item" href="?lang=ar" hreflang="ar" lang="ar">العربية</a></div> <button class="st-btn st-btn--ghost st-btn--sm" data-st-open="#orbit-cmd" aria-keyshortcuts="Control+K">Search <span class="st-kbd">Ctrl K</span></button> <button class="st-btn st-btn--ghost st-btn--sm" data-demo="shortcuts">Shortcuts <span class="st-kbd">?</span></button> <button type="button" class="st-btn st-btn--ghost st-btn--sm" data-orbit-dir aria-pressed="false">Right-to-left</button></span></div></div></footer><div class="st-consent" data-st-consent role="region" aria-label="Cookie choices" hidden><p>Orbit (demo) can remember your theme between visits and show maps from OpenStreetMap. Nothing is tracked, and you can change this at any time under Cookie settings.</p><div class="st-consent-actions"><button class="st-btn" data-st-consent-choice="reject">Reject all</button><button class="st-btn" data-st-consent-choice="accept">Accept all</button><button class="st-btn st-btn--ghost" data-st-consent-open="#cprefs">Choose</button></div></div><dialog class="st-modal" id="cprefs" aria-labelledby="cprefs-t"><div class="st-modal-head"><h2 id="cprefs-t">Cookie settings</h2></div><div class="st-modal-body"><label class="st-consent-cat"><input type="checkbox" checked disabled><span><b>Essential</b><span>Keeps the site working, such as your sign-in. Always on.</span></span></label><label class="st-consent-cat"><input type="checkbox" data-st-consent-cat="preferences"><span><b>Preferences</b><span>Remembers your theme and layout between visits.</span></span></label><label class="st-consent-cat"><input type="checkbox" data-st-consent-cat="maps"><span><b>Maps</b><span>Shows maps from OpenStreetMap, which sees your IP address when a map loads.</span></span></label></div><div class="st-modal-foot"><button class="st-btn" data-st-close>Cancel</button><button class="st-btn st-btn--primary" data-st-consent-choice="save">Save choices</button></div></dialog>'''
import re
MODS={'feed':r'st-post|st-composer|st-stories|st-chatdock|st-presence|class="st-art"','content':r'st-prose|st-toc|st-art-card|st-faq|st-quote|st-timeline|st-byline','commerce':r'st-product|st-qty|st-swatch|st-line|st-rating','workspace':r'st-workspace','kanban':r'st-kanban','calendar':r'Strand\.fullCal','messenger':r'Strand\.messenger','mail':r'Strand\.mail\(','forum':r'st-topic|st-reply','gantt':r'st-gantt','files':r'st-fgrid','charts':r'Strand\.(donut|gauge|funnel|hbar|heatmap)','adminkit':r'st-vote|st-editor|st-checklist|st-file|data-st-wtoggle|st-matrix|st-invoice|st-sla','player':r'data-st-player|st-watch|st-vcard|data-st-playlist','video':r'data-st-playlist|data-st-sortable|st-modal st-save|data-st-queue-add|data-st-shorts|data-st-subscribe|data-st-history|data-st-comments|st-shortgrid|st-subs\b','hotkeys':r'.','auth':r'st-otp|data-st-strength|data-st-reveal|st-auth|st-lock','gallery':r'st-gallery|st-price','service':r'st-summary\b|st-date\b|st-back\b|st-inset|st-warning|st-banner|st-phase|st-tasklist|data-st-exit|st-btn--start|st-interrupt|st-confirmation|st-choices|data-st-required|data-st-wizard|st-site-alert|st-process|st-icon-list|st-collection','consent':r'.','carousel':r'st-carousel','tour':r'data-st-tour','nav':r'st-sidenav|data-st-toc|st-lang|st-stepnav','layout':r'st-switcher|st-with-sidebar|st-frame|st-reel|st-imposter|st-center','pickers':r'data-st-time|data-st-range|st-color|st-file-input|data-st-signature','qr':r'data-st-qr','data':r'data-st-diff|st-vlist','shell':r'class="st-app"','controls':r'st-btn-group|role="toolbar"|st-addon|st-stepper|st-tree\b|data-st-context|data-st-countdown|st-ribbon|st-fab|data-st-mask','theme':r'.','motion':r'.'}
ORDER=['feed','content','commerce','workspace','kanban','calendar','messenger','mail','forum','gantt','files','charts','adminkit','player','video','hotkeys','auth','gallery','service','controls','consent','carousel','tour','nav','layout','pickers','qr','data','shell','theme','motion']

def _levels(html):
    prev=[0]
    def f(m):
        lv=int(m.group(1)); tag=m.group(0)
        if prev[0] and lv>prev[0]+1 and 'aria-level' not in tag:
            tag=tag[:-1]+f' aria-level="{prev[0]+1}">'; lv=prev[0]+1
        prev[0]=lv; return tag
    return re.sub(r'<h([1-6])\b[^>]*>',f,html)
# Icons are drawn at build time, so pages show them with JavaScript off (Tor Browser "Safest", NoScript).
# The SVG matches Strand.icon() exactly; <i data-icon> inside scripts stays for the runtime to replace.
def _icon_map():
    base=open(os.path.join(DIST,'strand.core.js')).read()
    block=base[base.index('var ICONS = {'):base.index('\n  };',base.index('var ICONS = {'))]
    icons=dict(re.findall(r"^\s*'?([\w-]+)'?:\s*'([^']*)',?\s*$",block,flags=re.M))
    flip=set(re.findall(r"'([\w-]+)': 1",re.search(r'var FLIP = \{([^}]*)\}',base).group(1)))
    # icons a module adds with Strand.addIcons, such as thumbs-up in video
    for f in sorted(os.listdir(DIST)):
        if f.startswith('strand.') and f.endswith('.js') and '.min.' not in f and f not in ('strand.core.js','strand.all.js'):
            for b in re.findall(r'addIcons\(\{(.*?)\n\s*\}\);',open(os.path.join(DIST,f)).read(),flags=re.S):
                for k,v in re.findall(r"^\s*'?([\w-]+)'?:\s*'([^']*)',?\s*$",b,flags=re.M): icons.setdefault(k,v)
    return icons,flip
ICONS,FLIP=_icon_map()
def _svg(m):
    n,c=m.group(1),m.group(2)
    if n not in ICONS: return m.group(0)
    return f'<svg class="st-ico{" st-ico--flip" if n in FLIP else ""}{(" "+c) if c else ""}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'
def _icons(html):
    parts=re.split(r'(<script\b.*?</script[^>]*>)',html,flags=re.S|re.I)
    return ''.join(x if i%2 else re.sub(r'<i data-icon="([\w-]+)"(?: class="([^"]*)")?></i>',_svg,x) for i,x in enumerate(parts))
# Widgets that a script builds show nothing with JavaScript off. Each empty host handed to a Strand widget
# gets the "can't load" notice in <noscript> before it, and data-st-js, which hides the empty box when
# scripting is off. One-time code entry gets a working single field instead.
NOJS_LABEL={'line':'This chart','bar':'This chart','radar':'This chart','donut':'This chart','gauge':'This chart','funnel':'This chart',
            'hbar':'This chart','heatmap':'This chart','fullCal':'The calendar','mail':'Mail','messenger':'Messages','kanban':'The board'}
NOJS_DEMO={'feed':'The feed','rl':'Search'}   # filled by the demo's own scripts, not by a Strand widget
def nojs_notice(what):
    return ('<noscript><div class="st-unavailable" role="status"><strong>'+what+' can’t load here</strong>'
            '<p>Why: JavaScript is turned off in this browser, for example by Tor Browser’s Safest level or NoScript.</p>'
            '<p>Allow scripts for this site to see it. The rest of the page works without them.</p></div></noscript>')
OTP_FALLBACK=('<noscript><label class="st-label" for="otp-plain">6-digit code</label>'
              '<input class="st-input" id="otp-plain" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6"></noscript>')
def _nojs(html):
    js=''.join(re.findall(r'<script>(.*?)</script[^>]*>',html,flags=re.S|re.I))
    hosts={i:fn for fn,i in re.findall(r'''Strand\.(\w+)\(document\.getElementById\(["'](\w+)["']\)''',js)}
    hosts.update({i:fn for v,i,fn in re.findall(r'''var (\w+)=document\.getElementById\(["'](\w+)["']\);Strand\.(\w+)\(\1\b''',js)})
    labels={i:NOJS_LABEL[fn] for i,fn in hosts.items() if fn in NOJS_LABEL}
    labels.update({i:l for i,l in NOJS_DEMO.items() if re.search(rf'\bid="?{i}"?[\s>]',html)})
    for i,what in labels.items():
        html=re.sub(rf'<(div|ul)\b([^>]*?)\bid=("?){i}\3([\s>][^>]*)?>(</\1>)',
                    lambda m:nojs_notice(what)+'<'+m.group(1)+m.group(2)+'id='+m.group(3)+i+m.group(3)+' data-st-js'+(m.group(4) or '')+'>'+m.group(5),html,count=1)
    return re.sub(r'(<div class="st-otp"[^>]*)>(</div>)',lambda m:OTP_FALLBACK+m.group(1)+' data-st-js>'+m.group(2),html)
import hashlib
def _fingerprint(html):
    """assets/x.css -> assets/x.css?v=<hash of its content>: a changed file gets a new address, so no browser pairs a new page with an old cached file"""
    def sub(m):
        f=os.path.join(OUT,'assets',m.group(2))
        if not os.path.isfile(f): return m.group(0)
        return f'{m.group(1)}="assets/{m.group(2)}?v={hashlib.sha256(open(f,"rb").read()).hexdigest()[:10]}"'
    return re.sub(r'(href|src)="assets/([^"?#]+\.(?:css|js))"',sub,html)
def page(path,html):
    os.makedirs(OUT,exist_ok=True)
    body=re.sub(r'<head>.*?</head>','',html,flags=re.S)
    used=[m for m in ORDER if re.search(MODS[m],body)]
    css='<link rel="stylesheet" href="assets/strand.core.min.css">'+''.join(f'<link rel="stylesheet" href="assets/strand.{m}.min.css">' for m in used if m not in('hotkeys','calendar','messenger','mail','charts') or True if os.path.exists(f'{DIST}/strand.{m}.min.css'))
    js='<script src="assets/strand.core.min.js"></script>'+''.join(f'<script src="assets/strand.{m}.min.js"></script>' for m in used if os.path.exists(f'{DIST}/strand.{m}.min.js'))
    html=_levels(html).replace('<link rel="stylesheet" href="assets/strand.css">',css).replace('<script src="assets/strand.js"></script>',js)
    # scripts must not write style="" into HTML under a strict Content Security Policy; Strand applies data-st-style
    html=re.sub(r'<script>(.*?)</script[^>]*>',lambda m:'<script>'+re.sub(r'(?<![-\w.])style=','data-st-style=',m.group(1))+'</script>',html,flags=re.S|re.I)
    html=_fingerprint(_nojs(_icons(html)))
    open(f'{OUT}/{path}','w').write(html)
