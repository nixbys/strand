import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '../build'))
from paths import DEMO_SRC
import subprocess,time,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3',f'{DEMO_SRC}/rangeserver.py','8765'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U='http://localhost:8765/'; res=[]; errs=[]
def ck(n,c): res.append((n,bool(c))); (None if c else print('FAIL',n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    def pg(path,w=1280):
        c=b.new_context(viewport={'width':w,'height':900}); c.add_init_script("try{localStorage.setItem('orbit-consent','yes')}catch(e){}")
        g=c.new_page(); g.on('pageerror',lambda e:errs.append((path,str(e)))); g.on('response',lambda r:errs.append((path,'404 '+r.url)) if r.status==404 else None); g.on('console',lambda m:errs.append((path,m.text)) if m.type=='error' and 'status of 404' not in m.text and False else None) if False else g.on('console',lambda m:errs.append((path,m.text)) if m.type=='error' and 'ERR_' not in m.text and 'fonts.g' not in m.text else None)
        g.goto(U+path); g.wait_for_timeout(300); return g
    # tasks
    g=pg('admin-tasks.html'); cnt=lambda col:int(g.inner_text(f'.st-kcol[data-col={col}] .st-kcol-count'))
    a=cnt('todo'); card=g.locator('.st-kcard').first; tgt=g.locator('.st-kcol[data-col=doing] .st-kcol-body'); cb=card.bounding_box(); tb=tgt.bounding_box()
    g.mouse.move(cb['x']+40,cb['y']+20); g.mouse.down(); g.mouse.move(cb['x']+60,cb['y']+30,steps=3); g.mouse.move(tb['x']+60,tb['y']+30,steps=8); g.mouse.up(); g.wait_for_timeout(200)
    ck('kanban drag moves card',cnt('todo')==a-1 and cnt('doing')==3)
    g.locator('.st-kcol[data-col=doing] .st-kcard').first.focus(); g.keyboard.press('Alt+ArrowRight'); g.wait_for_timeout(100); ck('kanban keyboard move',cnt('review')==2)
    g.locator('.st-kcol[data-col=done] .st-kadd').click(); g.fill('.st-kform textarea','Test card'); g.keyboard.press('Enter'); ck('kanban add card',cnt('done')==3)
    g.click('[data-st-view=list]'); ck('tasks list view',g.locator('#tlist tr').count()>=8)
    g.click('[data-st-view=board]'); g.locator('.st-kcard').first.click(); ck('task flyout opens',g.locator('#kf[open]').count()==1); g.keyboard.press('Escape')
    g.keyboard.press('n'); g.wait_for_timeout(150); ck('hotkey n adds card form',g.locator('.st-kform').count()==1)
    # calendar
    g=pg('admin-calendar.html'); t0=g.inner_text('.st-fcal-title'); g.click('[data-nav="1"]'); ck('calendar next month',g.inner_text('.st-fcal-title')!=t0)
    g.click('[data-view=week]'); ck('calendar week view',g.locator('.st-fcal-week').count()==1); g.click('[data-view=agenda]'); ck('calendar agenda',g.locator('.st-agenda').count()==1)
    g.click('[data-view=month]'); g.click('[data-nav="0"]'); g.locator('.st-fcal-cell[data-d]').nth(20).click(); ck('day click opens modal',g.locator('#evm[open]').count()==1)
    g.fill('#et','Planning'); g.click('#evm .st-btn--primary'); g.wait_for_timeout(200); ck('event added',g.locator('.st-ev:has-text("Planning")').count()>=1)
    # messages
    g=pg('admin-messages.html'); n0=g.locator('.st-m').count(); g.fill('.st-msgr-form input','Hello team'); g.press('.st-msgr-form input','Enter'); ck('message sent',g.locator('.st-m').count()==n0+1)
    g.click('[data-ch=support]'); ck('channel switch + unread cleared',g.locator('.st-msgr-head b').inner_text().strip()=='# support' and g.locator('[data-ch=support] .st-badge').count()==0)
    g.click('[data-ch=general]'); g.locator('[data-rx]').first.click(); ck('reaction toggles',g.locator('.st-m-rx button[aria-pressed=true]').count()>=1)
    g.click('[data-ch=dm1]'); g.fill('.st-msgr-form input','ping'); g.press('.st-msgr-form input','Enter'); g.wait_for_timeout(1500); ck('dm auto reply',g.locator('.st-m').count()>=3)
    # mobile messenger single pane
    g=pg('admin-messages.html',375); ck('messenger mobile list first',g.locator('.st-msgr[data-pane=list] .st-msgr-main').is_hidden()); g.click('[data-ch=general]'); ck('messenger mobile chat pane',g.locator('.st-msgr-list').is_hidden())
    # inbox
    g=pg('admin-inbox.html'); g.click('[data-m=m1]'); ck('mail opens message',g.locator('.st-mail-msg h2').inner_text()=='Q2 roadmap draft'); g.click('[data-act=archive]'); ck('mail archive removes from inbox',g.locator('[data-m=m1]').count()==0)
    g.click('[data-f=archive]'); ck('mail archive folder has it',g.locator('[data-m=m1]').count()==1); s0=g.locator('[data-star]').first.get_attribute('aria-pressed'); g.locator('[data-star]').first.click(); ck('mail star toggles',g.locator('[data-star]').first.get_attribute('aria-pressed')!=s0)
    g.click('[data-st-open="#cm"]'); g.fill('#ct','a@b.co'); g.fill('#cs','Hi'); g.fill('#cb','Body'); g.click('#cm .st-btn--primary'); g.wait_for_timeout(200); g.click('[data-f=sent]'); ck('mail compose sends',g.locator('.st-mail-item:has-text("Hi")').count()==1)
    # board
    g=pg('admin-board.html'); v=g.locator('.st-vote output').first; n=int(v.inner_text()); g.locator('.st-vote [data-v=up]').first.click(); ck('vote up',int(v.inner_text())==n+1); g.locator('.st-vote [data-v=down]').first.click(); ck('vote flip',int(v.inner_text())==n-1)
    g.click('#chips button:has-text("Ideas")'); ck('board filter',g.locator('#tl .st-topic:visible').count()==1)
    g.click('#chips button:has-text("All")'); g.click('[data-st-open="#tm"]'); g.fill('#tt','New thread'); g.click('#tm .st-btn--primary'); g.wait_for_timeout(200); ck('new topic added',g.locator('#tl .st-topic:has-text("New thread")').count()==1)
    # support, crm, files, docs, roles, integrations, audit, projects, orders
    g=pg('admin-support.html'); g.fill('[data-st-filter]','checkout'); g.wait_for_timeout(300); ck('support filter',g.locator('tbody tr:visible').count()==1)
    g=pg('admin-crm.html'); c=g.locator('#dk .st-kcard').first.bounding_box(); t=g.locator('#dk .st-kcol[data-col=won] .st-kcol-body').bounding_box(); g.mouse.move(c['x']+30,c['y']+20); g.mouse.down(); g.mouse.move(c['x']+50,c['y']+30,steps=3); g.mouse.move(t['x']+60,t['y']+20,steps=8); g.mouse.up(); g.wait_for_timeout(200); ck('crm deal won toast',g.locator('.st-toast:has-text("Deal won")').count()>=1)
    g.click('#c3'); ck('crm forecast tab renders funnel',g.locator('.st-funnel').count()==1)
    g=pg('admin-files.html'); g.locator('.st-file').first.click(); ck('file select shows details','Brand' in g.inner_text('#det')); g.click('[data-st-view=list]'); ck('files list view',g.get_attribute('#fg','data-view')=='list')
    g=pg('admin-docs.html'); g.click('.st-editor-body'); g.keyboard.press('End'); g.keyboard.type(' extra words here'); ck('editor word count updates',int(g.inner_text('[data-st-words]').split()[0])>14)
    g=pg('admin-roles.html'); ck('roles matrix renders',g.locator('.st-matrix tbody input').count()>=20)
    g=pg('admin-integrations.html'); g.locator('#ig input[type=checkbox]').nth(2).click(); ck('integration toggle toast',g.locator('.st-toast:has-text("Stripe")').count()>=1); g.click('.st-checklist input:not(:checked)'); ck('checklist progress updates','3 of' in g.inner_text('[data-st-progress-label]'))
    g=pg('admin-audit.html'); g.click('#ac button:has-text("Security")'); ck('audit filter',g.locator('#al li:visible').count()==2)
    g=pg('admin-projects.html'); ck('gantt renders',g.locator('.st-bar').count()==6)
    # hotkeys
    g=pg('index.html'); g.keyboard.press('?'); ck('? opens shortcut sheet',g.locator('#st-hk-dialog[open]').count()==1); g.keyboard.press('Escape')
    g.keyboard.press('Control+k'); ck('ctrl+k opens palette',g.locator('#orbit-cmd[open]').count()==1); g.keyboard.type('video'); g.keyboard.press('Enter'); g.wait_for_url('**/videos.html',timeout=3000); ck('palette navigates',True)
    g=pg('index.html'); g.keyboard.press('g'); g.keyboard.press('s'); g.wait_for_url('**/shop.html',timeout=3000); ck('g s sequence navigates',True)
    g=pg('contact.html'); g.click('input[type=text],input[type=email]'); g.keyboard.type('gs'); ck('typing in field does not trigger shortcuts','contact' in g.url)
    g=pg('index.html'); t0=g.get_attribute('html','data-theme'); g.keyboard.press('Shift+D'); ck('shift+d toggles theme',g.get_attribute('html','data-theme')!=t0)
    # player
    g=pg('watch.html'); g.wait_for_timeout(500); g.focus('.st-player'); g.keyboard.press('k'); g.wait_for_timeout(500); ck('player k plays',g.evaluate("!document.querySelector('video').paused")); g.keyboard.press('k'); ck('player k pauses',g.evaluate("document.querySelector('video').paused"))
    g.keyboard.press('l'); ck('player l skips 10s',g.evaluate("document.querySelector('video').currentTime")>=9.5); g.keyboard.press('m'); ck('player m mutes',g.evaluate("document.querySelector('video').muted"))
    g.keyboard.press('c'); ck('player captions toggle',g.get_attribute('[data-a=cc]','aria-pressed')=='true'); g.keyboard.press('t'); ck('player theater mode',g.get_attribute('.st-watch','data-theater')=='true')
    g.click('[data-a=settings]'); g.click('[data-sub=speed]'); g.click('[data-speed="1.5"]'); ck('player speed 1.5',g.evaluate("document.querySelector('video').playbackRate")==1.5)
    sb=g.locator('.st-pl-seek').bounding_box(); g.mouse.click(sb['x']+sb['width']*0.8,sb['y']+sb['height']/2); ck('player seek by click',g.evaluate("document.querySelector('video').currentTime")>15)
    ck('player chapters rendered',g.locator('.st-pl-seg').count()==3)
    # auth
    g=pg('login.html'); g.fill('#e','a@b.co'); g.fill('#pw','secret123'); ck('reveal button has no scroll animation',g.evaluate("getComputedStyle(document.querySelector('[data-st-password]')).opacity")=='1'); g.click('[data-st-password]'); ck('password reveal',g.get_attribute('#pw','type')=='text');
    ck('old data-st-reveal form still toggles',g.evaluate("(()=>{const b=document.querySelector('[data-st-password]');b.removeAttribute('data-st-password');b.setAttribute('data-st-reveal','#pw');b.click();return document.querySelector('#pw').type})()")=='password'); g.evaluate("document.querySelector('[data-st-reveal]').click()"); g.click('.st-btn--primary'); g.wait_for_url('**/verify.html',timeout=3000); ck('login goes to verify',True)
    su=pg('signup.html'); su.click('#sf .st-btn--primary'); ck('password error sits right under its field',su.evaluate("document.getElementById('pw-err').previousElementSibling.classList.contains('st-input-wrap')"))
    g.locator('.st-otp input').first.click(); g.keyboard.type('123456'); g.wait_for_url('**/feed.html',timeout=4000); ck('otp completes and continues',True)
    g=pg('signup.html'); g.fill('#pw','abc'); w=g.get_attribute('#sm','data-s'); g.fill('#pw','Abcdef12!xyz'); ck('password strength meter',w=='1' and g.get_attribute('#sm','data-s')=='4')
    g=pg('verify.html'); g.evaluate("navigator.clipboard&&0"); g.locator('.st-otp input').first.click(); g.evaluate("(()=>{const i=document.querySelector('.st-otp input');const d=new DataTransfer();d.setData('text','987654');i.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))})()"); ck('otp paste distributes',g.locator('.st-otp input').nth(5).input_value()=='4')
    # input methods: Enter that picks a character (Japanese, Chinese, Korean keyboards) must not add a tag
    g=pg('admin-settings.html'); g.click('#s3'); n0=g.locator('.st-tags .st-tag').count(); i=g.locator('.st-tags input').first; i.fill('日本')
    i.evaluate("e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,keyCode:229,bubbles:true}))"); ck('IME Enter does not add a tag',g.locator('.st-tags .st-tag').count()==n0)
    i.press('Enter'); ck('Enter adds a tag after composing',g.locator('.st-tags .st-tag').count()==n0+1)
    # content pages
    g=pg('search.html?q=task'); ck('search filters results','Tasks board' in g.inner_text('#rl'))
    g=pg('sitemap.html'); g.fill('#sf','video'); ck('sitemap filter',g.locator('#sg li:visible').count()==1)
    g=pg('docs.html'); g.fill('#hs','password'); ck('help search filters',g.locator('#ha li:visible').count()==1)
    g=pg('careers.html'); g.click('#cf button:has-text("Design")'); ck('careers filter',g.locator('#jl .st-list-item:visible').count()==1); g.click('#jl .st-list-item:visible button'); g.fill('#an','Ann'); g.fill('#ae','a@b.co'); g.click('#ap .st-btn--primary'); g.wait_for_timeout(200); ck('apply form submits',g.locator('.st-toast:has-text("Application sent")').count()>=1)
    g=pg('events.html'); g.locator('[data-rsvp]').first.click(); ck('rsvp toggles',g.locator('[data-rsvp][aria-pressed=true]').count()==1)
    g=pg('gallery.html'); g.locator('.st-gallery button').first.click(); ck('lightbox opens',g.locator('#st-lb[open]').count()==1); g.keyboard.press('ArrowRight'); ck('lightbox next','2 / 12' in g.inner_text('#st-lb')); g.keyboard.press('Escape'); ck('lightbox closes',g.locator('#st-lb[open]').count()==0)
    g=pg('changelog.html'); g.click('#cf button:has-text("Fix")'); ck('changelog filter',g.locator('.tl-v:visible').count()==1)
    g=pg('status.html'); ck('status bars',g.locator('.status-bar i').count()==240)
    g=pg('videos.html'); ck('video grid',g.locator('.st-vcard').count()==6)
    c=b.new_context(viewport={'width':1280,'height':800}); g=c.new_page(); g.goto(U+'index.html'); ck('consent banner shows',g.locator('#consent').is_visible()); g.click('[data-consent=yes]'); ck('consent dismisses',g.locator('#consent').is_hidden())
    g=pg('index.html')
    cv="(e,n)=>getComputedStyle(e).getPropertyValue(n).trim()"
    pv=lambda sel,n: g.locator(sel).evaluate(cv,n)
    ck('showcase: four personality cards',g.locator('[data-st-theme-scope]').count()==4)
    ck('showcase: cards differ in corners and density',pv('[data-st-theme-scope=gazette]','--radius-md')=='0px' and pv('[data-st-theme-scope=studio]','--radius-md')=='16px' and pv('[data-st-theme-scope=ledger]','--control-h')=='32px')
    ck('showcase: page itself keeps its theme',g.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--control-h').trim()")=='36px')
    g.click('[data-st-apply-theme=civic]'); ck('showcase: apply sets the whole site',g.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--control-h').trim()")=='40px' and g.get_attribute('[data-st-apply-theme=civic]','aria-pressed')=='true')
    g.click('[data-st-apply-theme=""]'); ck('showcase: back to Orbit resets',g.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--control-h').trim()")=='36px')
    mode=g.evaluate("document.documentElement.getAttribute('data-theme')"); before=pv('[data-st-theme-scope=ledger]','--canvas')
    g.evaluate("(m)=>document.documentElement.setAttribute('data-theme',m==='dark'?'light':'dark')",mode); g.wait_for_timeout(100); ck('showcase: scoped cards follow light and dark',pv('[data-st-theme-scope=ledger]','--canvas')!=before)
    g.click('.st-foot [data-orbit-dir]'); ck('rtl preview turns on',g.evaluate('document.documentElement.dir')=='rtl')
    g.goto(U+'principles.html'); ck('rtl preview persists across pages',g.evaluate('document.documentElement.dir')=='rtl'); ck('principles: eight principles',g.locator('main .st-card').count()==8)
    g.click('main [data-orbit-dir]'); ck('rtl preview turns off from principles',g.evaluate('document.documentElement.dir')=='ltr')
    b.close()
finally: srv.terminate()
ok=sum(1 for _,c in res if c); print(f'{ok}/{len(res)} passed'); print('console/page errors:',errs[:8]); raise SystemExit(ok != len(res) or bool(errs))
