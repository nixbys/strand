
/* ===== Strand player module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function fmt(t) { if (!isFinite(t)) return '0:00'; t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- player ---------- */
  var SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
  function player(host) {
    if (host.__pl) return; host.__pl = 1;
    var m = $('video,audio', host), audio = m.tagName === 'AUDIO', chapters = []; try { chapters = JSON.parse(host.dataset.chapters || '[]'); } catch (e) { }
    if (audio) host.classList.add('st-player--audio'); host.tabIndex = 0; host.setAttribute('role', 'group'); host.setAttribute('aria-label', host.dataset.label || (audio ? 'Audio player' : 'Video player'));
    m.removeAttribute('controls'); var tracks = m.textTracks, capOn = false, idleT, menu = null, page = 'main', dur = 0;
    for (var i = 0; i < tracks.length; i++) tracks[i].mode = 'hidden';
    var hasCap = tracks.length > 0;
    function seg() { var d = m.duration || 1, cs = chapters.length ? chapters : [[0, '']], h = ''; cs.forEach(function (c, i) { var end = cs[i + 1] ? cs[i + 1][0] : d; h += '<div class="st-pl-seg" data-st-style="--w:' + Math.max(0.001, end - c[0]) + '" data-a="' + c[0] + '" data-b="' + end + '"><i class="b"></i><i class="p"></i></div>'; }); return h; }
    var html = (audio ? '' : '<button class="st-pl-big" aria-label="Play"><span>' + ic('play') + '</span></button><div class="st-pl-flash" aria-hidden="true"></div><div class="st-pl-spin"><i></i></div><div class="st-pl-cap" aria-live="off" hidden></div>') +
      '<div class="st-pl-bar"><div class="st-pl-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="st-pl-track">' + seg() + '</div><div class="st-pl-knob"></div><div class="st-pl-tip"></div></div><div class="st-pl-row"><button class="st-pl-btn" data-a="play" aria-label="Play (k)">' + ic('play') + '</button><div class="st-pl-vol"><button class="st-pl-btn" data-a="mute" aria-label="Mute (m)">' + ic('volume') + '</button><input type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume"></div><span class="st-pl-time">0:00 / 0:00</span>' + (chapters.length ? '<span class="st-pl-chap"></span>' : '') + '<span class="st-spacer"></span>' +
      (audio ? '<button class="st-pl-btn" data-a="settings" aria-label="Playback speed">' + ic('settings') + '</button>' : (hasCap ? '<button class="st-pl-btn" data-a="cc" aria-label="Captions (c)" aria-pressed="false">' + ic('captions') + '</button>' : '') + '<button class="st-pl-btn" data-a="settings" aria-label="Settings" aria-haspopup="menu">' + ic('settings') + '</button>' + (document.pictureInPictureEnabled ? '<button class="st-pl-btn st-pl-pip" data-a="pip" aria-label="Mini player (i)">' + ic('pip') + '</button>' : '') + '<button class="st-pl-btn" data-a="theater" aria-label="Theater mode (t)" aria-pressed="false">' + ic('theater') + '</button><button class="st-pl-btn" data-a="fs" aria-label="Full screen (f)">' + ic('fullscreen') + '</button>') + '</div></div>';
    host.insertAdjacentHTML('beforeend', html);
    // chapter list: <ol class="st-chapters" data-st-chapters="#player-id"> anywhere on the page; a click seeks there and plays
    var lists = $$('[data-st-chapters]').filter(function (l) { try { return D.querySelector(l.getAttribute('data-st-chapters')) === host; } catch (e) { return false; } });
    lists.forEach(function (l) {
      l.innerHTML = chapters.map(function (c) { return '<li><button type="button" data-t="' + (+c[0] || 0) + '"><span>' + fmt(+c[0] || 0) + '</span>' + esc(c[1]) + '</button></li>'; }).join('');
      l.addEventListener('click', function (e) { var b = e.target.closest('button[data-t]'); if (!b) return; m.currentTime = +b.dataset.t; paint(); if (m.paused) toggle(); });
    });
    var bar = $('.st-pl-bar', host), seek = $('.st-pl-seek', host), tip = $('.st-pl-tip', host), time = $('.st-pl-time', host), vol = $('.st-pl-vol input', host), cap = $('.st-pl-cap', host), pb = $('[data-a=play]', host);
    function flash(t) { var f = $('.st-pl-flash', host); if (!f) return; f.textContent = t; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    function paint() {
      var d = m.duration || 0, t = m.currentTime; time.textContent = fmt(t) + ' / ' + fmt(d);
      $$('.st-pl-seg', host).forEach(function (s) { var a = +s.dataset.a, b = +s.dataset.b, p = Math.max(0, Math.min(1, (t - a) / (b - a))), bu = 0; try { for (var i = 0; i < m.buffered.length; i++) if (m.buffered.start(i) <= t + .5) bu = Math.max(bu, m.buffered.end(i)); } catch (e) { } $('.p', s).style.width = p * 100 + '%'; $('.b', s).style.width = Math.max(0, Math.min(1, (bu - a) / (b - a))) * 100 + '%'; });
      var ci = -1; chapters.forEach(function (c, i) { if (t >= c[0]) ci = i; });
      if (ci !== host.__ci) { host.__ci = ci; var cl = $('.st-pl-chap', host); if (cl) cl.textContent = ci < 0 ? '' : chapters[ci][1]; lists.forEach(function (l) { $$('button', l).forEach(function (b, i) { if (i === ci) b.setAttribute('aria-current', 'true'); else b.toggleAttribute('aria-current', false); }); }); if (ci >= 0) emit(host, 'st:chapter', { index: ci, name: chapters[ci][1] }); }
      var pct = d ? t / d * 100 : 0; $('.st-pl-knob', host).style.left = pct + '%'; seek.setAttribute('aria-valuenow', Math.round(pct)); seek.setAttribute('aria-valuetext', fmt(t) + ' of ' + fmt(d));
      if (cap && tracks[0] && capOn) { var c = tracks[0].activeCues, txt = c && c.length ? Array.prototype.map.call(c, function (x) { return x.text; }).join('\n') : ''; cap.textContent = txt; cap.hidden = !txt; }
    }
    function sync() { var p = !m.paused && !m.ended; host.dataset.playing = p; pb.innerHTML = ic(p ? 'pause' : 'play'); pb.setAttribute('aria-label', (p ? 'Pause' : 'Play') + ' (k)'); var big = $('.st-pl-big', host); if (big) big.setAttribute('aria-label', p ? 'Pause' : 'Play'); }
    function toggle() { if (m.paused || m.ended) { var pr = m.play(); if (pr && pr.catch) pr.catch(function () { }); flash('▶'); } else { m.pause(); flash('❚❚'); } }
    function skip(s) { m.currentTime = Math.max(0, Math.min(m.duration || 0, m.currentTime + s)); flash((s > 0 ? '+' : '') + s + 's'); paint(); }
    function volume(v) { m.volume = Math.max(0, Math.min(1, v)); m.muted = m.volume === 0; vol.value = m.volume; vsync(); flash(Math.round(m.volume * 100) + '%'); }
    function vsync() { var mb = $('[data-a=mute]', host); mb.innerHTML = ic(m.muted || m.volume === 0 ? 'volume-x' : 'volume'); vol.value = m.muted ? 0 : m.volume; }
    function setCC(on) { capOn = on; var b = $('[data-a=cc]', host); if (b) b.setAttribute('aria-pressed', on); if (cap && !on) cap.hidden = true; paint(); }
    function theater() { var h = host.closest('[data-st-theater-host]'), on = !(h ? h.dataset.theater === 'true' : host.dataset.theater === 'true'); (h || host).dataset.theater = on; $('[data-a=theater]', host).setAttribute('aria-pressed', on); emit(host, 'st:theater', { on: on }); }
    function fs() { if (D.fullscreenElement) D.exitFullscreen(); else if (host.requestFullscreen) host.requestFullscreen(); }
    function pip() { if (D.pictureInPictureElement) D.exitPictureInPicture(); else if (m.requestPictureInPicture) m.requestPictureInPicture().catch(function () { }); }
    function speed(v) { m.playbackRate = v; emit(host, 'st:speed', { rate: v }); }
    // data-menu-open="click" (default), "hover" or "both": with a mouse the settings menu can open on hover; in "both" a click pins it open.
    // Keyboard and touch always use click. Opening on hover never moves focus; Escape closes it.
    var how = host.getAttribute('data-menu-open') || 'click', gear = $('[data-a=settings]', host), byHover = false, hovT;
    function closeMenu() { if (menu) { if (menu.contains(D.activeElement) && gear) gear.focus(); menu.remove(); menu = null; } byHover = false; clearTimeout(hovT); if (gear) gear.setAttribute('aria-expanded', 'false'); }
    function hoverIn(e) { if (how === 'click' || e.pointerType !== 'mouse') return; clearTimeout(hovT); if (!menu) hovT = setTimeout(function () { openMenu(); byHover = true; }, 150); }
    function hoverOut(e) { if (e.pointerType !== 'mouse') return; clearTimeout(hovT); if (byHover) hovT = setTimeout(closeMenu, 300); }
    if (gear) { gear.setAttribute('aria-expanded', 'false'); gear.addEventListener('pointerenter', hoverIn); gear.addEventListener('pointerleave', hoverOut); }
    function openMenu(pg) {
      page = pg || 'main'; if (!menu) { menu = D.createElement('div'); menu.className = 'st-pl-menu'; menu.setAttribute('role', 'menu'); host.appendChild(menu); menu.addEventListener('pointerenter', function () { clearTimeout(hovT); }); menu.addEventListener('pointerleave', hoverOut); if (gear) gear.setAttribute('aria-expanded', 'true'); }
      var h = '', ck = function (c) { return c ? ' aria-checked="true"' : ' aria-checked="false"'; };
      if (page === 'main') h = (hasCap ? '<button data-sub="cc" role="menuitem">' + ic('type') + 'Subtitles <small>' + (capOn ? 'On' : 'Off') + '</small></button>' : '') + '<button data-sub="speed" role="menuitem">' + ic('clock') + 'Playback speed <small>' + (m.playbackRate === 1 ? 'Normal' : m.playbackRate + 'x') + '</small></button>' + (audio ? '' : '<button data-sub="quality" role="menuitem">' + ic('settings') + 'Quality <small>' + (host.__q || 'Auto') + '</small></button>');
      else if (page === 'speed') h = '<div class="st-pl-title"><button class="st-pl-btn" data-back aria-label="Back">' + ic('chevron-left') + '</button>Playback speed</div>' + SPEEDS.map(function (s) { return '<button role="menuitemradio" data-speed="' + s + '"' + ck(m.playbackRate === s) + '>' + (s === 1 ? 'Normal' : s + 'x') + '</button>'; }).join('');
      else if (page === 'quality') h = '<div class="st-pl-title"><button class="st-pl-btn" data-back aria-label="Back">' + ic('chevron-left') + '</button>Quality</div>' + ['Auto', '1080p', '720p', '480p', '360p'].map(function (q) { return '<button role="menuitemradio" data-q="' + q + '"' + ck((host.__q || 'Auto') === q) + '>' + q + '</button>'; }).join('');
      else if (page === 'cc') h = '<div class="st-pl-title"><button class="st-pl-btn" data-back aria-label="Back">' + ic('chevron-left') + '</button>Subtitles</div><button role="menuitemradio" data-cc="0"' + ck(!capOn) + '>Off</button><button role="menuitemradio" data-cc="1"' + ck(capOn) + '>' + esc((tracks[0] && tracks[0].label) || 'English') + '</button>';
      menu.innerHTML = h; var f = $('button', menu); if (f && pg) f.focus();
    }
    host.addEventListener('click', function (e) {
      var t = e.target;
      if (menu && !t.closest('.st-pl-menu') && !t.closest('[data-a=settings]')) closeMenu();
      var b = t.closest('[data-a]'); if (b) { var a = b.dataset.a; if (a === 'play') toggle(); else if (a === 'mute') { m.muted = !m.muted; vsync(); } else if (a === 'cc') setCC(!capOn); else if (a === 'settings') { clearTimeout(hovT); if (byHover) { byHover = false; clearTimeout(hovT); if (how === 'hover') closeMenu(); } else if (menu) closeMenu(); else openMenu('main'); } else if (a === 'theater') theater(); else if (a === 'fs') fs(); else if (a === 'pip') pip(); return; }
      if (t.closest('.st-pl-big')) { toggle(); return; }
      var sb = t.closest('[data-sub]'); if (sb) { openMenu(sb.dataset.sub); return; } if (t.closest('[data-back]')) { openMenu('main'); return; }
      var sp = t.closest('[data-speed]'); if (sp) { speed(+sp.dataset.speed); openMenu('main'); return; } var q = t.closest('[data-q]'); if (q) { host.__q = q.dataset.q; emit(host, 'st:quality', { quality: host.__q }); openMenu('main'); return; } var cc = t.closest('[data-cc]'); if (cc) { setCC(cc.dataset.cc === '1'); openMenu('main'); }
    });
    if (!audio) { m.addEventListener('click', toggle); var lastTap = 0; m.addEventListener('dblclick', function (e) { var r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; if (x < .33) skip(-10); else if (x > .67) skip(10); else fs(); }); }
    vol.addEventListener('input', function () { m.muted = false; m.volume = +vol.value; vsync(); });
    m.addEventListener('play', sync); m.addEventListener('pause', sync); m.addEventListener('ended', function () { sync(); emit(host, 'st:ended', {}); }); m.addEventListener('timeupdate', paint); m.addEventListener('progress', paint); m.addEventListener('loadedmetadata', function () { $('.st-pl-track', host).innerHTML = seg(); paint(); }); m.addEventListener('waiting', function () { host.dataset.wait = true; }); m.addEventListener('playing', function () { host.dataset.wait = false; }); m.addEventListener('canplay', function () { host.dataset.wait = false; }); m.addEventListener('volumechange', vsync);
    m.addEventListener('play', function () { emit(host, 'st:play', {}); }); m.addEventListener('pause', function () { emit(host, 'st:pause', {}); });
    /* scrubbing */
    function at(e) { var r = seek.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); }
    function chap(t) { var n = ''; chapters.forEach(function (c) { if (t >= c[0]) n = c[1]; }); return n; }
    seek.addEventListener('pointermove', function (e) { var p = at(e), t = p * (m.duration || 0); tip.innerHTML = fmt(t) + (chapters.length ? '<small>' + esc(chap(t)) + '</small>' : ''); var r = seek.getBoundingClientRect(), w = tip.offsetWidth / 2; tip.style.left = Math.max(w, Math.min(r.width - w, p * r.width)) + 'px'; if (seek.dataset.drag) m.currentTime = t; });
    seek.addEventListener('pointerdown', function (e) { seek.setPointerCapture(e.pointerId); seek.dataset.drag = 1; m.currentTime = at(e) * (m.duration || 0); paint(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { seek.addEventListener(n, function () { delete seek.dataset.drag; }); });   // a cancelled touch must not leave the bar dragging
    seek.addEventListener('keydown', function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); skip(k === 'ArrowLeft' ? -5 : 5); } else if (k === 'Home') { e.stopPropagation(); m.currentTime = 0; } else if (k === 'End') { e.stopPropagation(); if (isFinite(m.duration)) m.currentTime = m.duration; } });
    /* idle */
    function wake() { host.dataset.idle = false; clearTimeout(idleT); idleT = setTimeout(function () { if (!menu) host.dataset.idle = true; }, 2600); } ['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(function (ev) { host.addEventListener(ev, wake); }); wake();
    /* keyboard (when the player has focus) */
    host.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,.st-pl-seek')) { if (!(e.target.matches('input[type=range]') ) ) return; }
      var k = e.key, done = true;
      if (e.target.closest('button') && (k === ' ' || k === 'Enter')) return;
      if (k === ' ' || k === 'k' || k === 'K') toggle(); else if (k === 'j') skip(-10); else if (k === 'l') skip(10); else if (k === 'ArrowLeft') skip(-5); else if (k === 'ArrowRight') skip(5); else if (k === 'ArrowUp') volume(m.volume + .1); else if (k === 'ArrowDown') volume(m.volume - .1); else if (k === 'm') { m.muted = !m.muted; vsync(); flash(m.muted ? 'Muted' : 'Sound'); } else if (k === 'f') fs(); else if (k === 'c' && hasCap) setCC(!capOn); else if (k === 't') theater(); else if (k === 'i') pip(); else if (/^[0-9]$/.test(k)) { m.currentTime = (m.duration || 0) * (+k / 10); paint(); } else if (k === '<' || k === ',' && m.paused) { if (k === '<') { speed(SPEEDS[Math.max(0, SPEEDS.indexOf(m.playbackRate) - 1)] || .75); flash(m.playbackRate + 'x'); } else skip(-1 / 30); } else if (k === '>' || k === '.' && m.paused) { if (k === '>') { speed(SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(m.playbackRate) + 1)] || 1.25); flash(m.playbackRate + 'x'); } else skip(1 / 30); } else if (k === 'Escape' && menu) closeMenu(); else done = false;
      if (done) { e.preventDefault(); e.stopPropagation(); }
    });
    host.stPlayer = { play: function () { m.play(); }, pause: function () { m.pause(); }, seek: function (t) { m.currentTime = t; }, el: m, setSpeed: speed };
    sync(); vsync(); paint();
  }

  /* video card hover preview: <a class="st-vcard" data-preview="clip.mp4">. A muted loop plays in the thumbnail while a mouse
     rests on the card. Never on touch, with reduced motion or with Save-Data; nothing loads until then. */
  function quiet() { var c = navigator.connection; return (S.reduceMotion && S.reduceMotion()) || !!(c && c.saveData); }
  function unpreview(c) { clearTimeout(c.__pv); c.__pv = 0; var v = $('.st-vpreview', c); if (v) { v.pause(); v.remove(); } }
  D.addEventListener('pointerover', function (e) {
    var c = e.target.closest && e.target.closest('.st-vcard[data-preview]'); if (!c || e.pointerType !== 'mouse' || c.__pv || $('.st-vpreview', c) || quiet()) return;
    c.__pv = setTimeout(function () {
      var th = $('.st-thumb', c); if (!th) return; var v = D.createElement('video');
      v.className = 'st-vpreview'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.src = c.getAttribute('data-preview');
      th.appendChild(v); var p = v.play(); if (p && p.catch) p.catch(function () { });
    }, 500);
  });
  D.addEventListener('pointerout', function (e) { var c = e.target.closest && e.target.closest('.st-vcard[data-preview]'); if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) unpreview(c); });
  S.player = player; hook(function (r) { $$('[data-st-player]', r).forEach(player); });
})();
