
/* ===== Strand core: layout, navigation and site behaviours ===== */
(function () {
  'use strict';
  var D = document, W = window;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = W.Strand;
  // Reduced motion: the OS setting, or the site setting (data-st-motion="reduce" on <html>, saved as st-motion).
  // Hardened browsers (Tor Browser, Firefox resistFingerprinting) report no OS preference, so the site setting matters there.
  function reduce() { return D.documentElement.getAttribute('data-st-motion') === 'reduce' || !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function reduceMotion(v) {
    if (v === undefined) return reduce();
    if (v) D.documentElement.setAttribute('data-st-motion', 'reduce'); else D.documentElement.removeAttribute('data-st-motion');
    try { localStorage.setItem('st-motion', v ? 'reduce' : 'auto'); } catch (e) { }
    emit(D, 'st:motion', { reduce: !!v });
  }
  try { if (localStorage.getItem('st-motion') === 'reduce') D.documentElement.setAttribute('data-st-motion', 'reduce'); } catch (e) { }
  function syncMotion() { $$('[data-st-motion-toggle]').forEach(function (i) { i.checked = D.documentElement.getAttribute('data-st-motion') === 'reduce'; }); }
  if (!D.__stMotion) {
    D.__stMotion = true;
    D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-st-motion-toggle]')) reduceMotion(e.target.checked); });
    D.addEventListener('st:motion', syncMotion);
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', syncMotion); else syncMotion();
  }

  // ---- one-time delegated handlers
  if (!D.__stx) {
    D.__stx = true;
    D.addEventListener('click', function (e) {
      var t = e.target;
      var dr = t.closest('[data-st-drawer]');
      if (dr) { var app = t.closest('.st-app') || $('.st-app'); if (app) app.dataset.drawer = app.dataset.drawer === 'open' ? 'closed' : 'open'; return; }
      var sc = t.closest('.st-scrim'); if (sc) { var a = sc.closest('.st-app'); if (a) a.dataset.drawer = 'closed'; return; }
      if (t.closest('.st-app > .st-side a, .st-app > .st-side .st-side-item')) { var ap = t.closest('.st-app'); if (ap) ap.dataset.drawer = 'closed'; }
      var mb = t.closest('[data-st-menu-btn]');
      if (mb) { var h = mb.closest('.st-sitehead'); var o = h.dataset.open !== 'true'; h.dataset.open = o; mb.setAttribute('aria-expanded', o); return; }
      var lk = t.closest('[data-st-like]');
      if (lk) { like(lk); return; }
      var rb = t.closest('.st-reactions button');
      if (rb) { var post = rb.closest('.st-post'); var btn = $('[data-st-like]', post); setLike(btn, true, rb.dataset.r, rb.getAttribute('aria-label')); rb.closest('.st-reactions').dataset.open = 'false'; return; }
      var q = t.closest('.st-qty button');
      if (q) { var out = $('output', q.parentNode); var v = Math.max(parseInt(q.parentNode.dataset.min || 1, 10), Math.min(parseInt(q.parentNode.dataset.max || 99, 10), parseInt(out.textContent, 10) + (q.dataset.d === '+' ? 1 : -1))); out.textContent = v; emit(q.parentNode, 'st:change', { value: v }); return; }
      var sw = t.closest('.st-swatch');
      if (sw) { $$('.st-swatch', sw.parentNode).forEach(function (s) { s.setAttribute('aria-pressed', s === sw); }); emit(sw.parentNode, 'st:change', { value: sw.getAttribute('aria-label') }); return; }
      var tl = t.closest('.st-tool');
      if (tl) { $$('.st-tool', tl.parentNode).forEach(function (s) { s.setAttribute('aria-pressed', s === tl); }); emit(tl.parentNode, 'st:tool', { tool: tl.dataset.tool }); return; }
      var ch = t.closest('.st-chathead');
      if (ch) { var w = ch.closest('.st-chatwin'); w.dataset.min = w.dataset.min !== 'true'; return; }
      var tg = t.closest('.st-tag button');
      if (tg) { tg.closest('.st-tag').remove(); return; }
      var sv = t.closest('[data-st-save]');
      if (sv) { var on = sv.getAttribute('aria-pressed') !== 'true'; sv.setAttribute('aria-pressed', on); if (S) S.toast({ tone: 'info', title: on ? 'Saved' : 'Removed from saved' }); return; }
      var pb = t.closest('[data-st-post]');
      if (pb) { var c = pb.closest('.st-composer'); var ta = $('textarea', c); var txt = ta.value.trim(); if (txt) { emit(c, 'st:post', { text: txt }); ta.value = ''; ta.style.height = ''; pb.disabled = true; } return; }
      if (!t.closest('.st-post-actions')) $$('.st-reactions[data-open="true"]').forEach(function (r) { r.dataset.open = 'false'; });
    });
    D.addEventListener('input', function (e) {
      var t = e.target;
      if (t.matches('.st-composer textarea')) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 240) + 'px'; var b = $('[data-st-post]', t.closest('.st-composer')); if (b) b.disabled = !t.value.trim(); }
      if (t.matches('.st-prop-row input[type=range]')) { var o = $('output', t.parentNode); o.textContent = t.value + (t.dataset.unit || ''); emit(t, 'st:prop', { name: t.name, value: +t.value }); }
    });
    D.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.matches('[data-st-comment-form]')) {
        e.preventDefault(); var i = $('input', f); var txt = i.value.trim(); if (!txt) return;
        var post = f.closest('.st-post'); var th = $('[data-st-thread]', post);
        var d = D.createElement('div'); d.className = 'st-comment st-enter';
        d.innerHTML = '<span class="st-avatar st-avatar--sm" data-st-style="background:var(--hue-3);color:var(--canvas)">' + esc(f.dataset.me || 'Y') + '</span><div><div class="st-comment-bubble"><b>You</b><p>' + esc(txt) + '</p></div><div class="st-comment-meta"><span>Just now</span><button type="button">Like</button><button type="button">Reply</button></div></div>';
        th.appendChild(d); i.value = '';
        var cc = $('[data-st-ccount]', post); if (cc) cc.textContent = (parseInt(cc.textContent, 10) || 0) + 1;
        emit(post, 'st:comment', { text: txt });
      }
      if (f.matches('.st-chatform')) {
        e.preventDefault(); var inp = $('input', f); var m = inp.value.trim(); if (!m) return; var log = $('.st-chatlog', f.closest('.st-chatwin'));
        addBubble(log, m, true); inp.value = '';
        setTimeout(function () { addBubble(log, ['Ha, nice.', 'Sounds good to me!', 'Let me check and get back to you.', 'Can we talk tomorrow?'][Math.floor(Math.random() * 4)], false); }, 900);
      }
    });
    D.addEventListener('keydown', function (e) {
      var t = e.target;
      if (e.key === 'Escape') { $$('.st-app[data-drawer="open"]').forEach(function (a) { a.dataset.drawer = 'closed'; }); $$('.st-reactions[data-open="true"]').forEach(function (r) { r.dataset.open = 'false'; }); }
      if (t.matches('.st-tags input')) {
        if ((e.key === 'Enter' || e.key === ',') && !e.isComposing && e.keyCode !== 229 && t.value.trim()) { e.preventDefault(); addTag(t, t.value.trim().replace(/,$/, '')); t.value = ''; }
        else if (e.key === 'Backspace' && !t.value) { var l = $$('.st-tag', t.parentNode).pop(); if (l) l.remove(); }
      }
      if (t.matches('.st-tool') && /Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); var ts = $$('.st-tool', t.parentNode), n = ts[(ts.indexOf(t) + (e.key === 'ArrowDown' ? 1 : -1) + ts.length) % ts.length]; n.focus(); n.click(); }
      if (t.matches('[data-st-like]') && e.key === 'ArrowUp') { var r = $('.st-reactions', t.closest('.st-post')); r.dataset.open = 'true'; $('button', r).focus(); }
      if (t.closest('.st-reactions') && /Arrow(Left|Right)/.test(e.key)) { var bs = $$('button', t.closest('.st-reactions')), k = bs.indexOf(t); bs[(k + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length].focus(); }
    });
    var hoverT;
    D.addEventListener('pointerover', function (e) {
      var l = e.target.closest && e.target.closest('[data-st-like]'); var r = e.target.closest && e.target.closest('.st-reactions');
      if (l && e.pointerType !== 'touch') { clearTimeout(hoverT); hoverT = setTimeout(function () { $('.st-reactions', l.closest('.st-post')).dataset.open = 'true'; }, 380); }
      else if (r) clearTimeout(hoverT);
    });
    D.addEventListener('pointerout', function (e) {
      var l = e.target.closest && e.target.closest('[data-st-like], .st-reactions'); if (!l) return; clearTimeout(hoverT);
      var post = l.closest('.st-post'); hoverT = setTimeout(function () { var r = $('.st-reactions', post); if (r && !post.querySelector('.st-reactions:hover, [data-st-like]:hover')) r.dataset.open = 'false'; }, 320);
    });
    // long press on touch opens the picker
    var lp;
    D.addEventListener('pointerdown', function (e) { var l = e.target.closest && e.target.closest('[data-st-like]'); if (l && e.pointerType === 'touch') { lp = setTimeout(function () { $('.st-reactions', l.closest('.st-post')).dataset.open = 'true'; l.dataset.lp = '1'; }, 450); } });
    D.addEventListener('pointerup', function () { clearTimeout(lp); });
  }

  function addBubble(log, text, me) { var b = D.createElement('div'); b.className = 'st-bubble' + (me ? ' st-bubble--me' : ''); b.textContent = text; log.appendChild(b); log.scrollTop = log.scrollHeight; }
  function addTag(inp, text) { var s = D.createElement('span'); s.className = 'st-tag'; s.innerHTML = esc(text) + '<button type="button" aria-label="Remove ' + esc(text) + '">&times;</button>'; inp.parentNode.insertBefore(s, inp); }
  function setLike(btn, on, key, label) {
    if (!btn) return; var post = btn.closest('.st-post'); var was = btn.getAttribute('aria-pressed') === 'true';
    btn.setAttribute('aria-pressed', on); var lab = $('[data-st-like-label]', btn); if (lab) lab.textContent = on ? (label || 'Liked') : 'Like';
    var c = $('[data-st-likes]', post); if (c && was !== on) c.textContent = Math.max(0, (parseInt(c.textContent, 10) || 0) + (on ? 1 : -1));
    emit(post, 'st:react', { on: on, reaction: key || 'like' });
  }
  function like(btn) { if (btn.dataset.lp) { delete btn.dataset.lp; return; } setLike(btn, btn.getAttribute('aria-pressed') !== 'true'); }

  // sparklines: data-st-spark="3,5,4,8"
  function spark(el) {
    var v = el.getAttribute('data-st-spark').split(',').map(Number); if (v.length < 2) return; var w = 120, h = 36, mn = Math.min.apply(0, v), mx = Math.max.apply(0, v), r = mx - mn || 1;
    var pts = v.map(function (n, i) { return [(i / (v.length - 1)) * w, h - 4 - ((n - mn) / r) * (h - 8)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
    el.innerHTML = '<svg class="st-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + 'L' + w + ' ' + h + 'L0 ' + h + 'Z" fill="var(--accent-soft)"/><path d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="1.75" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
  }
  function counter(el) {
    var to = parseFloat(el.dataset.stCountTo), dec = (el.dataset.stCountTo.split('.')[1] || '').length, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    function fmt(n) { return pre + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; }
    if (reduce()) { el.textContent = fmt(to); return; }
    var t0 = null; function f(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(f); } requestAnimationFrame(f);
  }

  var io = null, ioC = null, ioS = null;
  function init(root) {
    root = root || D;
    $$('[data-st-spark]', root).forEach(function (e) { if (!e.__sp) { e.__sp = 1; spark(e); } });
    $$('.st-composer textarea', root).forEach(function (t) { var b = $('[data-st-post]', t.closest('.st-composer')); if (b && !t.__c) { t.__c = 1; b.disabled = !t.value.trim(); } });
    var rv = $$('[data-st-reveal]:not([data-st-reveal^="#"]):not(.is-in)', root);
    if (rv.length) {
      if (!('IntersectionObserver' in W) || reduce()) rv.forEach(function (e) { e.classList.add('is-in'); });
      else { io = io || new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' }); rv.forEach(function (e) { if (!e.__io) { e.__io = 1; io.observe(e); } }); }
    }
    var cs = $$('[data-st-count-to]', root).filter(function (e) { return !e.__cn; });
    cs.forEach(function (e) { e.__cn = 1; if ('IntersectionObserver' in W) { ioC = ioC || new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { counter(x.target); ioC.unobserve(x.target); } }); }); ioC.observe(e); } else counter(e); });
    $$('.st-drop', root).forEach(function (z) {
      if (z.__d) return; z.__d = 1; var inp = $('input[type=file]', z); var list = z.nextElementSibling && z.nextElementSibling.classList.contains('st-files') ? z.nextElementSibling : null;
      function add(fs) { if (!list) return; Array.prototype.forEach.call(fs, function (f) { var li = D.createElement('li'); li.innerHTML = (S ? S.icon('file') : '') + '<span class="st-clip">' + esc(f.name) + '</span><small>' + (f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB') + '</small>'; list.appendChild(li); }); emit(z, 'st:files', { count: fs.length }); }
      ['dragenter', 'dragover'].forEach(function (n) { z.addEventListener(n, function (e) { e.preventDefault(); z.dataset.over = 'true'; }); });
      ['dragleave', 'drop'].forEach(function (n) { z.addEventListener(n, function (e) { e.preventDefault(); z.dataset.over = 'false'; if (n === 'drop' && e.dataTransfer) add(e.dataTransfer.files); }); });
      if (inp) inp.addEventListener('change', function () { add(inp.files); inp.value = ''; });
      z.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && inp) { e.preventDefault(); inp.click(); } });
    });
    var toc = $$('.st-toc a', root);
    if (toc.length && 'IntersectionObserver' in W && !toc[0].__t) {
      toc[0].__t = 1; var map = {}; toc.forEach(function (a) { var h = D.getElementById(a.getAttribute('href').slice(1)); if (h) map[h.id] = a; });
      var so = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { toc.forEach(function (a) { a.removeAttribute('aria-current'); }); map[x.target.id].setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-20% 0px -70% 0px' });
      Object.keys(map).forEach(function (id) { so.observe(D.getElementById(id)); });
    }
    var sn = $('[data-st-sentinel]', root);
    if (sn && 'IntersectionObserver' in W && !sn.__s) { sn.__s = 1; ioS = new IntersectionObserver(function (es) { if (es[0].isIntersecting) emit(sn, 'st:more', {}); }, { rootMargin: '400px' }); ioS.observe(sn); }
  }
  W.Strand.initExt = init;
  W.Strand.sparkline = spark;
  W.Strand.reduceMotion = reduceMotion;
  var base = W.Strand.init; W.Strand.init = function (r) { base(r); init(r); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { init(); }); else init();
})();
