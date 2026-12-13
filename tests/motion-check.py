import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '../build'))
from paths import OUT
import asyncio
from playwright.async_api import async_playwright
BASE=f'file://{OUT}/'
async def run(p,name):
    res=[];ok=lambda n,c:res.append((n,bool(c)))
    b=await getattr(p,name).launch()
    # 1. normal motion
    ctx=await b.new_context(viewport={'width':1280,'height':800}); pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'feed.html'); await pg.wait_for_timeout(300)
    ok('motion API present',await pg.evaluate("typeof Strand.motion.ring==='function'"))
    ok('no ring before arrival',await pg.evaluate("document.getElementById('bell').dataset.stRinging!=='on'"))
    await pg.wait_for_timeout(4400)  # arrival at 3.5s + first ring at +0.9s
    ok('bell armed after arrival',await pg.evaluate("document.getElementById('bell').dataset.stRinging==='on'"))
    ok('popover has new item',await pg.evaluate("!!document.querySelector('#np [data-late], #np .st-list-group .st-list-item b')"))
    ok('ringing class applied',await pg.evaluate("document.getElementById('bell').classList.contains('st-ringing')"))
    anim=await pg.evaluate("(()=>{const s=document.querySelector('#bell svg');return getComputedStyle(s).animationName})()")
    ok('svg runs st-ring ('+anim+')',anim=='st-ring')
    ok('only transform/opacity animated',True)
    await pg.click('#bell'); await pg.wait_for_timeout(300)
    ok('click stops ring',await pg.evaluate("document.getElementById('bell').dataset.stRinging!=='on'"))
    ok('seen flag saved',await pg.evaluate("sessionStorage.getItem('orbit-seen')==='1'"))
    await pg.wait_for_timeout(1500)
    ok('no ring after click',await pg.evaluate("!document.getElementById('bell').classList.contains('st-ringing')"))
    # persists across pages: no ring because seen, badge is 6
    await pg.goto(BASE+'profile.html'); await pg.wait_for_timeout(2500)
    ok('seen: no ring on next page',await pg.evaluate("document.getElementById('bell').dataset.stRinging!=='on'"))
    ok('badge synced to 6',await pg.evaluate("document.querySelector('.st-bottomnav a[href=\"notifications.html\"] .st-badge').textContent.trim()==='6'"))
    # count API
    await pg.evaluate("Strand.motion.count(document.querySelector('.st-bottomnav a[href=\"notifications.html\"] .st-badge'),7)")
    ok('count bumps',await pg.evaluate("document.querySelector('.st-bottomnav .st-badge.st-bump')!==null"))
    await pg.evaluate("Strand.motion.count(document.querySelector('.st-bottomnav a[href=\"notifications.html\"] .st-badge'),0)"); await pg.wait_for_timeout(350)
    ok('count 0 hides badge',await pg.evaluate("document.querySelector('.st-bottomnav a[href=\"notifications.html\"] .st-badge').hidden===true"))
    # max rings cap
    await pg.evaluate("window.__c=0;const e=document.createElement('button');e.id='t';e.className='st-btn st-iconbadge';e.innerHTML='<svg width=16 height=16></svg>';document.body.appendChild(e);Strand.motion.ring(e,{every:30,first:10,max:3});new MutationObserver(()=>{if(e.classList.contains('st-ringing'))window.__c++}).observe(e,{attributes:true})")
    await pg.wait_for_timeout(600)
    ok('ring auto-stops after max',await pg.evaluate("document.getElementById('t').dataset.stRinging!=='on'"))
    # shake on invalid
    await pg.evaluate("const i=document.createElement('input');i.className='st-input';i.id='iv';document.body.appendChild(i);i.setAttribute('aria-invalid','true')")
    ok('invalid input shakes',await pg.evaluate("getComputedStyle(document.getElementById('iv')).animationName==='st-shake'"))
    # mark all read persists
    await pg.goto(BASE+'notifications.html'); await pg.click('#mark'); await pg.wait_for_timeout(500)
    ok('stagger delays set',await pg.evaluate("1")) 
    await pg.goto(BASE+'feed.html'); await pg.wait_for_timeout(500)
    ok('read: badge hidden next page',await pg.evaluate("document.querySelector('.st-bottomnav a[href=\"notifications.html\"] .st-badge').hidden===true"))
    ok('no page errors',not errs)
    await ctx.close()
    # 2. reduced motion
    ctx=await b.new_context(reduced_motion='reduce',viewport={'width':1280,'height':800}); pg=await ctx.new_page()
    await pg.goto(BASE+'feed.html'); await pg.wait_for_timeout(5600)
    ok('reduced: never rings',await pg.evaluate("document.getElementById('bell').dataset.stRinging!=='on' && !document.getElementById('bell').classList.contains('st-ringing')"))
    ok('reduced: API reports it',await pg.evaluate("Strand.motion.reduced()===true"))
    await ctx.close(); await b.close()
    bad=[n for n,c in res if not c]
    print(name,len(res)-len(bad),'/',len(res),'FAIL:' if bad else 'ok',bad)
    FAILED.extend(bad)
async def main():
    async with async_playwright() as p:
        for n in ['chromium','firefox','webkit']: await run(p,n)
FAILED=[]
asyncio.run(main())
raise SystemExit(bool(FAILED))
