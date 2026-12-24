#!/usr/bin/env python3
"""Mobile check for Strand pages, on a touch screen at phone widths.
Usage: python mobile-check.py <folder-of-html> [--widths 320,390]
Fails (exit 1) when it finds:
  viewport  no <meta name="viewport" content="width=device-width, ..."> or one that stops zooming
  hscroll   the page scrolls sideways
  target    a control smaller than 24 x 24 px with another control within its 24 px circle (WCAG 2.5.8);
            links inside running text are exempt, as WCAG allows
  zoom      a text field with text under 16 px, which makes iOS zoom in on focus
  tiny      text under 11 px
  sticky    fixed or sticky bars that cover more than a third of the screen
  covered   content at the end of the page that stays under a fixed bottom bar (content clipped or out of reach is ignored)
Needs: pip install playwright && playwright install chromium"""
import asyncio, subprocess, sys, time, glob, os, argparse
from playwright.async_api import async_playwright
ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--widths', default='320,390'); ap.add_argument('--port', type=int, default=8793)
a = ap.parse_args()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
JS = r"""()=>{
 const out=[], skip='.st-sr,[hidden],[aria-hidden=true],[inert],[popover]:not(:popover-open),dialog:not([open])';
 const d=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className=='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
 const shown=e=>{if(e.closest(skip))return false;const dt=e.closest('details:not([open])');if(dt&&!e.closest('summary'))return false;
   for(let p=e;p&&p!==document.documentElement;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||s.opacity==='0')return false}
   const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
 const vp=document.querySelector('meta[name=viewport]'),vc=vp?vp.content.replace(/\s/g,''):'';
 if(!/width=device-width/.test(vc)||/user-scalable=(no|0)/.test(vc)||/maximum-scale=(0|1)(\.0*)?(,|$)/.test(vc))out.push(['viewport','meta',vc||'missing']);
 if(document.scrollingElement.scrollWidth>innerWidth+1)out.push(['hscroll','page',document.scrollingElement.scrollWidth+'px']);
 const T=[...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch],[role=menuitem],[role=option],[role=treeitem]')].filter(shown);
 const box=e=>{if(e.matches('input[type=checkbox],input[type=radio]')){const l=e.closest('label');if(l&&shown(l))return l.getBoundingClientRect()}return e.getBoundingClientRect()};
 const inline=e=>{if(!e.matches('a'))return false;if(getComputedStyle(e).display!=='inline')return false;const p=e.parentElement;return p&&p.textContent.trim().length>e.textContent.trim().length+8};
 const R=T.map(e=>({e,r:box(e)}));
 R.forEach(({e,r})=>{if(r.width>=24&&r.height>=24||inline(e))return;if(e.matches('input[type=range]')&&r.width>=24)return;
   const cx=r.left+r.width/2,cy=r.top+r.height/2;
   const near=R.some(o=>o.e!==e&&!o.e.contains(e)&&!e.contains(o.e)&&o.r!==r&&(()=>{const x=Math.max(o.r.left,Math.min(cx,o.r.right)),y=Math.max(o.r.top,Math.min(cy,o.r.bottom));return Math.hypot(x-cx,y-cy)<12})());
   if(near)out.push(['target',d(e),Math.round(r.width)+'x'+Math.round(r.height)])});
 document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=hidden]):not([type=submit]):not([type=button]),select,textarea,[contenteditable=true]').forEach(e=>{
   if(!shown(e))return;const f=parseFloat(getComputedStyle(e).fontSize);if(f<16)out.push(['zoom',d(e),f+'px'])});
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(!e||e.closest('svg')||!shown(e))continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f>0&&f<11)out.push(['tiny',d(e),f+'px'])}
 // SVG text: the computed size ignores viewBox scaling, so measure the drawn glyphs (drawn height / layout height)
 document.querySelectorAll('svg text').forEach(t=>{if(!t.textContent.trim()||!shown(t))return;const r=t.getBoundingClientRect(),m=t.getBBox?t.getBBox():null,sc=m&&m.height?r.height/m.height:1,f=parseFloat(getComputedStyle(t).fontSize)*sc;if(f>0&&f<11)out.push(['tiny',d(t)+' (svg)',f.toFixed(1)+'px'])});
 let top=0;document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e);if((s.position==='fixed'||s.position==='sticky')&&shown(e)&&!e.closest('dialog,[popover]')){const r=e.getBoundingClientRect();if(r.top<=1&&r.bottom>0&&r.height<innerHeight*.9)top=Math.max(top,r.bottom)}});
 const bars=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);if(s.position!=='fixed'||!shown(e)||e.closest('dialog,[popover],.st-consent,.st-toast,[role=status],[role=alert]'))return false;const r=e.getBoundingClientRect();return r.bottom>=innerHeight-1&&r.top>innerHeight/2&&r.width>innerWidth*.6});
 let bottom=0;bars.forEach(b=>bottom=Math.max(bottom,innerHeight-b.getBoundingClientRect().top));
 if(top+bottom>innerHeight/3)out.push(['sticky','bars',Math.round(top)+'+'+Math.round(bottom)+'px']);
 return {out,bottom};
}"""
END = r"""(bottom)=>{if(!bottom)return null;window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'});
 document.querySelectorAll('main, main *').forEach(e=>{if(e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTo({top:e.scrollHeight,behavior:'instant'})});
 const all=[...document.querySelectorAll('main *, footer *')].filter(e=>{const s=getComputedStyle(e);if(s.position==='fixed'||e.closest('[hidden],dialog,[popover]'))return false;const r=e.getBoundingClientRect();return r.height>0&&r.width>0&&r.bottom<=innerHeight+1&&e.textContent.trim()&&!e.children.length});
 if(!all.length)return null;const last=all.reduce((m,e)=>e.getBoundingClientRect().bottom>m.getBoundingClientRect().bottom?e:m);
 const r=last.getBoundingClientRect();return r.bottom>innerHeight-bottom+1?[last.tagName.toLowerCase()+'.'+(last.className||''),Math.round(r.bottom-(innerHeight-bottom))+'px under']:null}"""
async def main():
    found = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        for w in map(int, a.widths.split(',')):
            c = await b.new_context(viewport={'width': w, 'height': 640 if w <= 320 else 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
            await c.add_init_script("try{localStorage.setItem('st-consent',JSON.stringify({cats:{},at:'check'}))}catch(e){}")
            g = await c.new_page()
            for pg in pages:
                await g.goto(f'http://localhost:{a.port}/{pg}'); await g.wait_for_timeout(250)
                r = await g.evaluate(JS)
                for k, sel, v in r['out']: found.setdefault((k, sel), []).append((w, pg, v))
                e = await g.evaluate(END, r['bottom'])
                if e: found.setdefault(('covered', e[0]), []).append((w, pg, e[1]))
            await c.close()
        await b.close()
    srv.terminate()
    for (k, sel), xs in sorted(found.items()):
        ps = sorted({x[1] for x in xs}); print(f'{k:9} {sel[:60]:60} {xs[0][2]:>10}  [{len(ps)} pages, e.g. {", ".join(ps[:3])}]')
    print(f'mobile findings: {len(found)}'); sys.exit(1 if found else 0)
asyncio.run(main())
