#!/usr/bin/env python3
"""Layout consistency check for Strand pages.
Usage: python layout-check.py <folder-of-html> [--widths 320,390,768,820,1000,1280] [--text-spacing] [--dir rtl]
With --text-spacing, line height 1.5, paragraph spacing 2em, letter spacing .12em and word spacing
.16em are forced first (WCAG 1.4.12): nothing may clip or overlap when users enlarge spacing.
With --dir rtl, pages are checked right to left (as for Arabic or Hebrew).
Fails (exit 1) when it finds:
  spill    a block whose content sticks out of its box (horizontal)
  clipped  text cut off by overflow:hidden without an ellipsis
  overlap  two pieces of visible text drawn on top of each other
  edge     a badge/dot that covers its own icon (badge box overlaps the svg it belongs to)
  icon     a visible icon squeezed below 10 px (e.g. padding on a fixed-width icon button)
Ignored on purpose: position:fixed overlays (cookie banners, toasts), closed <details>, aria-hidden, .st-sr and other visually hidden text, popovers/dialogs that are closed.
Needs: pip install playwright && playwright install chromium"""
import asyncio, subprocess, sys, time, glob, os, argparse
from playwright.async_api import async_playwright
ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--widths', default='320,390,768,820,1000,1280'); ap.add_argument('--port', type=int, default=8791)
ap.add_argument('--text-spacing', action='store_true', help='apply WCAG 1.4.12 text spacing before checking')
ap.add_argument('--dir', choices=('ltr', 'rtl'), default='ltr')
a = ap.parse_args()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', a.folder], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
pages = sorted(os.path.basename(f) for f in glob.glob(os.path.join(a.folder, '*.html')))
JS = r"""()=>{
 const out=[], skip='.st-sr,[hidden],script,style,[aria-hidden=true],.st-skip,[popover]:not(:popover-open),dialog:not([open])';
 const d=e=>e.tagName.toLowerCase()+(typeof e.className=='string'&&e.className?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
 const fixed=e=>{for(;e&&e!==document.body;e=e.parentElement){if(getComputedStyle(e).position==='fixed')return true}return false};
 const vh=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.position==='absolute'&&(s.clip!=='auto'||s.clipPath!=='none')&&r.width<=1&&r.height<=1}; // visually hidden text for screen readers
 const closed=e=>{const dt=e.closest('details:not([open])');return dt&&!e.closest('summary')};
 document.querySelectorAll('body *').forEach(e=>{
  if(e.closest(skip)||e instanceof SVGElement||closed(e)||vh(e))return;
  const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden')return;
  if(cs.overflowX==='visible'&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+10&&cs.display!=='inline'&&!['A','SPAN','B','SMALL','LABEL','BUTTON','SUMMARY','DETAILS'].includes(e.tagName)&&!e.matches('.st-today,.st-faq'))out.push(['spill',d(e),e.scrollWidth-e.clientWidth]);
  if(cs.overflowX==='hidden'&&cs.textOverflow!=='ellipsis'&&!e.children.length&&e.textContent.trim()&&e.scrollWidth>e.clientWidth+2)out.push(['clipped',d(e),e.textContent.trim().slice(0,24)]);
  if(e.matches('.st-badge,.st-bell-dot')&&cs.position==='absolute'){const host=e.parentElement,ic=host&&host.querySelector(':scope > svg');if(ic){const r=e.getBoundingClientRect(),s=ic.getBoundingClientRect(),x=Math.min(r.right,s.right)-Math.max(r.left,s.left),y=Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top);if(x>3&&y>3)out.push(['edge',d(e)+' covers icon',Math.round(x)+'x'+Math.round(y)])}}
 });
 document.querySelectorAll('svg.st-ico').forEach(s=>{const p=s.parentElement;if(!p||p.closest(skip)||closed(p))return;const pc=getComputedStyle(p);if(pc.display==='none'||pc.visibility==='hidden'||!p.getBoundingClientRect().width)return;const r=s.getBoundingClientRect();if(r.width<10||r.height<10)out.push(['icon',d(p),Math.round(r.width)+'x'+Math.round(r.height)])});
 const outside=(e,r)=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.overflowX!=='visible'||s.overflowY!=='visible'){const c=p.getBoundingClientRect();if(r.right<=c.left+1||r.left>=c.right-1||r.bottom<=c.top+1||r.top>=c.bottom-1)return true}}return false};
 const L=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.textContent.trim();if(!t)continue;const e=n.parentElement;if(e.closest(skip)||closed(e)||fixed(e)||vh(e))continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||cs.opacity==='0')continue;
  const g=document.createRange();g.selectNodeContents(n);const r=[...g.getClientRects()].filter(r=>r.width>2&&r.height>2)[0];if(r&&!outside(e,r))L.push({e,r,t:t.slice(0,24)})}
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length&&j<i+60;j++){const p=L[i],q=L[j];if(p.e.contains(q.e)||q.e.contains(p.e)||p.e===q.e)continue;
  const x=Math.min(p.r.right,q.r.right)-Math.max(p.r.left,q.r.left),y=Math.min(p.r.bottom,q.r.bottom)-Math.max(p.r.top,q.r.top);
  if(x>3&&y>4&&x*y>.25*Math.min(p.r.width*p.r.height,q.r.width*q.r.height))out.push(['overlap',p.t,q.t])}
 return out.slice(0,12)}"""
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for vw in map(int, a.widths.split(',')):
            c = await b.new_context(viewport={'width': vw, 'height': 900}); pg = await c.new_page()
            for page in pages:
                await pg.goto(f'http://localhost:{a.port}/{page}')
                if a.dir == 'rtl': await pg.evaluate("document.documentElement.dir = 'rtl'")
                await pg.wait_for_timeout(400)
                if a.text_spacing:
                    await pg.add_style_tag(content='*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}')
                    await pg.wait_for_timeout(150)
                for o in await pg.evaluate(JS): print(f'{vw:>5} {page}: {o}'); bad += 1
            await c.close()
        await b.close()
    print('layout issues:', bad); return bad
r = asyncio.run(main()); srv.terminate(); sys.exit(1 if r else 0)
