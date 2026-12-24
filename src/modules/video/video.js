/* ===== Strand video module: playlists, reordering, save to playlist, queue and mini player, shorts, channel, subscriptions, history, comments, live chat and upload (opt-in, not in strand.all) ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  // Media controls keep their direction in right-to-left text, so these icons are not mirrored
  S.addIcons({
    'skip-back': '<path d="M18 6v12l-9-6zM6 6v12"/>',
    'skip-next': '<path d="M6 6v12l9-6zM18 6v12"/>',
    repeat: '<path d="m17 2 3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
    grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>'
  });
  function ic(n) { return S.icon(n); }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  function btn(a, label, icon, pressed) { return '<button type="button" class="st-btn st-btn--ghost st-btn--icon st-btn--sm" data-a="' + a + '" aria-label="' + label + '"' + (pressed === undefined ? '' : ' aria-pressed="' + pressed + '"') + '>' + ic(icon) + '</button>'; }

  /* ---------- playlist panel ----------
     <section class="st-playlist" data-st-playlist data-player="#vid" id="pl-basics"> <header> <h2>, <small data-st-pl-pos> </header>
     <ol> <li><a href aria-current="page">...</a></li> ... </ol> </section>
     Previous and next follow the links; loop and shuffle last for the browser tab (sessionStorage, per playlist id).
     The event st:playlist fires first: call preventDefault() to load the video yourself instead of following the link,
     then el.stPlaylist.select(index) to mark it as the current one. */
  function remember(id, v) { try { if (v) sessionStorage.setItem('st-pl:' + id, JSON.stringify(v)); return JSON.parse(sessionStorage.getItem('st-pl:' + id) || '{}'); } catch (e) { return v || {}; } }
  function playlist(host) {
    if (host.__pls) return; host.__pls = 1;
    var list = $('ol,ul', host), items = $$(':scope > li', list), n = items.length, cur = 0, id = host.id || 'playlist', st = remember(id);
    items.forEach(function (li, i) { if ($('[aria-current]', li)) cur = i; });
    var head = $('header', host) || host, tools = D.createElement('div');
    tools.className = 'st-playlist-tools'; tools.setAttribute('role', 'group'); tools.setAttribute('aria-label', 'Playlist controls');
    tools.innerHTML = btn('prev', 'Previous video', 'skip-back') + btn('next', 'Next video', 'skip-next') + btn('loop', 'Loop playlist', 'repeat', !!st.loop) + btn('shuffle', 'Shuffle', 'shuffle', !!st.shuffle);
    head.appendChild(tools);
    var pos = $('[data-st-pl-pos]', host);
    function target(step) {
      if (step > 0 && st.shuffle && n > 1) { var r; do { r = Math.floor(Math.random() * n); } while (r === cur); return r; }
      var t = cur + step; if (t >= n) return st.loop ? 0 : -1; if (t < 0) return st.loop ? n - 1 : -1; return t;
    }
    function sync() {
      if (pos) pos.textContent = (cur + 1) + ' of ' + n;
      $('[data-a="prev"]', tools).disabled = target(-1) < 0; $('[data-a="next"]', tools).disabled = !st.loop && !st.shuffle && cur >= n - 1;
    }
    function go(i, why) {
      var a = $('a', items[i]); if (!a) return;
      var ev = new CustomEvent('st:playlist', { bubbles: true, cancelable: true, detail: { index: i, item: items[i], href: a.href, reason: why } });
      if (host.dispatchEvent(ev)) W.location.assign(a.href);
    }
    tools.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a;
      if (a === 'loop' || a === 'shuffle') { st[a] = !st[a]; b.setAttribute('aria-pressed', st[a]); remember(id, st); sync(); return; }
      var t = target(a === 'next' ? 1 : -1); if (t >= 0) go(t, a);
    });
    var p = host.dataset.player && $(host.dataset.player);
    if (p) p.addEventListener('st:ended', function () { if (host.dataset.autoplay === 'off') return; var t = target(1); if (t >= 0) go(t, 'ended'); });
    // Bring the current video into view inside the list, without scrolling the page
    function show() { if (list.scrollHeight > list.clientHeight) list.scrollTop = items[cur].offsetTop - 8; }
    function select(i) {
      if (!items[i]) return; $$('[aria-current]', list).forEach(function (x) { x.removeAttribute('aria-current'); });
      var a = $('a', items[i]); if (a) a.setAttribute('aria-current', 'page'); cur = i; sync(); show();
    }
    host.stPlaylist = { select: select, index: function () { return cur; } };
    show(); sync();
  }

  /* ---------- reorderable list ----------
     <ol data-st-sortable aria-label="Videos in this playlist"> <li data-name="Video title">...</li> </ol>
     Each row gets a grip: drag it, or focus it and press the up and down arrows (Home and End for the ends).
     Move up and move down buttons give a way that needs no dragging. Fires st:reorder { item, from, to }. */
  var helpN = 0;
  function sortable(list) {
    if (list.__so) return; list.__so = 1;
    var live = D.createElement('div'), help = D.createElement('div'), hid = 'st-sort-help-' + (++helpN);
    live.className = help.className = 'st-sr'; live.setAttribute('aria-live', 'polite'); help.id = hid;
    help.textContent = 'Press the up or down arrow to move. Home and End move to the start or the end.';
    list.after(live, help);
    function rows() { return $$(':scope > li', list); }
    function name(li) { return li.dataset.name || li.textContent.trim().replace(/\s+/g, ' ').slice(0, 60); }
    rows().forEach(function (li) {
      if ($('.st-sort-grip', li)) return; var nm = esc(name(li));
      li.insertAdjacentHTML('afterbegin', '<button type="button" class="st-sort-grip" aria-label="Move ' + nm + '" aria-describedby="' + hid + '">' + ic('grip') + '</button>');
      li.insertAdjacentHTML('beforeend', '<span class="st-sort-step"><button type="button" class="st-btn st-btn--ghost st-btn--icon st-btn--sm" data-mv="-1" tabindex="-1" aria-label="Move ' + nm + ' up">' + ic('chevron-up') + '</button><button type="button" class="st-btn st-btn--ghost st-btn--icon st-btn--sm" data-mv="1" tabindex="-1" aria-label="Move ' + nm + ' down">' + ic('chevron-down') + '</button></span>');
    });
    function done(li, from) {
      var r = rows(), to = r.indexOf(li); if (to === from) return;
      live.textContent = name(li) + ', position ' + (to + 1) + ' of ' + r.length;
      emit(list, 'st:reorder', { item: li, from: from, to: to });
    }
    function move(li, to, focus) {
      var r = rows(), from = r.indexOf(li); to = Math.max(0, Math.min(r.length - 1, to)); if (to === from) return;
      list.insertBefore(li, to > from ? r[to].nextSibling : r[to]); if (focus) focus.focus(); done(li, from);
    }
    list.addEventListener('keydown', function (e) {
      var g = e.target.closest('.st-sort-grip'); if (!g) return; var li = g.closest('li'), i = rows().indexOf(li);
      var to = { ArrowUp: i - 1, ArrowDown: i + 1, Home: 0, End: rows().length - 1 }[e.key];
      if (to === undefined) return; e.preventDefault(); move(li, to, g);
    });
    list.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mv]'); if (!b) return; var li = b.closest('li');
      move(li, rows().indexOf(li) + +b.dataset.mv, b);
    });
    list.addEventListener('pointerdown', function (e) {
      var g = e.target.closest('.st-sort-grip'); if (!g || e.button) return;
      var li = g.closest('li'), from = rows().indexOf(li); e.preventDefault(); g.focus(); li.dataset.dragging = '';
      // Listen on the document: moving the row in the DOM would drop pointer capture on its grip
      function over(ev) {
        var r = rows(), before = null;
        for (var i = 0; i < r.length; i++) { if (r[i] === li) continue; var b = r[i].getBoundingClientRect(); if (ev.clientY < b.top + b.height / 2) { before = r[i]; break; } }
        if (before ? li.nextElementSibling !== before : li !== list.lastElementChild) list.insertBefore(li, before);
      }
      function up() { D.removeEventListener('pointermove', over); D.removeEventListener('pointerup', up); D.removeEventListener('pointercancel', up); delete li.dataset.dragging; done(li, from); }
      D.addEventListener('pointermove', over); D.addEventListener('pointerup', up); D.addEventListener('pointercancel', up);
    });
  }

  /* ---------- save to playlist ----------
     A <dialog class="st-modal st-save"> opened with data-st-open; its checkboxes are the playlists ("Watch later" first).
     Ticking one fires st:save { name, saved } and shows a toast. The form .st-save-new adds a playlist, already ticked. */
  function save(dlg) {
    if (dlg.__sv) return; dlg.__sv = 1;
    var box = $('.st-save-list', dlg);
    function told(cb) {
      var nm = cb.closest('label').textContent.trim();
      emit(dlg, 'st:save', { name: nm, saved: cb.checked });
      S.toast({ tone: 'success', title: cb.checked ? 'Saved' : 'Removed', text: (cb.checked ? 'Added to ' : 'Removed from ') + nm + '.' });
    }
    dlg.addEventListener('change', function (e) { if (e.target.matches('.st-save-list input[type="checkbox"]')) told(e.target); });
    var f = $('.st-save-new', dlg);
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault(); var i = $('input', f), v = i.value.trim(); if (!v) { i.focus(); return; }
      var l = D.createElement('label'); l.className = 'st-choice'; l.innerHTML = '<input type="checkbox" checked><span></span>'; l.lastChild.textContent = v;
      box.appendChild(l); i.value = ''; told(l.firstChild);
    });
  }

  /* ---------- queue and mini player ----------
     A page that loads this module and has no main player shows a mini player when the reader left a video part-way
     (it opens paused at the same second: nothing plays with sound until the reader asks) or has queued videos.
     Queue a video with <button data-st-queue-add data-src="clip.mp4" data-title="Title" data-href="watch.html" data-poster="p.webp">.
     The watch page remembers where the reader stopped and resumes there; data-resume="off" on the player turns this off.
     Both live in sessionStorage, so they end with the browser tab. Sound cannot carry on across a full page load:
     for unbroken playback the site has to swap pages without reloading. */
  function load(k, d) { try { return JSON.parse(sessionStorage.getItem(k)) || d; } catch (e) { return d; } }
  function keep(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function same(a, b) { return a && b && a.title === b.title && a.href === b.href; }
  function resume(host) {
    if (host.__rs) return; host.__rs = 1;
    var m = $('video', host), s = load('st-mini', null), off = host.dataset.resume === 'off'; if (!m) return;
    if (!off) m.addEventListener('loadedmetadata', function () { if (s && s.src === m.currentSrc && s.t > 0 && s.t < m.duration - 1) m.currentTime = s.t; });
    W.addEventListener('pagehide', function () {
      if (m.currentTime <= 1) return;
      function it() { return { src: m.currentSrc, poster: m.poster, title: host.dataset.label || D.title, href: W.location.href.split('#')[0], t: m.ended ? 0 : Math.floor(m.currentTime) }; }
      record(it()); // only while watch history is on
      if (off) return; if (m.ended) keep('st-mini', null); else keep('st-mini', it());
    });
  }
  var mp = null;
  function mini() {
    if ($('[data-st-player]') || mp) return mp;
    var s = load('st-mini', null), q = load('st-queue', []);
    if (!s && q.length) { s = q.shift(); keep('st-queue', q); keep('st-mini', s); }
    if (!s) return null;
    mp = D.createElement('div'); mp.className = 'st-mini'; mp.setAttribute('role', 'region'); mp.setAttribute('aria-label', 'Mini player');
    mp.innerHTML = '<video playsinline preload="metadata"></video><div class="st-mini-body"><a></a><small></small></div><div class="st-mini-tools">' +
      btn('play', 'Play', 'play') + btn('next', 'Next in queue', 'skip-next') + btn('close', 'Close mini player', 'x') + '</div>';
    var el = mp, v = $('video', el), a = $('a', el), next = $('small', el), pb = $('[data-a="play"]', el), nb = $('[data-a="next"]', el);
    function show(it) {
      s = it; v.src = it.src; v.poster = it.poster || ''; a.textContent = it.title; a.href = it.href || '#'; if (!/^https?:$/.test(a.protocol)) a.removeAttribute('href'); keep('st-mini', it);
      v.addEventListener('loadedmetadata', function f() { v.removeEventListener('loadedmetadata', f); if (it.t > 0) v.currentTime = it.t; });
      sync();
    }
    function sync() {
      if (!el.isConnected) return; // removing the video on close fires one last pause
      q = load('st-queue', []);
      next.textContent = q.length ? 'Next: ' + q[0].title + (q.length > 1 ? ' and ' + (q.length - 1) + ' more' : '') : 'Nothing queued';
      nb.disabled = !q.length;
      var on = !v.paused && !v.ended; pb.setAttribute('aria-label', on ? 'Pause' : 'Play'); pb.innerHTML = ic(on ? 'pause' : 'play');
    }
    function go() { q = load('st-queue', []); if (!q.length) return false; var it = q.shift(); keep('st-queue', q); it.t = 0; show(it); v.play().catch(function () { }); return true; }
    function close() { keep('st-mini', null); keep('st-queue', null); el.remove(); mp = null; }
    mp.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var k = b.dataset.a;
      if (k === 'play') { if (v.paused || v.ended) v.play().catch(function () { }); else v.pause(); }
      if (k === 'next') go();
      if (k === 'close') close();
    });
    mp.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    v.addEventListener('ended', function () { if (!go()) sync(); });
    W.addEventListener('pagehide', function () { if (el.isConnected && s) { s.t = v.ended ? 0 : Math.floor(v.currentTime); keep('st-mini', s); } });
    mp.sync = sync;
    D.body.appendChild(mp); show(s);
    return mp;
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('[data-st-queue-add]'); if (!b) return; e.preventDefault();
    var d = b.dataset, it = { src: d.src, title: d.title || '', href: d.href || '', poster: d.poster || '' }, q = load('st-queue', []);
    if (same(it, load('st-mini', null)) || q.some(function (x) { return same(x, it); })) { S.toast({ title: 'Already queued', text: it.title + ' is in your queue.' }); return; }
    q.push(it); keep('st-queue', q);
    if (mp) mp.sync(); else mini();
    emit(b, 'st:queue', { item: it, length: q.length });
    S.toast({ tone: 'success', title: 'Added to queue', text: it.title });
  });

  /* ---------- short vertical videos ----------
     <section class="st-shorts" data-st-shorts aria-roledescription="carousel" aria-label="Shorts">
       <div class="st-shorts-track" tabindex="0" role="group" aria-label="Shorts">
         <article class="st-short" aria-label="1 of 6" data-title="Title"> <video width="720" height="1280" ...><track kind="captions" ...></video>
           <div class="st-short-info">...</div> <div class="st-short-actions">...</div> </article> ... </div> </section>
     Native scrolling and snapping move between shorts (swipe, wheel, arrow keys on the focused track). Only the short on
     screen plays, muted, and only while the feed is in view; with reduced motion nothing starts by itself. Previous and
     next, sound and captions are buttons; on the focused track K or Space plays and pauses, M toggles sound, C captions. */
  var RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  function shorts(host) {
    if (host.__sh) return; host.__sh = 1;
    var track = $('.st-shorts-track', host), items = $$('.st-short', track), n = items.length;
    var cur = -1, want = -1, sound = false, cc = true, inView = false, held = false, settleT;
    var live = D.createElement('p'); live.className = 'st-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); host.appendChild(live);
    var nav = D.createElement('div'); nav.className = 'st-shorts-nav';
    nav.innerHTML = btn('prev', 'Previous short', 'chevron-up') + btn('next', 'Next short', 'chevron-down') + btn('sound', 'Sound', 'volume-x', false) + btn('cc', 'Captions', 'captions', true);
    host.insertBefore(nav, track);
    var pb = $('[data-a="prev"]', nav), nb = $('[data-a="next"]', nav), sb = $('[data-a="sound"]', nav), cb = $('[data-a="cc"]', nav);
    function vid(i) { return items[i] && $('video', items[i]); }
    items.forEach(function (it, i) {
      it.setAttribute('role', 'group'); it.setAttribute('aria-roledescription', 'slide'); if (!it.hasAttribute('aria-label')) it.setAttribute('aria-label', (i + 1) + ' of ' + n);
      var v = vid(i); v.muted = true; v.loop = true; v.playsInline = true; v.removeAttribute('autoplay'); v.removeAttribute('controls');
      it.insertAdjacentHTML('afterbegin', '<button type="button" class="st-short-tap" aria-label="Play">' + ic('play') + '</button>');
      // Captions are drawn here, above the title, instead of by the browser at the very bottom where the title sits
      var cap = D.createElement('div'), tr = v.textTracks[0]; cap.className = 'st-short-cap'; cap.hidden = true; it.appendChild(cap);
      if (tr) { tr.mode = 'hidden'; tr.addEventListener('cuechange', function () { caption(cap, tr); }); }
      v.addEventListener('play', function () { tap(i); }); v.addEventListener('pause', function () { tap(i); });
      tap(i);
    });
    function caption(cap, tr) {
      var t = []; for (var k = 0; tr.activeCues && k < tr.activeCues.length; k++) t.push(tr.activeCues[k].text.replace(/<[^>]*>/g, ''));
      cap.textContent = cc ? t.join('\n') : ''; cap.hidden = !cap.textContent;
    }
    function tap(i) { var b = $('.st-short-tap', items[i]), p = vid(i).paused; b.setAttribute('aria-label', p ? 'Play' : 'Pause'); b.dataset.paused = p; }
    function near() {
      var mid = track.getBoundingClientRect().top + track.clientHeight / 2, best = 0, d = Infinity;
      items.forEach(function (it, i) { var r = it.getBoundingClientRect(), x = Math.abs(r.top + r.height / 2 - mid); if (x < d) { d = x; best = i; } });
      return best;
    }
    function play() {
      items.forEach(function (it, j) { if (j !== cur) vid(j).pause(); });
      var v = vid(cur); if (!v) return;
      v.muted = !sound;
      if (!inView || held || RM.matches) { if (!inView) v.pause(); return; }
      v.play().catch(function () { if (!v.muted) { setSound(false); v.play().catch(function () { }); } });
    }
    function settle() {
      want = -1; var i = near();
      if (i !== cur) {
        var first = cur < 0; cur = i; held = false;
        if (!first) live.textContent = 'Short ' + (i + 1) + ' of ' + n + (items[i].dataset.title ? ': ' + items[i].dataset.title : '');
      }
      var f = D.activeElement;
      pb.disabled = cur === 0; nb.disabled = cur === n - 1;
      if (f === pb && pb.disabled) nb.focus(); else if (f === nb && nb.disabled) pb.focus();
      play();
    }
    function go(step) {
      var t = Math.max(0, Math.min(n - 1, (want >= 0 ? want : near()) + step)); want = t;
      track.scrollTo({ top: items[t].offsetTop - (track.clientHeight - items[t].offsetHeight) / 2 });
    }
    function setSound(on) { sound = on; sb.setAttribute('aria-pressed', on); sb.innerHTML = ic(on ? 'volume' : 'volume-x'); var v = vid(cur); if (v) v.muted = !on; }
    function toggle() { var v = vid(cur); if (!v) return; if (v.paused) { held = false; v.muted = !sound; v.play().catch(function () { }); } else { held = true; v.pause(); } }
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a;
      if (a === 'prev' || a === 'next') go(a === 'next' ? 1 : -1);
      if (a === 'sound') { setSound(!sound); var v = vid(cur); if (sound && v && v.paused && !held) v.play().catch(function () { }); }
      if (a === 'cc') { cc = !cc; b.setAttribute('aria-pressed', cc); items.forEach(function (it, j) { var tr = vid(j).textTracks[0]; if (tr) caption($('.st-short-cap', it), tr); }); }
    });
    track.addEventListener('click', function (e) { var b = e.target.closest('.st-short-tap'); if (!b) return; var i = items.indexOf(b.parentNode); if (i !== cur) { go(i - cur); return; } toggle(); });
    track.addEventListener('keydown', function (e) {
      if (e.target !== track || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.toLowerCase();
      if (k === 'k' || k === ' ') { e.preventDefault(); toggle(); } else if (k === 'm') { $('[data-a="sound"]', nav).click(); } else if (k === 'c') { cb.click(); }
    });
    if ('onscrollend' in W) track.addEventListener('scrollend', settle);
    else track.addEventListener('scroll', function () { clearTimeout(settleT); settleT = setTimeout(settle, 120); });
    if (W.IntersectionObserver) new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; play(); }, { threshold: 0.5 }).observe(track);
    else inView = true;
    RM.addEventListener && RM.addEventListener('change', play);
    settle();
  }

  /* ---------- subscribe and the new-video bell ----------
     <button class="st-btn st-btn--primary" data-st-subscribe="Channel name">Subscribe</button> (data-on="true" when already subscribed).
     It reads Subscribe or Subscribed; once subscribed, a bell beside it turns alerts for new videos on and off (data-notify="on").
     Fires st:subscribe { channel, on } and st:notify { channel, on }; the site keeps the state. */
  function subscribe(b) {
    if (b.__sb) return; b.__sb = 1;
    var ch = b.dataset.stSubscribe, bell = D.createElement('button');
    bell.type = 'button'; bell.className = 'st-btn st-btn--icon' + (b.classList.contains('st-btn--sm') ? ' st-btn--sm' : '');
    bell.setAttribute('aria-label', 'Alerts for new videos from ' + ch); bell.setAttribute('aria-pressed', b.dataset.notify === 'on'); bell.innerHTML = ic('bell');
    b.after(bell);
    function sync() { var on = b.dataset.on === 'true'; b.textContent = on ? 'Subscribed' : 'Subscribe'; b.classList.toggle('st-btn--primary', !on); bell.hidden = !on; }
    b.addEventListener('click', function () {
      var on = b.dataset.on !== 'true'; b.dataset.on = on; if (!on) bell.setAttribute('aria-pressed', 'false'); sync();
      emit(b, 'st:subscribe', { channel: ch, on: on }); S.toast({ tone: on ? 'success' : 'info', title: on ? 'Subscribed' : 'Unsubscribed', text: ch });
    });
    bell.addEventListener('click', function () {
      var on = bell.getAttribute('aria-pressed') !== 'true'; bell.setAttribute('aria-pressed', on); emit(b, 'st:notify', { channel: ch, on: on });
      S.toast({ title: on ? 'Alerts on' : 'Alerts off', text: (on ? 'You will hear about new videos from ' : 'No more alerts for new videos from ') + ch + '.' });
    });
    sync();
  }

  /* ---------- watch history: off until the reader turns it on ----------
     <section data-st-history aria-label="Watch history"></section> shows the list, a switch to keep history and Clear all.
     While it is on, the watch page player records the video and where the reader stopped. It lives in localStorage, in this
     browser only (at most 100 videos); turning it off stops recording, and Clear all (with Undo) or Remove deletes entries. */
  function hist(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('st-history') || '[]'); if (v && v.length) localStorage.setItem('st-history', JSON.stringify(v.slice(0, 100))); else localStorage.removeItem('st-history'); } catch (e) { } return []; }
  function histOn(v) { try { if (v === undefined) return localStorage.getItem('st-history-on') === '1'; if (v) localStorage.setItem('st-history-on', '1'); else localStorage.removeItem('st-history-on'); } catch (e) { } return false; }
  function record(it) { if (!histOn()) return; var h = hist().filter(function (x) { return !same(x, it); }); it.at = Date.now(); h.unshift(it); hist(h); }
  function clock(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function ago(ms) {
    var s = (Date.now() - ms) / 1000, f = W.Intl && Intl.RelativeTimeFormat ? new Intl.RelativeTimeFormat(D.documentElement.lang || 'en', { numeric: 'auto' }) : null;
    var u = s < 60 ? ['second', s] : s < 3600 ? ['minute', s / 60] : s < 86400 ? ['hour', s / 3600] : ['day', s / 86400];
    return f ? f.format(-Math.round(u[1]), u[0]) : Math.round(u[1]) + ' ' + u[0] + 's ago';
  }
  var histN = 0;
  function history(host) {
    if (host.__hi) return; host.__hi = 1;
    var id = 'st-hist-' + (++histN);
    host.innerHTML = '<div class="st-history-bar"><div class="st-history-on"><label class="st-switch"><input type="checkbox" role="switch" id="' + id + '"><span></span></label><label for="' + id + '">Keep watch history</label></div>' +
      '<button type="button" class="st-btn st-btn--sm" data-a="clear">' + ic('trash') + 'Clear all</button></div><ol class="st-history-list"></ol><div class="st-empty"><h3></h3><p></p></div>';
    var sw = $('input', host), list = $('ol', host), empty = $('.st-empty', host), clear = $('[data-a="clear"]', host);
    function render() {
      var h = hist(), on = histOn(); sw.checked = on; list.textContent = ''; clear.disabled = !h.length;
      h.forEach(function (it, i) {
        var li = D.createElement('li'), a = D.createElement('a'), th = D.createElement('div'), tx = D.createElement('div'), b = D.createElement('b'), sm = D.createElement('small'), rm = D.createElement('button');
        a.href = it.href || '#'; if (!/^https?:$/.test(a.protocol)) a.removeAttribute('href');
        th.className = 'st-thumb'; if (it.poster) { var img = D.createElement('img'); img.src = it.poster; img.alt = ''; img.loading = 'lazy'; th.appendChild(img); }
        b.textContent = it.title; sm.textContent = (it.t ? 'Stopped at ' + clock(it.t) + ' - ' : '') + ago(it.at);
        tx.append(b, sm); a.append(th, tx);
        rm.type = 'button'; rm.className = 'st-btn st-btn--ghost st-btn--icon st-btn--sm'; rm.setAttribute('aria-label', 'Remove ' + it.title + ' from history'); rm.innerHTML = ic('x');
        rm.addEventListener('click', function () { var x = hist(); x.splice(i, 1); hist(x); render(); var n = $('button', list) || sw; n.focus(); });
        li.append(a, rm); list.appendChild(li);
      });
      empty.hidden = h.length > 0; list.hidden = !h.length;
      $('h3', empty).textContent = on ? 'Nothing watched yet' : 'Watch history is off';
      $('p', empty).textContent = on ? 'Videos you watch show up here, with where you stopped.' : 'Turn it on to find videos you watched again. It stays in this browser and you can clear it at any time.';
    }
    sw.addEventListener('change', function () { histOn(sw.checked); render(); S.toast({ title: sw.checked ? 'Watch history on' : 'Watch history off', text: sw.checked ? 'Videos you watch from now on are kept in this browser.' : 'New videos are no longer kept. Clear all deletes the ones already here.' }); });
    clear.addEventListener('click', function () {
      var old = hist(); hist([]); render(); sw.focus();
      S.toast({ title: 'History cleared', text: old.length + (old.length === 1 ? ' video' : ' videos') + ' removed.', action: 'Undo', onAction: function () { hist(old); render(); } });
    });
    render();
  }

  // Comments: the page writes them; this sorts (pinned stay first), opens threads, likes, and adds comments and replies
  function comments(host) {
    if (host.__cm) return; host.__cm = 1;
    var list = $('.st-vc-list', host), count = $('[data-st-count]', host), me = host.dataset.me || 'Y';
    function total() { var n = $$('.st-vc', host).length; if (count) count.textContent = n + (n === 1 ? ' comment' : ' comments'); }
    function item(text) {
      var li = D.createElement('li'); li.className = 'st-vc'; li.dataset.likes = 0; li.dataset.time = new Date().toISOString();
      li.innerHTML = '<span class="st-avatar st-avatar--sm" aria-hidden="true">' + esc(me) + '</span><div><p class="st-vc-by"><b>You</b> <time>Just now</time></p><p class="st-vc-text"></p><div class="st-vc-acts">'
        + '<button type="button" class="st-btn st-btn--ghost st-btn--icon st-btn--sm st-vc-like" aria-pressed="false" aria-label="Like">' + ic('thumb-up') + '</button><span data-n>0</span>'
        + '<button type="button" class="st-btn st-btn--ghost st-btn--sm" data-a="reply">Reply</button></div></div>';
      $('.st-vc-text', li).textContent = text; return li;
    }
    function thread(li, open) {
      var b = $(':scope > div > .st-vc-more', li), r = $(':scope > div > .st-vc-replies', li);
      if (!r) return; r.hidden = !open; b.setAttribute('aria-expanded', open);
    }
    var sel = $('[data-st-sort]', host);
    if (sel) sel.addEventListener('change', function () {
      var k = sel.value, all = $$(':scope > .st-vc', list);
      all.sort(function (a, b) {
        var p = b.hasAttribute('data-pinned') - a.hasAttribute('data-pinned'); if (p) return p;
        return k === 'new' ? Date.parse(b.dataset.time) - Date.parse(a.dataset.time) : b.dataset.likes - a.dataset.likes;
      }).forEach(function (li) { list.appendChild(li); });
      emit(host, 'st:sort', { by: k });
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !host.contains(b)) return;
      var li = b.closest('.st-vc');
      if (b.classList.contains('st-vc-like')) {
        var on = b.getAttribute('aria-pressed') !== 'true', n = b.nextElementSibling, v = (+li.dataset.likes || 0) + (on ? 1 : -1);
        b.setAttribute('aria-pressed', on); li.dataset.likes = v; if (n) n.textContent = v > 999 ? (v / 1000).toFixed(1) + 'K' : v;
        emit(li, 'st:like', { on: on });
      } else if (b.classList.contains('st-vc-more')) thread(li, b.getAttribute('aria-expanded') !== 'true');
      else if (b.dataset.a === 'reply') {
        var top = li.parentNode.closest('.st-vc') || li, acts = b.parentNode, f = $(':scope > .st-vc-form', acts.parentNode);
        if (f) { $('input', f).focus(); return; }
        f = D.createElement('form'); f.className = 'st-vc-form st-vc-form--reply';
        f.innerHTML = '<input class="st-input" autocomplete="off"><button type="button" class="st-btn st-btn--sm" data-a="cancel">Cancel</button><button class="st-btn st-btn--primary st-btn--sm">Reply</button>';
        $('input', f).setAttribute('aria-label', 'Reply to ' + $('.st-vc-by b', li).textContent);
        f.__top = top; f.__back = b; acts.after(f); $('input', f).focus();
      } else if (b.dataset.a === 'cancel') { var fm = b.form; fm.__back.focus(); fm.remove(); }
    });
    host.addEventListener('keydown', function (e) { var f = e.target.form; if (e.key === 'Escape' && f && f.__back) { f.__back.focus(); f.remove(); } });
    host.addEventListener('submit', function (e) {
      var f = e.target, i = $('input', f), t = i.value.trim(); e.preventDefault(); if (!t) return;
      var li = item(t);
      if (f.__top) {
        var top = f.__top, box = $(':scope > div', top), r = $(':scope > .st-vc-replies', box);
        if (!r) {
          r = D.createElement('ol'); r.className = 'st-vc-replies'; r.id = (top.id || 'st-vc' + Date.now()) + '-r';
          var m = D.createElement('button'); m.type = 'button'; m.className = 'st-btn st-btn--ghost st-btn--sm st-vc-more'; m.setAttribute('aria-controls', r.id); m.innerHTML = ic('chevron-down') + '<span></span>';
          box.append(m, r);
        }
        r.appendChild(li); var c = r.children.length; $(':scope > .st-vc-more span', box).textContent = c + (c === 1 ? ' reply' : ' replies');
        thread(top, true); f.__back.focus(); f.remove();
      } else {
        var pins = $$(':scope > [data-pinned]', list); list.insertBefore(li, pins.length ? pins[pins.length - 1].nextSibling : list.firstChild); i.value = '';
      }
      total(); emit(host, 'st:comment', { text: t, reply: !!f.__top });
    });
  }
  // Live chat: follows the newest message while the reader is at the end; once they scroll up, a button counts new messages and jumps back.
  // An observed marker after the last message says whether the reader is at the end, so there is no scroll listener.
  function livechat(host) {
    if (host.__lc) return; host.__lc = 1;
    var log = $('.st-livechat-log', host), form = $('form', host), max = +host.dataset.max || 200, unread = 0, atEnd = true;
    var end = D.createElement('div'), jump = D.createElement('button');
    end.className = 'st-livechat-end'; log.appendChild(end);
    jump.type = 'button'; jump.className = 'st-btn st-btn--sm st-livechat-jump'; jump.hidden = true; log.after(jump);
    function down() { log.scrollTop = log.scrollHeight; }
    function seen() { unread = 0; jump.hidden = true; }
    if (W.IntersectionObserver) new IntersectionObserver(function (e) {
      atEnd = e[e.length - 1].isIntersecting;
      if (atEnd) { if (D.activeElement === jump) log.focus(); seen(); }
    }, { root: log }).observe(end);
    jump.addEventListener('click', function () { down(); log.focus(); seen(); });
    function add(m) {
      var d = D.createElement('div'), b = D.createElement('b');
      d.className = 'st-lc-msg' + (m.mine ? ' st-lc-msg--me' : ''); b.textContent = m.name; d.append(b, ' ', m.text);
      log.insertBefore(d, end);
      var all = $$('.st-lc-msg', log); if (all.length > max) all[0].remove();
      if (atEnd || m.mine) down();
      else { unread++; jump.textContent = unread + (unread === 1 ? ' new message' : ' new messages'); jump.hidden = false; }
      return d;
    }
    host.stChat = { add: add };
    down();
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); var i = $('input', form), t = i.value.trim(); if (!t) return;
      add({ name: host.dataset.me || 'You', text: t, mine: true }); i.value = '';
      emit(host, 'st:chat', { text: t });
    });
  }
  // Upload: the page sends the file and reports progress; this shows it, takes three frames on this device for thumbnails,
  // and sets up visibility and scheduling. Core form validation runs first; publishing waits for st:valid.
  function upload(f) {
    if (f.__up) return; f.__up = 1;
    var drop = $('.st-drop', f), card = $('.st-upload-file', f), bar = $('progress', card), pct = $('[data-st-upload-pct]', f), name = $('[data-st-upload-name]', f), st = $('[data-st-upload-status]', f);
    var title = f.elements.title, own = $('[data-st-upload-thumb]', f), ownOpt = $('.st-thumbpick-own', f), when = $('[data-st-upload-when]', f), at = when && $('input', when), go = $('[data-st-upload-submit]', f);
    var zone = W.Intl ? Intl.DateTimeFormat().resolvedOptions().timeZone : '', file = null, urls = [], state = '';
    function url(b) { var u = URL.createObjectURL(b); urls.push(u); return u; }
    function frames(u) {
      var v = D.createElement('video'), c = D.createElement('canvas'), imgs = $$('.st-thumbpick-opt:not(.st-thumbpick-own) img', f), i = 0;
      v.muted = true; v.preload = 'auto'; c.width = 320; c.height = 180;
      function next() { if (i < imgs.length && isFinite(v.duration)) v.currentTime = v.duration * (i + 1) / (imgs.length + 1); }
      v.addEventListener('loadedmetadata', next);
      v.addEventListener('seeked', function () {
        var k = Math.max(320 / v.videoWidth, 180 / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k, img = imgs[i++];
        c.getContext('2d').drawImage(v, (320 - w) / 2, (180 - h) / 2, w, h);
        c.toBlob(function (b) { if (b && file) img.src = url(b); next(); }, 'image/jpeg', 0.8);
      });
      v.src = u;
    }
    function say(t) { if (t !== state) st.textContent = state = t; }
    function reset() {
      file = null; urls.forEach(URL.revokeObjectURL); urls = []; state = '';
      $$('.st-thumbpick-opt img', f).forEach(function (im) { im.removeAttribute('src'); });
      if (ownOpt) ownOpt.hidden = true; var r0 = $('.st-thumbpick-opt input', f); if (r0) r0.checked = true;
    }
    function pick(fl) {
      if (!fl) return;
      if (!/^video\//.test(fl.type)) { S.toast({ tone: 'danger', title: 'Choose a video file', text: fl.name }); return; }
      reset(); file = fl; name.textContent = fl.name; bar.value = 0; pct.textContent = '0%'; say('Waiting to upload');
      card.hidden = false; drop.hidden = true;
      if (title && !title.value) title.value = fl.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, title.maxLength > 0 ? title.maxLength : 100);
      if (title) title.dispatchEvent(new Event('input', { bubbles: true }));
      frames(url(fl)); $('[data-a=cancel]', card).focus();
      emit(f, 'st:upload', { file: fl });
    }
    // capture: read the file before core's drop zone clears the input
    f.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type === 'file' && drop.contains(t)) pick(t.files[0]);
      else if (t === own && t.files[0]) {
        if (!/^image\//.test(t.files[0].type)) S.toast({ tone: 'danger', title: 'Choose an image', text: t.files[0].name });
        else { $('img', ownOpt).src = url(t.files[0]); ownOpt.hidden = false; $('input', ownOpt).checked = true; }
        t.value = '';
      } else if (t.name === 'visibility') sync();
    }, true);
    f.addEventListener('drop', function (e) { if (e.target.closest('.st-drop') && e.dataTransfer) pick(e.dataTransfer.files[0]); });
    f.addEventListener('click', function (e) {
      if (!e.target.closest('[data-a=cancel]')) return;
      emit(f, 'st:upload-cancel', { file: file }); reset(); card.hidden = true; drop.hidden = false; $('input', drop).focus();
    });
    $$('[maxlength][data-st-upload-count]', f).forEach(function (el) {
      var out = $('#' + el.dataset.stUploadCount);
      function n() { out.textContent = el.value.length + ' / ' + el.maxLength; }
      el.addEventListener('input', n); n();
    });
    function local(d) { d = new Date(d - d.getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); }
    function sync() {
      var s = f.elements.visibility && f.elements.visibility.value === 'schedule';
      if (when) { when.hidden = !s; at.required = s; if (s) at.min = local(new Date()); }
      if (go) go.textContent = s ? 'Schedule' : 'Publish';
    }
    var zt = $('[data-st-upload-zone]', f); if (zt && zone) zt.textContent = 'Times are in your time zone, ' + zone + '.';
    sync();
    f.stUpload = {
      progress: function (p) {
        p = Math.max(0, Math.min(100, p)); bar.value = p; pct.textContent = Math.round(p) + '%';
        say(p >= 100 ? 'Uploaded' : 'Uploading');
        if (p >= 100) emit(f, 'st:uploaded', { file: file });
      },
      file: function () { return file; }
    };
    f.addEventListener('st:valid', function () {
      if (!file) { S.toast({ tone: 'danger', title: 'Add a video first' }); $('input', drop).focus(); return; }
      var s = f.elements.visibility ? f.elements.visibility.value : 'public', t = f.elements.thumb;
      emit(f, 'st:publish', { file: file, title: title ? title.value : '', visibility: s, thumb: t ? t.value : null,
        at: s === 'schedule' ? new Date(at.value).toISOString() : null, zone: zone });
    });
  }
  hook(function (r) {
    $$('[data-st-playlist]', r).forEach(playlist);
    $$('[data-st-sortable]', r).forEach(sortable);
    $$('dialog.st-save', r).forEach(save);
    $$('[data-st-player]', r).forEach(resume);
    $$('[data-st-shorts]', r).forEach(shorts);
    $$('[data-st-subscribe]', r).forEach(subscribe);
    $$('[data-st-history]', r).forEach(history);
    $$('[data-st-comments]', r).forEach(comments);
    $$('[data-st-livechat]', r).forEach(livechat);
    $$('form[data-st-upload]', r).forEach(upload);
    if (r === D) mini();
  });
})();
