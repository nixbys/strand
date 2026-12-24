# Regression checks for fixed bugs: each loads dist/strand.all into a small page and checks one behaviour.
import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
# the demo site, from a server that answers range requests, so videos can seek
srv2 = subprocess.Popen([sys.executable, os.path.join(ROOT, 'orbit/src/rangeserver.py'), '8768'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = 'http://localhost:8766/'; res = []; errs = []
def ck(n, c): res.append((n, bool(c))); (None if c else print('FAIL', n))
HEAD = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>t</title><link rel="stylesheet" href="/dist/strand.all.min.css"></head><body>'
try:
  with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox'])
    def pg(body, consent=True, scheme='light', first=False):
        c = b.new_context(viewport={'width': 1000, 'height': 700}, color_scheme=scheme)
        if consent: c.add_init_script("localStorage.setItem('st-consent',JSON.stringify({cats:{},at:'t'}))")
        js = '<script src="/dist/strand.all.min.js"></script>'
        html = (HEAD.replace('<body>', '<body class="st-stage">') + js + body if first else HEAD + body + js) + '</body></html>'   # first: a component preview, whose scripts use Strand
        c.route(U + 't.html', lambda r: r.fulfill(status=200, content_type='text/html', body=html))
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(U + 't.html'); g.wait_for_timeout(150); return g

    # auth: a code from a text message lands in the first box all at once
    g = pg('<div class="st-otp" data-len="6"></div>')
    g.evaluate("document.querySelector('.st-otp').addEventListener('st:otp',e=>window.got=e.detail.value)")
    ck('otp: no maxlength on the boxes', g.locator('.st-otp input[maxlength]').count() == 0)
    g.fill('.st-otp input >> nth=0', '123456')
    ck('otp: autofill spreads over the boxes', g.evaluate("[...document.querySelectorAll('.st-otp input')].map(i=>i.value).join('')") == '123456' and g.evaluate('window.got') == '123456')
    g.locator('.st-otp input').nth(1).fill('7'); ck('otp: typing one digit still works', g.locator('.st-otp input').nth(1).input_value() == '7')
    # auth: the reveal button keeps its name and says pressed
    g = pg('<input id="pw" type="password" aria-label="Password"><button type="button" data-st-password="#pw" aria-pressed="false" aria-label="Show password">o</button>')
    g.click('[data-st-password]')
    ck('reveal: name stays, pressed changes', g.get_attribute('#pw', 'type') == 'text' and g.get_attribute('[data-st-password]', 'aria-label') == 'Show password' and g.get_attribute('[data-st-password]', 'aria-pressed') == 'true')

    # Strand.init on new content: wizard, site alert, consent banner, hotkeys
    g = pg('<div id="host"></div>', consent=False)
    g.evaluate("sessionStorage.setItem('st-alert-a1','1')")
    g.evaluate("""document.getElementById('host').innerHTML='<div class="st-site-alert" data-st-alert-id="a1">Note</div><div data-st-consent hidden>Cookies?</div>'
      +'<form data-st-wizard data-st-validate novalidate id="wz"><p data-st-wizard-status></p><section data-st-step><h2>One</h2><input id="f1" required aria-label="Name"></section>'
      +'<section data-st-step hidden><h2>Two</h2><input id="f2" aria-label="More"></section><button type="button" data-st-wizard-next>Next</button><button data-st-wizard-done hidden>Send</button></form>';
      document.getElementById('wz').addEventListener('st:valid',()=>window.sent=1); Strand.init(document.getElementById('host'))""")
    ck('init: new wizard set up', g.inner_text('[data-st-wizard-status]') == 'Step 1 of 2')
    ck('init: dismissed site alert stays hidden', g.locator('.st-site-alert').is_hidden())
    ck('init: new consent banner shows when no choice is stored', g.locator('[data-st-consent]').is_visible())
    g.fill('#f1', 'Ann'); g.press('#f1', 'Enter'); g.wait_for_timeout(100)
    ck('wizard: Enter before the last step goes to the next step', g.locator('#f2').is_visible() and not g.evaluate('window.sent'))
    g.press('#f2', 'Enter'); g.wait_for_timeout(100); ck('wizard: Enter on the last step sends', g.evaluate('window.sent') == 1)

    g = pg('<div id="h"></div>')
    g.evaluate("""const h=document.getElementById('h');h.innerHTML='<button data-st-hotkey="q" onclick="window.a=(window.a||0)+1">Old</button>';Strand.init(h);
      h.innerHTML='<button data-st-hotkey="q" onclick="window.b=(window.b||0)+1">New</button>';Strand.init(h)""")
    g.mouse.click(500, 600); g.keyboard.press('q')
    ck('hotkeys: a swapped-out element gives up its shortcut', g.evaluate('window.b') == 1 and not g.evaluate('window.a') and g.evaluate("Strand.hotkeys.list().filter(h=>h.keys==='q').length") == 1)

    # consent: "Always load" on one embed loads the others of that kind and leaves the banner up
    E='<div data-st-embed data-st-consent-cat="maps" data-src="'+U+'blank"><label><input type="checkbox" data-st-embed-always checked> Always</label><button type="button" data-st-embed-load>Load</button></div>'
    g = pg('<div data-st-consent>Cookies?</div>'+E+E, consent=False)
    g.locator('[data-st-embed-load]').first.click(); g.wait_for_timeout(100)
    ck('consent: always load loads every embed of the kind', g.locator('[data-st-embed] iframe').count() == 2)
    ck('consent: the banner still asks', g.locator('[data-st-consent]').is_visible())
    g.reload(); g.wait_for_timeout(150)
    ck('consent: after reload embeds load and the banner still asks', g.locator('[data-st-embed] iframe').count() == 2 and g.locator('[data-st-consent]').is_visible())
    # pickers: a bad step does not hang; signature saves black ink in dark mode
    g = pg('<div data-st-time data-step="-15" data-min="09:00" data-max="10:00" data-name="t"></div>')
    ck('time picker: step of 0 or less falls back to 30 minutes', g.evaluate("JSON.parse(document.querySelector('[data-st-time]').getAttribute('data-options')).length") == 3)
    g = pg('<div class="st-signature" data-st-signature style="color:#fff;background:#111"><canvas style="width:300px;height:120px;display:block"></canvas><input type="hidden" name="sig"></div>', scheme='dark')
    bx = g.locator('canvas').bounding_box(); g.mouse.move(bx['x'] + 20, bx['y'] + 60); g.mouse.down(); g.mouse.move(bx['x'] + 200, bx['y'] + 62, steps=8); g.mouse.up(); g.wait_for_timeout(100)
    ink = g.evaluate("""new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);
      const d=x.getImageData(0,0,c.width,c.height).data;let max=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>200)max=Math.max(max,d[k],d[k+1],d[k+2]);ok(max)};i.src=document.querySelector('input[name=sig]').value})""")
    ck('signature: saved strokes are black even on a dark pad', ink == 0)

    # gallery: arrow keys keep working after the first one
    A='<button aria-label="%s"><span class="st-art"></span></button>'
    g = pg('<div class="st-gallery">'+A%'One'+A%'Two'+A%'Three'+'</div>')
    g.click('.st-gallery button >> nth=0'); g.keyboard.press('ArrowRight'); g.keyboard.press('ArrowRight')
    ck('gallery: two arrow presses move two pictures', g.inner_text('.st-lb-cap') == 'Three')
    # charts: all-zero data, labels as text, no shared ids, radar label escaped
    g = pg('<div id="a"></div><div id="b"></div><div id="c"></div><div id="d"></div><div id="e"></div><div id="f"></div>')
    g.evaluate("""Strand.hbar(a,{items:[{name:'x',value:0}]});Strand.donut(b,{items:[{name:'x',value:0}]});Strand.funnel(c,{steps:[{name:'x',value:0}]});
      Strand.heatmap(d,{cols:['<b data-xss>'],rows:['r'],values:[[0]]});Strand.line(e,{labels:['a','b'],series:[{name:'s',values:[1,2]}]});Strand.line(f,{labels:['a','b'],series:[{name:'t',values:[1,2]}]})""")
    ck('charts: all-zero data draws no NaN', 'NaN' not in g.evaluate("a.innerHTML+b.innerHTML+c.innerHTML+d.innerHTML") and '>0<' in g.inner_html('#b'))
    ck('charts: heatmap labels are text', g.locator('[data-xss]').count() == 0)
    ck('charts: two line charts share no ids', g.evaluate("document.querySelectorAll('[id=cr],[id=dots]').length") == 0)
    g.evaluate("""Strand.radar(a,{axes:['x','y','z'],series:[{name:'q"><i data-xss2>',values:[1,2,3]}]})""")
    ck('radar: names stay inside the label', g.locator('[data-xss2]').count() == 0 and 'q">' in g.get_attribute('#a svg', 'aria-label'))
    # theme panel accent: with the consent module, remembered only after consent to preferences
    g = pg('<div data-st-consent hidden><input type="checkbox" data-st-consent-cat="preferences" aria-label="Preferences"></div>', consent=False)
    g.evaluate("Strand.theme.set({accent:'#0b6e4f'})")
    ck('theme: accent not stored before consent', g.evaluate("localStorage.getItem('st-theme')") is None)
    g.evaluate("Strand.consent.set('accept')"); g.evaluate("Strand.theme.set({accent:'#0b6e4f'})")
    ck('theme: accent stored after consent', g.evaluate("localStorage.getItem('st-theme')") is not None)
    # tags: removing one keeps focus in the field
    g = pg('<div class="st-tags"><input aria-label="Tags"></div>')
    g.fill('.st-tags input', 'red'); g.press('.st-tags input', 'Enter'); g.click('.st-tag button')
    ck('tags: focus returns to the field after removing a tag', g.evaluate("document.activeElement.matches('.st-tags input')") and g.locator('.st-tag').count() == 0)
    # motion
    g = pg('<span id="c" class="st-badge">1</span><div class="st-marquee" data-st-marquee><div class="st-marquee-view"><div class="st-marquee-track"><ul><li>A</li></ul></div></div><button type="button" data-st-marquee-toggle data-play-label="Lecture">Pause</button></div>')
    g.evaluate("Strand.motion.count(document.getElementById('c'),0);Strand.motion.count(document.getElementById('c'),3)"); g.wait_for_timeout(350)
    ck('count: a new number cancels the hide', g.locator('#c').is_visible() and g.inner_text('#c') == '3')
    g.click('[data-st-marquee-toggle]')
    ck('marquee: button says what it will do, no aria-pressed', g.inner_text('[data-st-marquee-toggle]') == 'Lecture' and g.get_attribute('[data-st-marquee-toggle]', 'aria-pressed') is None)

    st = lambda: g.evaluate("getComputedStyle(document.querySelector('.st-marquee-track')).animationPlayState")
    g.click('[data-st-marquee-toggle]'); g.wait_for_timeout(50)
    ck('marquee: Play starts it with the mouse and focus still on the button', st() == 'running' and g.evaluate("document.activeElement.matches('[data-st-marquee-toggle]')"))
    vb = g.locator('.st-marquee-view').bounding_box(); g.mouse.move(vb['x'] + vb['width'] / 2, vb['y'] + vb['height'] / 2); g.wait_for_timeout(50); ck('marquee: a mouse over the row pauses it', st() == 'paused')
    # player settings menu: data-menu-open="both" on the demo player
    c = b.new_context(viewport={'width': 1280, 'height': 900}); c.add_init_script("localStorage.setItem('st-consent',JSON.stringify({cats:{},at:'t'}))")
    g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(U + 'orbit/site/watch.html'); g.wait_for_timeout(300)
    gear = g.locator('.st-player [data-a=settings]'); gb = gear.bounding_box(); menu = g.locator('.st-pl-menu')
    g.mouse.move(gb['x'] + gb['width'] / 2, gb['y'] + gb['height'] / 2); g.wait_for_timeout(350)
    ck('player menu: hover opens it without moving focus', menu.count() == 1 and gear.get_attribute('aria-expanded') == 'true' and not g.evaluate("!!document.activeElement.closest('.st-pl-menu')"))
    g.mouse.move(5, 5); g.wait_for_timeout(500); ck('player menu: leaving closes it', menu.count() == 0 and gear.get_attribute('aria-expanded') == 'false')
    g.mouse.move(gb['x'] + gb['width'] / 2, gb['y'] + gb['height'] / 2); g.wait_for_timeout(350); g.mouse.down(); g.mouse.up(); g.mouse.move(5, 5); g.wait_for_timeout(500)
    ck('player menu: a click keeps it open', menu.count() == 1)
    g.mouse.move(gb['x'] + gb['width'] / 2, gb['y'] + gb['height'] / 2); g.mouse.down(); g.mouse.up(); g.wait_for_timeout(100); ck('player menu: a second click closes it', menu.count() == 0)
    g.mouse.move(5, 5); g.wait_for_timeout(500); gear.focus(); g.keyboard.press('Enter'); g.wait_for_timeout(100)
    ck('player menu: Enter opens it and focuses the first item', menu.count() == 1 and g.evaluate("!!document.activeElement.closest('.st-pl-menu')"))
    g.keyboard.press('Escape'); g.wait_for_timeout(100); ck('player menu: Escape closes it and focus returns to the gear', menu.count() == 0 and g.evaluate("document.activeElement.matches('[data-a=settings]')"))
    c.close()
    # nav, mega menu and footer fit a 320px phone (#21)
    for name in ('Navigation', 'MegaMenu', 'Hero'):
        body = open(os.path.join(ROOT, 'docs/components', name, 'preview.html')).read().split('<body', 1)[1].split('>', 1)[1].rsplit('</body>', 1)[0]
        g = pg(body, first=True); g.set_viewport_size({'width': 320, 'height': 800}); g.wait_for_timeout(100)
        if name == 'MegaMenu': g.click('[data-st-mega]'); g.wait_for_timeout(100)
        w = g.evaluate("(()=>{let m=[0,''];for(const e of document.querySelectorAll('.st-nav, .st-nav *, .st-footer, .st-footer *'))if(e.getClientRects().length&&e.getBoundingClientRect().right>m[0])m=[e.getBoundingClientRect().right,e.tagName+'.'+e.className];return m})()")
        ck(f'{name} preview: nothing runs past a 320px screen ({w[0]:.0f}px {w[1]})', w[0] <= 321)
    # video patterns (#19): chapters list, video card progress and hover preview, chip row
    def demo(path, w=1280, **kw):
        c = b.new_context(viewport={'width': w, 'height': 900}, **kw); c.add_init_script("localStorage.setItem('st-consent',JSON.stringify({cats:{},at:'t'}))")
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto('http://localhost:8768/' + path); g.wait_for_timeout(300); return g
    g = demo('watch.html'); g.wait_for_function("document.querySelector('#vid video').readyState >= 1")
    ck('chapters: the list has one button per chapter', g.locator('.st-chapters button').count() == 3)
    g.locator('.st-chapters button').nth(1).click(); g.wait_for_timeout(300)
    ck('chapters: a click seeks there and marks it current', abs(g.evaluate("document.querySelector('#vid video').currentTime") - 8) < 1.5 and g.locator('.st-chapters button').nth(1).get_attribute('aria-current') == 'true')
    ck('chapters: the controls name the current chapter', g.inner_text('.st-pl-chap') == 'Shortcuts')
    g.evaluate("document.querySelector('#vid video').pause()")
    g = demo('videos.html'); card = g.locator('.st-vcard').first
    ck('video card: part-watched bar with text for screen readers', g.locator('.st-vcard .st-vprog').count() == 2 and 'Watched 40%' in card.inner_text())
    tb = g.locator('.st-vcard .st-thumb').first.bounding_box(); g.mouse.move(tb['x'] + 40, tb['y'] + 40); g.wait_for_timeout(800)
    ck('video card: a resting mouse plays a muted preview', g.evaluate("(()=>{const v=document.querySelector('.st-vcard .st-vpreview');return !!v&&v.muted&&v.getAttribute('aria-hidden')==='true'})()"))
    g.mouse.move(5, 5); g.wait_for_timeout(100); ck('video card: leaving removes the preview', g.locator('.st-vpreview').count() == 0)
    g = demo('videos.html', reduced_motion='reduce'); tb = g.locator('.st-vcard .st-thumb').first.bounding_box(); g.mouse.move(tb['x'] + 40, tb['y'] + 40); g.wait_for_timeout(800)
    ck('video card: no preview with reduced motion', g.locator('.st-vpreview').count() == 0)
    g = demo('videos.html', w=390)
    ck('chip row: scrolls sideways, the page does not', g.evaluate("(()=>{const r=document.querySelector('.st-chiprow');return r.scrollWidth>r.clientWidth&&document.documentElement.scrollWidth<=390})()"))
    # controls
    g = pg('<input id="m" data-st-mask="(999) 999-9999" aria-label="Phone"><time id="cd" data-st-countdown datetime="2999-01-01T00:00:00Z"></time>')
    g.fill('#m', '555 123 4567 '); g.dispatch_event('#m', 'blur')
    ck('mask: no maxlength cut, value formats', g.evaluate("document.getElementById('m').maxLength") == -1 and g.input_value('#m') == '(555) 123-4567')
    g.evaluate("window.n=0;const ci=window.clearInterval;window.clearInterval=function(t){window.n++;return ci(t)};document.getElementById('cd').remove()"); g.wait_for_timeout(1300)
    ck('countdown: stops once removed from the page', g.evaluate('window.n') >= 1)

    # data: diff keeps line numbers with the shared start and end trimmed; a long file is quick
    r = g.evaluate("Strand.diff.lines(['a','b','c','d'],['a','x','c','d'])")
    ck('diff: rows and line numbers', r == [[' ', 'a', 1, 1], ['+', 'x', '', 2], ['-', 'b', 2, ''], [' ', 'c', 3, 3], [' ', 'd', 4, 4]])
    ms = g.evaluate("(()=>{const a=Array.from({length:8000},(_,i)=>'line '+i),b=a.slice();b[4000]='changed';const t=performance.now();const r=Strand.diff.lines(a,b);return [performance.now()-t,r.length]})()")
    ck(f'diff: 8000 lines with one change is quick ({ms[0]:.0f} ms)', ms[0] < 200 and ms[1] == 8001)
    # review #26: a lone required checkbox and a required select are validated like text fields
    g = pg('<form data-st-validate novalidate id="vf"><div class="st-error-summary" hidden></div><div class="st-field"><label for="s1">Topic</label><select id="s1" class="st-input" required><option value="">Choose</option><option>Billing</option></select></div>'
           '<label class="st-choice"><input type="checkbox" id="agree" required><span>I agree</span></label><button>Send</button></form>')
    g.evaluate("document.getElementById('vf').addEventListener('st:valid',()=>window.sent=1)")
    g.click('#vf button'); g.wait_for_timeout(100)
    ck('validate: required select and checkbox stop the form', not g.evaluate('window.sent') and g.get_attribute('#s1', 'aria-invalid') == 'true' and g.get_attribute('#agree', 'aria-invalid') == 'true')
    ck('validate: both are in the error summary', g.locator('.st-error-summary a').count() == 2)
    ck('validate: the checkbox error sits after its label', g.evaluate("document.querySelector('label.st-choice').nextElementSibling.matches('.st-error')"))
    g.select_option('#s1', 'Billing'); g.check('#agree'); g.click('#vf button'); g.wait_for_timeout(100)
    ck('validate: once filled, the form goes through and the errors go', g.evaluate('window.sent') == 1 and g.locator('#vf .st-error').count() == 0)
    g = pg('<form data-st-validate novalidate id="rf"><div class="st-error-summary" hidden></div><fieldset><legend>Plan</legend><label><input type="radio" name="p" value="a" required> A</label><label><input type="radio" name="p" value="b"> B</label></fieldset><button>Send</button></form>')
    g.evaluate("document.getElementById('rf').addEventListener('st:valid',()=>window.sent=1)")
    g.click('#rf button'); g.wait_for_timeout(100)
    ck('validate: a required radio group stops the form and is in the summary', not g.evaluate('window.sent') and g.locator('#rf .st-error-summary a').count() == 1)
    g.check('#rf input[value=b]'); g.click('#rf button'); g.wait_for_timeout(100)
    ck('validate: one choice in the group lets the form through', g.evaluate('window.sent') == 1)
    # review #26: ratings fill to the value; empty cart has no count, total or checkout; one comment is singular
    g = demo('shop.html')
    ck('rating: stars fill to the rating', g.evaluate("getComputedStyle(document.querySelector('.st-stars')).getPropertyValue('--v').trim()") == '90%')
    ck('cart: no count badge and no checkout while empty', g.locator('#cn').is_hidden() and g.evaluate("document.getElementById('cfoot').hidden"))
    g.locator('[data-add]').first.click(); g.wait_for_timeout(150)
    ck('cart: count and checkout appear once something is added', g.locator('#cn').is_visible() and g.locator('#cn').inner_text() == '1' and not g.evaluate("document.getElementById('cfoot').hidden"))
    g = demo('feed.html')
    words = g.evaluate("[...document.querySelectorAll('[data-st-ccount]')].map(c=>c.parentNode.textContent.trim())")
    ck('feed: "1 comment", never "1 comments"', '1 comment' in words and '1 comments' not in words)
    g = demo('404.html')
    ck('404: the heading is ink, not muted', g.evaluate("(()=>{const h=document.querySelector('.st-empty h1, h1');return getComputedStyle(h).color===getComputedStyle(document.body).color})()"))
    mails = {k: open(os.path.join(ROOT, 'orbit/site/emails', k + '.html')).read() for k in ('verify', 'reset', 'receipt', 'notification')}
    ck('emails: each links to the page that continues its flow', all(u in mails[k] for k, u in (('verify', 'verify.html'), ('reset', 'forgot.html'), ('receipt', 'admin-orders.html'), ('notification', 'feed.html'))))
    # review #26, phones and accessibility
    g = demo('admin.html', 390)
    ck('chart: labels stay 12px on a phone', g.evaluate("(()=>{const s=document.querySelector('#gr svg');return Math.abs(s.viewBox.baseVal.width-s.getBoundingClientRect().width)<1})()"))
    ck('header: actions get their own row on a phone', g.evaluate("(()=>{const h=document.querySelector('.st-page-head');return h.lastElementChild.getBoundingClientRect().top>=h.firstElementChild.getBoundingClientRect().bottom})()"))
    ck('tabs: the row fades at the edge with more to scroll', g.evaluate("getComputedStyle(document.querySelector('.st-tabs > [role=tablist]')).animationName").startswith('st-fade-a'))
    g.keyboard.press('Control+k'); g.wait_for_timeout(200)
    ck('palette: no focus box drawn inside the input', g.evaluate("(()=>{const i=document.querySelector('.st-cmd-input');return document.activeElement===i&&getComputedStyle(i).boxShadow==='none'})()"))
    g = demo('gallery.html', 390)
    ck('gallery: two columns on a phone', g.evaluate("getComputedStyle(document.querySelector('.st-gallery')).gridTemplateColumns.split(' ').length") == 2)
    g = demo('feed.html', 390)
    g.evaluate("Strand.toast('success','Saved','x')"); g.wait_for_timeout(200)
    ck('toasts: sit above the bottom bar and the + button', g.evaluate("(()=>{const t=document.querySelector('.st-toasts').getBoundingClientRect().bottom,f=document.querySelector('.st-fab'),n=document.querySelector('.st-bottomnav');return t<=(f?f.getBoundingClientRect().top:1e9)&&t<=n.getBoundingClientRect().top})()"))
    g = demo('login.html', 1280, color_scheme='dark')
    ck('auth: brand panel stays dark in dark mode', g.evaluate("(()=>{const c=getComputedStyle(document.querySelector('.st-auth-side')).backgroundColor.match(/[0-9.]+/g).slice(0,3).map(Number);return c.every(v=>v<60)})()"))
    g = demo('login.html', 390)
    ck('auth: the form starts near the top on a phone', g.evaluate("document.querySelector('.st-auth-card').getBoundingClientRect().top") < 80)
    # video module (#19): playlist panel, reorderable list, save to playlist
    g = demo('watch.html', 1280)
    ck('playlist: shows the position', g.evaluate("document.querySelector('[data-st-pl-pos]').textContent") == '1 of 6')
    ck('playlist: previous is off on the first video', g.evaluate("document.querySelector('.st-playlist-tools [data-a=prev]').disabled"))
    g.click('.st-playlist-tools [data-a=next]'); g.wait_for_timeout(100)
    ck('playlist: next moves to video 2 (page takes over with preventDefault)', g.evaluate("[document.querySelector('[data-st-pl-pos]').textContent, document.querySelectorAll('.st-playlist li')[1].querySelector('a').getAttribute('aria-current')].join()") == '2 of 6,page')
    g.evaluate("document.getElementById('pl-basics').stPlaylist.select(5)")
    ck('playlist: next is off on the last video unless looping', g.evaluate("document.querySelector('.st-playlist-tools [data-a=next]').disabled"))
    g.click('.st-playlist-tools [data-a=loop]'); g.wait_for_timeout(100)
    ck('playlist: loop turns next back on and is remembered for the tab', g.evaluate("!document.querySelector('.st-playlist-tools [data-a=next]').disabled && JSON.parse(sessionStorage.getItem('st-pl:pl-basics')).loop === true"))
    g.click('[data-st-open="#save"]'); g.wait_for_timeout(200)
    g.fill('#save-n', 'Weekend'); g.click('.st-save-new button'); g.wait_for_timeout(200)
    ck('save: a new playlist is added ticked and confirmed', g.evaluate("(()=>{const l=[...document.querySelectorAll('.st-save-list label')].pop();return l.textContent==='Weekend'&&l.querySelector('input').checked&&/Weekend/.test(document.querySelector('.st-toasts').textContent)})()"))
    g = demo('playlist.html', 1280)
    order = "[...document.querySelectorAll('[data-st-sortable] > li')].map(l=>l.dataset.name.split(' ')[0]).join()"
    first = g.evaluate(order)
    g.focus('[data-st-sortable] > li:first-child .st-sort-grip'); g.keyboard.press('ArrowDown'); g.wait_for_timeout(50)
    after = g.evaluate(order).split(',')
    ck('sortable: arrow down moves the row and keeps focus on its grip', after[1] == first.split(',')[0] and g.evaluate("document.activeElement.closest('li') === document.querySelectorAll('[data-st-sortable] > li')[1]"))
    ck('sortable: the move is announced', 'position 2 of 6' in g.evaluate("document.querySelector('[data-st-sortable] + [aria-live]').textContent"))
    g.keyboard.press('End'); g.wait_for_timeout(50)
    ck('sortable: End moves the row to the end', g.evaluate(order).split(',')[-1] == first.split(',')[0])
    g.click('[data-st-sortable] > li:last-child [data-mv="-1"]'); g.wait_for_timeout(50)
    ck('sortable: the move up button works without dragging', g.evaluate(order).split(',')[-2] == first.split(',')[0])
    gr = g.locator('[data-st-sortable] > li:first-child .st-sort-grip').bounding_box(); tg = g.locator('[data-st-sortable] > li:nth-child(3)').bounding_box()
    name0 = g.evaluate(order).split(',')[0]
    g.mouse.move(gr['x'] + 10, gr['y'] + 10); g.mouse.down(); g.mouse.move(gr['x'] + 10, tg['y'] + tg['height'] - 4, steps=8); g.mouse.up(); g.wait_for_timeout(50)
    ck('sortable: dragging the grip reorders', g.evaluate(order).split(',')[2] == name0)
    # video module: queue and mini player (#19)
    g = demo('watch.html', 1280); g.wait_for_function("document.querySelector('#vid video').readyState >= 1")
    g.evaluate("(()=>{const v=document.querySelector('#vid video');v.currentTime=6;return new Promise(r=>v.addEventListener('seeked',r,{once:true}))})()")
    g.goto('http://localhost:8768/videos.html'); g.wait_for_timeout(400)
    ck('mini player: picks up the video left part-way, paused at the same second', g.evaluate("(()=>{const m=document.querySelector('.st-mini'),v=m&&m.querySelector('video');return !!m&&v.paused&&Math.abs(v.currentTime-6)<1.5&&m.querySelector('a').textContent==='Getting started with Orbit'})()"))
    g.goto('http://localhost:8768/watch.html'); g.wait_for_function("document.querySelector('#vid video').readyState >= 1"); g.wait_for_timeout(200)
    ck('watch page: resumes at the second the reader stopped', abs(g.evaluate("document.querySelector('#vid video').currentTime") - 6) < 1.5)
    ck('watch page: no mini player beside the main player', g.locator('.st-mini').count() == 0)
    g.goto('http://localhost:8768/videos.html'); g.wait_for_timeout(300)
    g.click('.st-vq:nth-child(3) [data-st-queue-add]', force=True); g.wait_for_timeout(150)
    ck('queue: a queued video shows as next', g.evaluate("document.querySelector('.st-mini small').textContent") == 'Next: Keyboard shortcuts in 4 minutes')
    g.click('.st-vq:nth-child(3) [data-st-queue-add]', force=True); g.wait_for_timeout(150)
    ck('queue: the same video is not queued twice', len(g.evaluate("JSON.parse(sessionStorage.getItem('st-queue'))")) == 1 and 'Already queued' in g.evaluate("document.querySelector('.st-toasts').textContent"))
    g.click('.st-mini [data-a=next]'); g.wait_for_timeout(200)
    ck('queue: next loads the queued video and empties the queue', g.evaluate("[document.querySelector('.st-mini a').textContent, document.querySelector('.st-mini [data-a=next]').disabled].join()") == 'Keyboard shortcuts in 4 minutes,true')
    g.evaluate("sessionStorage.setItem('st-mini',JSON.stringify({src:'demo.mp4',title:'x',href:'javascript:alert(1)'}))")
    g.focus('.st-mini [data-a=close]'); g.keyboard.press('Escape'); g.wait_for_timeout(100)
    ck('mini player: Escape closes it and forgets the video and the queue', g.locator('.st-mini').count() == 0 and g.evaluate("sessionStorage.getItem('st-mini') === null && sessionStorage.getItem('st-queue') === null"))
    g.evaluate("sessionStorage.setItem('st-mini',JSON.stringify({src:'demo.mp4',title:'x',href:'javascript:alert(1)'}))"); g.reload(); g.wait_for_timeout(300)
    ck('mini player: only http(s) or relative links', g.evaluate("!document.querySelector('.st-mini a').hasAttribute('href')"))
    g = demo('videos.html', 390, has_touch=True, is_mobile=True)
    g.click('.st-vq:nth-child(1) [data-st-queue-add]'); g.wait_for_timeout(300)
    ck('mini player: on a phone the bar and the toasts do not overlap', g.evaluate("(()=>{const m=document.querySelector('.st-mini').getBoundingClientRect(),t=document.querySelector('.st-toasts').getBoundingClientRect();return t.bottom<=m.top&&m.bottom<=innerHeight})()"))
    ck('video: left out of strand.all', 'st-playlist' not in open(os.path.join(ROOT, 'dist', 'strand.all.css')).read())
    b.close()
finally: srv.terminate(); srv2.terminate()
ok = sum(1 for _, c in res if c); print(f'{ok}/{len(res)} passed'); print('page errors:', errs[:8]); raise SystemExit(ok != len(res) or bool(errs))
