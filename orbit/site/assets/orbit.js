
document.addEventListener('click',function(e){var a=e.target.closest('a[href="#"]');if(a)e.preventDefault()});
document.addEventListener('click',function(e){var b=e.target.closest('[data-demo]');if(!b)return;var a=b.getAttribute('data-demo');if(a==='shortcuts'&&window.Strand&&Strand.hotkeys)Strand.hotkeys.sheet();else if(a==='print')window.print();else if(a==='pick-file'){var i=document.querySelector('#dz input');if(i)i.click()}});
document.addEventListener('st:command',function(e){var a=e.detail.action||'';if(a.indexOf('go:')===0)location.href=a.slice(3)});
(function(){function go(){if(!window.Strand||!Strand.hotkeys)return setTimeout(go,30);(window.ORBIT_GO||[]).forEach(function(p){Strand.hotkeys.register({keys:p[2],desc:'Go to '+p[1],group:'Go to',run:function(){location.href=p[0]}})})}go()})();
/* Bell: a new notification arrives once per session on the feed; the bell rings every 7s until it is opened. */
(function(){var S=window.Strand;if(!S||!S.motion)return;var bells=[].slice.call(document.querySelectorAll('[data-st-ring-group="bell"]'));if(!bells.length)return;
function g(k){try{return sessionStorage.getItem(k)}catch(e){return null}}function s(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}
function start(){bells.forEach(function(b){S.motion.ring(b,{every:7000,first:900})})}
function arrive(){s('orbit-arrived','1');s('orbit-seen','');
var nb=document.querySelector('.st-bottomnav a[href="notifications.html"] .st-badge');if(nb)S.motion.count(nb,(parseInt(nb.textContent,10)||0)+1);s('orbit-arrived','1');
var gr=document.querySelector('#np .st-list-group');if(gr&&gr.firstElementChild){var n=gr.firstElementChild.cloneNode(true);var av=n.querySelector('.st-avatar');if(av){av.textContent='NH';av.style.background='var(--hue-6)'}n.querySelector('.st-avatar + div > span').innerHTML='<b>Noor Haddad</b> replied to your comment';n.querySelector('small').textContent='Just now';gr.insertBefore(n,gr.firstChild);S.motion.play(n,'hilite')}
start()}
function sync(){var read=g('orbit-read'),ar=g('orbit-arrived');document.querySelectorAll('a[href="notifications.html"] .st-badge').forEach(function(b){if(read)b.hidden=true;else if(ar){b.textContent=String((parseInt(b.textContent,10)||0)+1)}});var d=document.querySelector('#bell .st-dot');if(d&&read)d.hidden=true;if(ar&&!read){var gr=document.querySelector('#np .st-list-group');if(gr&&gr.firstElementChild&&!gr.querySelector('[data-late]')){var n=gr.firstElementChild.cloneNode(true);n.setAttribute('data-late','1');var av=n.querySelector('.st-avatar');if(av){av.textContent='NH';av.style.background='var(--hue-6)'}n.querySelector('.st-avatar + div > span').innerHTML='<b>Noor Haddad</b> replied to your comment';n.querySelector('small').textContent='Earlier';gr.insertBefore(n,gr.firstChild)}}}
document.addEventListener('st:ring-stop',function(){s('orbit-seen','1')});
if(/notifications\.html$/.test(location.pathname)){s('orbit-seen','1');return}
if(g('orbit-arrived'))sync();if(!g('orbit-arrived')){if(/feed\.html$/.test(location.pathname))setTimeout(arrive,3500)}else if(!g('orbit-seen'))start()})();

/* Placeholder links in the demo explain themselves instead of jumping to the top. */
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href="#"]');if(a&&!a.hasAttribute('data-st-open')&&!a.hasAttribute('data-st-tab')){ev.preventDefault();if(window.Strand&&Strand.toast)Strand.toast({tone:'info',title:'Demo link',body:'This link has no page behind it in the demo.'})}});

/* Right-to-left preview: flips the whole demo for this tab, so you can see Strand mirror. */
(function(){var R=document.documentElement;function sync(){var on=R.dir==='rtl';[].forEach.call(document.querySelectorAll('[data-orbit-dir]'),function(b){if(b.hasAttribute('aria-pressed'))b.setAttribute('aria-pressed',String(on))})}document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-orbit-dir]');if(!b)return;e.preventDefault();R.dir=R.dir==='rtl'?'ltr':'rtl';try{sessionStorage.setItem('orbit-dir',R.dir)}catch(x){}sync();if(window.Strand&&Strand.toast)Strand.toast({tone:'info',title:R.dir==='rtl'?'Right-to-left preview on':'Right-to-left preview off'})});sync()})();
(function(){var l=new URLSearchParams(location.search).get('lang');if(!l||l==='en')return;var m=document.getElementById('main');if(!m)return;var a=document.createElement('div');a.className='st-site-alert';a.setAttribute('role','status');a.innerHTML='<div class="st-container"><p><b>Only in English.</b>Orbit is a demo, so this page has no translation.</p></div>';m.prepend(a)})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-orbit-focus]');if(!b)return;var t=document.querySelector(b.getAttribute('data-orbit-focus'));if(t){t.scrollIntoView({block:'center'});t.focus({preventScroll:true})}});

/* Email previews show the whole email: the frame takes the height of its content, again when its width changes.
   The frames are sandboxed without scripts; same origin only so the height can be read. */
(function(){function fit(f){var d;try{d=f.contentDocument}catch(e){}if(!d||!d.body)return;f.style.blockSize='150px';f.style.blockSize=d.documentElement.scrollHeight+'px'}
[].forEach.call(document.querySelectorAll('iframe[data-orbit-fit]'),function(f){var w=0;f.addEventListener('load',function(){fit(f)});if(f.contentDocument&&f.contentDocument.readyState==='complete')fit(f);if(window.ResizeObserver)new ResizeObserver(function(){if(f.clientWidth!==w){w=f.clientWidth;fit(f)}}).observe(f)})})();
