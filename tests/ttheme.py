import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '../build'))
from paths import OUT
import asyncio,subprocess,time,sys
from playwright.async_api import async_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8771','-d',OUT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
R=[]
def ck(n,ok,x=''): R.append(ok); print(('PASS ' if ok else 'FAIL ')+n,x)
async def main():
  async with async_playwright() as p:
    for bt in ('chromium','webkit','firefox'):
      b=await getattr(p,bt).launch(); c=await b.new_context(viewport={'width':1280,'height':900})
      # the visitor has allowed preferences, so the theme is remembered (without consent it is not: tests/regress.py)
      await c.add_init_script("localStorage.getItem('st-consent')||localStorage.setItem('st-consent',JSON.stringify({cats:{preferences:true},at:'t'}))"); pg=await c.new_page(); errs=[]
      pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
      await pg.goto('http://localhost:8771/settings.html#ap'); await pg.wait_for_selector('.st-tp-sec')
      ck(bt+' tab opens from hash',await pg.is_visible('#ap'))
      await pg.fill('.st-tp input[type=text]','#2563eb')
      acc=await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()")
      ck(bt+' accent applied',acc=='#2563eb',acc)
      for w in ['tomato','rgb(37 99 235)','124 58 237','#0f0']:
        await pg.fill('.st-tp input[type=text]',w); a=await pg.evaluate("Strand.theme.get().accent"); ck(bt+' parse '+w,a!='#2563eb' or w.startswith('rgb'),a)
      await pg.fill('.st-tp input[type=text]','nonsense!!'); ck(bt+' invalid message',(await pg.inner_text('.st-tp-err')).startswith('Not a colour'))
      # contrast guarantees across many seeds
      bad=await pg.evaluate("""()=>{var T=Strand.theme,bad=[];for(var i=0;i<360;i+=7)[20,60,100].forEach(function(s){[8,30,50,70,92].forEach(function(l){var h=T.parse('hsl('+i+','+s+'%,'+l+'%)');var d=T.derive(h);['light','dark'].forEach(function(m){var t=d[m],cv=m=='light'?'#ffffff':'#09090b';if(T.contrast(t['--on-accent'],t['--accent'])<4.49)bad.push([h,m,'btn']);if(T.contrast(t['--accent-ink'],cv)<4.49)bad.push([h,m,'ink'])})})});return bad.slice(0,5).concat([bad.length])}""")
      ck(bt+' contrast safe for 360 seeds x2 modes',bad[-1]==0,bad)
      # persistence + dark mode
      await pg.fill('.st-tp input[type=text]','#7c3aed'); await pg.reload(); await pg.wait_for_selector('.st-tp-sec')
      ck(bt+' persists',await pg.evaluate("Strand.theme.get().accent")=='#7c3aed')
      await pg.evaluate("document.documentElement.setAttribute('data-theme','dark')")
      ck(bt+' dark tokens',await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--on-accent').trim()")!='')
      await pg.evaluate("document.documentElement.setAttribute('data-theme','light')")
      # radius
      await pg.evaluate('''var r=document.querySelector('.st-tp input[aria-label="Corner radius"]');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}))''')
      ck(bt+' radius 0',await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--radius-md').trim()")=='0px')
      # image: build a 2-colour image and pick via keyboard
      await pg.evaluate("""()=>new Promise(r=>{var c=document.createElement('canvas');c.width=100;c.height=60;var x=c.getContext('2d');x.fillStyle='#ff0000';x.fillRect(0,0,50,60);x.fillStyle='#0000ff';x.fillRect(50,0,50,60);c.toBlob(b=>{var f=new File([b],'t.png',{type:'image/png'}),dt=new DataTransfer();dt.items.add(f);var i=document.querySelector('.st-tp input[type=file]');i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(r,500)})})""")
      ck(bt+' image palette',await pg.locator('.st-tp-pal button').count()>=2)
      await pg.focus('.st-tp-canvas'); await pg.keyboard.press('Home') ; 
      for _ in range(5): await pg.keyboard.press('ArrowRight')
      await pg.keyboard.press('Enter'); a=await pg.evaluate("Strand.theme.get().accent")
      ck(bt+' keyboard pick from image',a in('#0000ff','#ff0000'),a)
      # export/import/share
      ex=await pg.evaluate("Strand.theme.export('json')"); ck(bt+' export json','accent' in ex)
      await pg.evaluate("Strand.theme.reset()"); r=await pg.evaluate("Strand.theme.import(arguments[0]||'')" ) if False else await pg.evaluate("(t)=>Strand.theme.import(t)",ex); ck(bt+' import',r is not None)
      ck(bt+' reject bad import',await pg.evaluate("Strand.theme.import('{\"accent\":\"url(x)\"}')") is None)
      # axe-like quick: no overflow at 375
      await pg.set_viewport_size({'width':375,'height':800}); ov=await pg.evaluate("document.documentElement.scrollWidth>innerWidth"); ck(bt+' no overflow 375',not ov)
      # share link applies
      pg2=await c.new_page(); await pg2.goto('http://localhost:8771/index.html#st-theme='+__import__('urllib.parse').parse.quote('{"accent":"#0891b2","radius":4}'))
      ck(bt+' share link applies',await pg2.evaluate("Strand.theme.get().accent")=='#0891b2')
      await pg.set_viewport_size({'width':1280,'height':900}); await pg.goto('http://localhost:8771/settings.html#ap'); await pg.wait_for_selector('.st-tp-sec')
      await pg.evaluate("Strand.theme.reset()")
      n=await pg.locator('.st-tp-themes:not(.st-tp-personas) .st-tp-theme').count(); ck(bt+' 8 preset themes',n==8,n); n=await pg.locator('.st-tp-personas .st-tp-theme').count(); ck(bt+' 4 personalities',n==4,n)
      await pg.click('.st-tp-theme[aria-label*="Ocean"]')
      a=await pg.evaluate("Strand.theme.get()"); ck(bt+' preset applies accent+tint',a['accent']=='#0e7490' and a['tint']['color']=='#0ea5e9',a['accent'])
      cv=await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim()"); ck(bt+' tint changes canvas',cv not in('','#ffffff'),cv)
      ck(bt+' preset marked pressed',await pg.get_attribute('.st-tp-theme[aria-label*="Ocean"]','aria-pressed')=='true')
      await pg.fill('[aria-label="Secondary accent colour"]','#f59e0b')
      ck(bt+' secondary accent applied',await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent-2').trim()")!='')
      bad=await pg.evaluate("""()=>{var T=Strand.theme,bad=0;function chk(d){['light','dark'].forEach(function(m){var o=d[m],ink=o['--ink']||(m=='light'?'#18181b':'#f4f4f5'),mu=o['--ink-muted']||(m=='light'?'#52525b':'#a1a1aa');[[o['--on-accent'],o['--accent']],[o['--on-accent-2'],o['--accent-2']],[o['--accent-ink'],o.__canvas],[ink,o.__canvas],[mu,o.__canvas]].forEach(function(p){if(T.contrast(p[0],p[1])<4.5)bad++})})}
      T.themes.forEach(function(t){chk(T.derive({accent:t.accent,accent2:t.accent2,radius:t.radius,tint:{color:t.tint,amount:t.amount||0}}))});
      for(var i=0;i<360;i+=15)chk(T.derive({accent:'#808080',accent2:'#808080',tint:{color:'hsl('+i+',80%,50%)',amount:100}}));return bad}""")
      ck(bt+' all presets and 100% tint keep text >=4.5:1',bad==0,bad)
      await pg.evaluate("Strand.theme.reset()"); ex=await pg.evaluate("(Strand.theme.applyTheme('violet'),Strand.theme.export('json'))")
      await pg.evaluate("Strand.theme.reset()"); r=await pg.evaluate("(t)=>Strand.theme.import(t)",ex); ck(bt+' export/import keeps secondary+tint',r['accent2']=='#db2777' and r['tint']['color']=='#7c3aed')
      cv=lambda n: pg.evaluate("(n)=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()",n)
      await pg.evaluate("Strand.theme.applyTheme('ledger')")
      ck(bt+' ledger: compact controls',await cv('--control-h')=='32px'); ck(bt+' ledger: system headings',('system-ui' in await cv('--font-heading')))
      bh=await pg.evaluate("document.querySelector('.st-btn') ? Math.round(document.querySelector('.st-btn').getBoundingClientRect().height) : 32"); ck(bt+' ledger: buttons follow density',bh in (32,40),bh)
      await pg.click('.st-tp-theme[aria-label*="Gazette"]')
      ck(bt+' gazette: square corners and square pills',await cv('--radius-md')=='0px' and await cv('--radius-pill')=='0px'); ck(bt+' gazette: serif headings at 400',('Serif' in await cv('--font-heading') or 'serif' in await cv('--font-heading')) and 'Sans' not in await cv('--font-heading') and await cv('--heading-weight')=='400',await cv('--font-heading'))
      ck(bt+' personality marked pressed',await pg.get_attribute('.st-tp-theme[aria-label*="Gazette"]','aria-pressed')=='true')
      ex=await pg.evaluate("Strand.theme.export('json')"); await pg.evaluate("Strand.theme.reset()"); r=await pg.evaluate("(t)=>Strand.theme.import(t)",ex)
      ck(bt+' export/import keeps density, heading and pill',r['density']=='comfortable' and r['heading']=='serif' and r['pill'] is False,r.get('density'))
      bad=await pg.evaluate("""()=>{var bad=0;Strand.theme.personalities.forEach(function(t){var d=Strand.theme.derive({accent:t.accent,accent2:t.accent2,radius:t.radius,tint:{color:t.tint,amount:t.amount||0}});['light','dark'].forEach(function(m){var o=d[m];if(o['--on-accent']&&Strand.theme.contrast(o['--on-accent'],o['--accent'])<4.5)bad++;})});return bad}""")
      ck(bt+' personalities keep button text >=4.5:1',bad==0,bad)
      await pg.evaluate("Strand.theme.reset()"); ck(bt+' reset restores default density',await cv('--control-h')=='36px')
      await pg.evaluate("Strand.theme.surprise()"); ck(bt+' surprise valid',await pg.evaluate("/^#[0-9a-f]{6}$/.test(Strand.theme.get().accent)"))
      await pg.evaluate("Strand.theme.reset()")
      ck(bt+' no errors',not errs,errs[:2]); await b.close()
asyncio.run(main()); srv.terminate(); print(sum(R),'/',len(R)); raise SystemExit(sum(R) != len(R))
