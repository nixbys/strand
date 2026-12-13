
/* ===== Strand v3b behaviours: media player, hotkeys, OTP, strength, lightbox ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function ic(n) { return S.icon(n); }
  function fmt(t) { if (!isFinite(t)) return '0:00'; t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- hotkeys ---------- */
  var HK = { list: [], seq: '', seqT: 0, enabled: true };
  try { HK.enabled = localStorage.getItem('st-hotkeys') !== 'off'; } catch (e) { }
  function norm(k) { return k.toLowerCase().replace(/\s+/g, ' ').replace('ctrl', 'mod').replace('cmd', 'mod').replace('meta', 'mod'); }
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !/^(checkbox|radio|button|range)$/.test(t.type || '')); }
  function pretty(k) { var mac = /Mac|iPhone|iPad/.test(navigator.platform); return k.split(' ').map(function (c) { return c.split('+').map(function (p) { return p === 'mod' ? (mac ? '⌘' : 'Ctrl') : p === 'shift' ? 'Shift' : p === 'alt' ? (mac ? '⌥' : 'Alt') : p === 'esc' ? 'Esc' : p.length === 1 ? p.toUpperCase() : p[0].toUpperCase() + p.slice(1); }); }); }
  function kbd(k) { return '<span class="st-keys">' + pretty(k).map(function (c, i) { return (i ? '<span>then</span>' : '') + c.map(function (p) { return '<kbd class="st-kbd">' + esc(p) + '</kbd>'; }).join('<span>+</span>'); }).join('') + '</span>'; }
  function combo(e) { var k = e.key; if (k === ' ') k = 'space'; k = k.length === 1 ? k.toLowerCase() : k.toLowerCase().replace('arrow', '').replace('escape', 'esc'); var p = []; if (e.ctrlKey || e.metaKey) p.push('mod'); if (e.altKey) p.push('alt'); if (e.shiftKey && (k.length > 1 || p.length || /[a-z]/.test(k))) p.push('shift'); p.push(k); return p.join('+'); }
  function hint(t) { var h = D.createElement('div'); h.className = 'st-hk-hint'; h.setAttribute('role', 'status'); h.textContent = t; D.body.appendChild(h); setTimeout(function () { h.remove(); }, 1400); }
  var hotkeys = {
    register: function (o) { o.keys = norm(o.keys); HK.list.push(o); return function () { HK.list = HK.list.filter(function (x) { return x !== o; }); }; },
    enabled: function (v) { if (v === undefined) return HK.enabled; HK.enabled = !!v; try { localStorage.setItem('st-hotkeys', v ? 'on' : 'off'); } catch (e) { } emit(D, 'st:hotkeys', { enabled: HK.enabled }); },
    list: function () { return HK.list.slice(); },
    sheet: function () {
      var g = {}; HK.list.forEach(function (h) { if (h.desc) (g[h.group || 'General'] = g[h.group || 'General'] || []).push(h); });
      var html = '<div class="st-hk-sheet">' + Object.keys(g).map(function (k) { return '<div><h4>' + esc(k) + '</h4>' + g[k].map(function (h) { return '<div class="st-hk-row"><span>' + esc(h.desc) + '</span>' + kbd(h.keys) + '</div>'; }).join('') + '</div>'; }).join('') + '</div><label class="st-switch-row" style="display:flex;gap:10px;align-items:center;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)"><input type="checkbox" class="st-switch" data-st-hk-toggle ' + (HK.enabled ? 'checked' : '') + '><span>Enable single-key shortcuts<br><small class="st-muted">Modifier shortcuts such as Ctrl+K stay on.</small></span></label>';
      var dlg = $('#st-hk-dialog'); if (!dlg) { dlg = D.createElement('dialog'); dlg.id = 'st-hk-dialog'; dlg.className = 'st-modal'; dlg.setAttribute('aria-label', 'Keyboard shortcuts'); D.body.appendChild(dlg); }
      dlg.innerHTML = '<div class="st-modal-head"><h2 class="st-h3" style="margin:0">Keyboard shortcuts</h2><button class="st-btn st-btn--icon st-btn--ghost" data-st-close aria-label="Close">' + ic('x') + '</button></div><div class="st-modal-body"><label class="st-switch" style="margin-bottom:16px"><input type="checkbox" role="switch" data-st-hk-toggle' + (HK.enabled ? ' checked' : '') + '><span>Single-key shortcuts</span></label>' + html + '</div>'; if (!dlg.open) dlg.showModal();
    }
  };
  D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-st-hk-toggle]')) hotkeys.enabled(e.target.checked); });
  function syncHk() { D.querySelectorAll('[data-st-hk-toggle]').forEach(function (i) { i.checked = HK.enabled; }); }
  D.addEventListener('st:hotkeys', syncHk); if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', syncHk); else syncHk();
  D.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.isComposing) return; var c = combo(e), t = e.target, single = !/mod|alt/.test(c);
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
    if (typing(t) && (single || c === 'mod+k' && false) && c !== 'esc') return;
    if (single && !HK.enabled) return;
    if (t.closest && t.closest('[data-st-player]') && single && /^(space|k|j|l|m|f|c|t|i|left|right|up|down|[0-9]|<|>|,|\.)$/.test(c)) return;
    var now = Date.now(), seq = HK.seq && now - HK.seqT < 1200 ? HK.seq + ' ' + c : c;
    var hit = HK.list.filter(function (h) { return h.keys === seq && (!h.when || h.when()); })[0], pre = !hit && HK.list.some(function (h) { return h.keys.indexOf(seq + ' ') === 0; });
    if (!hit && seq !== c) { seq = c; hit = HK.list.filter(function (h) { return h.keys === c && (!h.when || h.when()); })[0]; pre = !hit && HK.list.some(function (h) { return h.keys.indexOf(c + ' ') === 0; }); }
    if (hit) { HK.seq = ''; if (hit.prevent !== false) e.preventDefault(); hit.run(e); if (hit.toast) hint(hit.toast); return; }
    if (pre) { HK.seq = seq; HK.seqT = now; hint(pretty(seq)[0].join('+') + ' ...'); e.preventDefault(); } else HK.seq = '';
  });
  D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-st-hk-toggle]')) hotkeys.enabled(e.target.checked); });
  function declarative(root) {
    $$('[data-st-hotkey]', root || D).forEach(function (el) {
      if (el.__hk) return; el.__hk = 1; var k = el.dataset.stHotkey; el.setAttribute('aria-keyshortcuts', k.replace(/mod/i, 'Control'));
      hotkeys.register({ keys: k, desc: el.dataset.stHotkeyLabel || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 40), group: el.dataset.stHotkeyGroup || 'Navigate', run: function () { if (el.matches('input,textarea')) el.focus(); else if (el.tagName === 'A' || el.tagName === 'BUTTON') el.click(); else el.focus(); } });
    });
  }
  /* default global set; pages can add more */
  var defaults = [
    { keys: '?', desc: 'Show keyboard shortcuts', group: 'General', run: function () { hotkeys.sheet(); } },
    { keys: 'mod+k', desc: 'Open command palette', group: 'General', run: function () { var d = $('dialog.st-cmd'); if (d && d.stOpen) d.stOpen(); } },
    { keys: '/', desc: 'Focus search', group: 'General', run: function () { var s = $('[data-st-search],input[type=search]'); if (s) s.focus(); } },
    { keys: 'shift+d', desc: 'Toggle dark theme', group: 'General', toast: 'Theme toggled', run: function () { var b = $('[data-st-theme-toggle]'); if (b) b.click(); } },
    { keys: 'esc', desc: 'Close dialog or menu', group: 'General', prevent: false, run: function () { } }
  ];
  defaults.forEach(hotkeys.register);

  /* ---------- player ---------- */
  var SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
  function player(host) {
    if (host.__pl) return; host.__pl = 1;
    var m = $('video,audio', host), audio = m.tagName === 'AUDIO', chapters = []; try { chapters = JSON.parse(host.dataset.chapters || '[]'); } catch (e) { }
    if (audio) host.classList.add('st-player--audio'); host.tabIndex = 0; host.setAttribute('role', 'group'); host.setAttribute('aria-label', host.dataset.label || (audio ? 'Audio player' : 'Video player'));
    m.removeAttribute('controls'); var tracks = m.textTracks, capOn = false, idleT, menu = null, page = 'main', dur = 0;
    for (var i = 0; i < tracks.length; i++) tracks[i].mode = 'hidden';
    var hasCap = tracks.length > 0;
    function seg() { var d = m.duration || 1, cs = chapters.length ? chapters : [[0, '']], h = ''; cs.forEach(function (c, i) { var end = cs[i + 1] ? cs[i + 1][0] : d; h += '<div class="st-pl-seg" style="--w:' + Math.max(0.001, end - c[0]) + '" data-a="' + c[0] + '" data-b="' + end + '"><i class="b"></i><i class="p"></i></div>'; }); return h; }
    var html = (audio ? '' : '<button class="st-pl-big" aria-label="Play"><span>' + ic('play') + '</span></button><div class="st-pl-flash" aria-hidden="true"></div><div class="st-pl-spin"><i></i></div><div class="st-pl-cap" aria-live="off" hidden></div>') +
      '<div class="st-pl-bar"><div class="st-pl-seek" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="st-pl-track">' + seg() + '</div><div class="st-pl-knob"></div><div class="st-pl-tip"></div></div><div class="st-pl-row"><button class="st-pl-btn" data-a="play" aria-label="Play (k)">' + ic('play') + '</button><div class="st-pl-vol"><button class="st-pl-btn" data-a="mute" aria-label="Mute (m)">' + ic('volume') + '</button><input type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume"></div><span class="st-pl-time">0:00 / 0:00</span><span class="st-spacer"></span>' +
      (audio ? '<button class="st-pl-btn" data-a="settings" aria-label="Playback speed">' + ic('settings') + '</button>' : (hasCap ? '<button class="st-pl-btn" data-a="cc" aria-label="Captions (c)" aria-pressed="false">' + ic('captions') + '</button>' : '') + '<button class="st-pl-btn" data-a="settings" aria-label="Settings" aria-haspopup="menu">' + ic('settings') + '</button>' + (document.pictureInPictureEnabled ? '<button class="st-pl-btn st-pl-pip" data-a="pip" aria-label="Mini player (i)">' + ic('pip') + '</button>' : '') + '<button class="st-pl-btn" data-a="theater" aria-label="Theater mode (t)" aria-pressed="false">' + ic('theater') + '</button><button class="st-pl-btn" data-a="fs" aria-label="Full screen (f)">' + ic('fullscreen') + '</button>') + '</div></div>';
    host.insertAdjacentHTML('beforeend', html);
    var bar = $('.st-pl-bar', host), seek = $('.st-pl-seek', host), tip = $('.st-pl-tip', host), time = $('.st-pl-time', host), vol = $('.st-pl-vol input', host), cap = $('.st-pl-cap', host), pb = $('[data-a=play]', host);
    function flash(t) { var f = $('.st-pl-flash', host); if (!f) return; f.textContent = t; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
    function paint() {
      var d = m.duration || 0, t = m.currentTime; time.textContent = fmt(t) + ' / ' + fmt(d);
      $$('.st-pl-seg', host).forEach(function (s) { var a = +s.dataset.a, b = +s.dataset.b, p = Math.max(0, Math.min(1, (t - a) / (b - a))), bu = 0; try { for (var i = 0; i < m.buffered.length; i++) if (m.buffered.start(i) <= t + .5) bu = Math.max(bu, m.buffered.end(i)); } catch (e) { } $('.p', s).style.width = p * 100 + '%'; $('.b', s).style.width = Math.max(0, Math.min(1, (bu - a) / (b - a))) * 100 + '%'; });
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
    function closeMenu() { if (menu) { menu.remove(); menu = null; } }
    function openMenu(pg) {
      page = pg || 'main'; if (!menu) { menu = D.createElement('div'); menu.className = 'st-pl-menu'; menu.setAttribute('role', 'menu'); host.appendChild(menu); }
      var h = '', ck = function (c) { return c ? ' aria-checked="true"' : ' aria-checked="false"'; };
      if (page === 'main') h = (hasCap ? '<button data-sub="cc" role="menuitem">' + ic('type') + 'Subtitles <small>' + (capOn ? 'On' : 'Off') + '</small></button>' : '') + '<button data-sub="speed" role="menuitem">' + ic('clock') + 'Playback speed <small>' + (m.playbackRate === 1 ? 'Normal' : m.playbackRate + 'x') + '</small></button>' + (audio ? '' : '<button data-sub="quality" role="menuitem">' + ic('settings') + 'Quality <small>' + (host.__q || 'Auto') + '</small></button>');
      else if (page === 'speed') h = '<div class="st-pl-title"><button class="st-pl-btn" data-back aria-label="Back" style="width:28px;height:28px">' + ic('chevron-left') + '</button>Playback speed</div>' + SPEEDS.map(function (s) { return '<button role="menuitemradio" data-speed="' + s + '"' + ck(m.playbackRate === s) + '>' + (s === 1 ? 'Normal' : s + 'x') + '</button>'; }).join('');
      else if (page === 'quality') h = '<div class="st-pl-title"><button class="st-pl-btn" data-back aria-label="Back" style="width:28px;height:28px">' + ic('chevron-left') + '</button>Quality</div>' + ['Auto', '1080p', '720p', '480p', '360p'].map(function (q) { return '<button role="menuitemradio" data-q="' + q + '"' + ck((host.__q || 'Auto') === q) + '>' + q + '</button>'; }).join('');
      else if (page === 'cc') h = '<div class="st-pl-title"><button class="st-pl-btn" data-back aria-label="Back" style="width:28px;height:28px">' + ic('chevron-left') + '</button>Subtitles</div><button role="menuitemradio" data-cc="0"' + ck(!capOn) + '>Off</button><button role="menuitemradio" data-cc="1"' + ck(capOn) + '>' + esc((tracks[0] && tracks[0].label) || 'English') + '</button>';
      menu.innerHTML = h; var f = $('button', menu); if (f && pg) f.focus();
    }
    host.addEventListener('click', function (e) {
      var t = e.target;
      if (menu && !t.closest('.st-pl-menu') && !t.closest('[data-a=settings]')) closeMenu();
      var b = t.closest('[data-a]'); if (b) { var a = b.dataset.a; if (a === 'play') toggle(); else if (a === 'mute') { m.muted = !m.muted; vsync(); } else if (a === 'cc') setCC(!capOn); else if (a === 'settings') { menu ? closeMenu() : openMenu('main'); } else if (a === 'theater') theater(); else if (a === 'fs') fs(); else if (a === 'pip') pip(); return; }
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
    seek.addEventListener('pointerup', function () { delete seek.dataset.drag; });
    seek.addEventListener('keydown', function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); skip(k === 'ArrowLeft' ? -5 : 5); } else if (k === 'Home') { e.stopPropagation(); m.currentTime = 0; } else if (k === 'End') { e.stopPropagation(); m.currentTime = m.duration; } });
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

  /* ---------- OTP, strength, reveal, lightbox ---------- */
  function otp(el) {
    if (el.__o) return; el.__o = 1; var n = +el.dataset.len || 6; if (!$('input', el)) el.innerHTML = Array.apply(null, Array(n)).map(function (_, i) { return '<input inputmode="numeric" autocomplete="' + (i ? 'off' : 'one-time-code') + '" maxlength="1" aria-label="Digit ' + (i + 1) + ' of ' + n + '">'; }).join('');
    var ins = $$('input', el); function val() { return ins.map(function (i) { return i.value; }).join(''); }
    ins.forEach(function (i, k) {
      i.addEventListener('input', function () { i.value = i.value.replace(/\D/g, '').slice(-1); if (i.value && ins[k + 1]) ins[k + 1].focus(); var v = val(); if (v.length === ins.length) emit(el, 'st:otp', { value: v }); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !i.value && ins[k - 1]) { ins[k - 1].focus(); ins[k - 1].value = ''; } else if (e.key === 'ArrowLeft' && ins[k - 1]) ins[k - 1].focus(); else if (e.key === 'ArrowRight' && ins[k + 1]) ins[k + 1].focus(); });
      i.addEventListener('paste', function (e) { var t = (e.clipboardData || W.clipboardData).getData('text').replace(/\D/g, ''); if (!t) return; e.preventDefault(); t.split('').slice(0, ins.length).forEach(function (c, j) { ins[j].value = c; }); (ins[Math.min(t.length, ins.length - 1)]).focus(); if (t.length >= ins.length) emit(el, 'st:otp', { value: t.slice(0, ins.length) }); });
    });
  }
  function score(p) { var s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p) || p.length >= 14) s++; return p ? Math.max(1, s) : 0; }
  D.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches('[data-st-strength]')) { var m = $(t.dataset.stStrength); if (m) { var s = score(t.value); m.dataset.s = s; var l = $('[data-st-strength-label]', m.parentNode); if (l) l.textContent = ['', 'Weak', 'Fair', 'Good', 'Strong'][s]; } } });
  D.addEventListener('click', function (e) {
    var r = e.target.closest('[data-st-reveal]'); if (r && r.dataset.stReveal) { var i = $(r.dataset.stReveal); if (i) { var show = i.type === 'password'; i.type = show ? 'text' : 'password'; r.setAttribute('aria-pressed', show); r.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); } return; }
    var g = e.target.closest('.st-gallery button'); if (g) { lightbox(g.closest('.st-gallery'), $$('button', g.closest('.st-gallery')).indexOf(g)); }
  });
  function lightbox(gal, idx) {
    var items = $$('button', gal), dlg = $('#st-lb'); if (!dlg) { dlg = D.createElement('dialog'); dlg.id = 'st-lb'; dlg.className = 'st-lightbox'; dlg.setAttribute('aria-label', 'Image viewer'); D.body.appendChild(dlg); }
    function draw() { var b = items[idx]; dlg.innerHTML = '<div class="st-lb-top"><span>' + (idx + 1) + ' / ' + items.length + '</span><button class="st-btn st-btn--icon st-btn--ghost" style="color:#fff" data-lb-close aria-label="Close">' + ic('x') + '</button></div><div class="st-lb-stage">' + $('.st-art', b).outerHTML + '</div><div class="st-lb-cap"><span>' + esc(b.getAttribute('aria-label') || '') + '</span></div><button class="st-btn st-btn--icon st-lb-nav" style="color:#fff" data-dir="-1" aria-label="Previous">' + ic('chevron-left') + '</button><button class="st-btn st-btn--icon st-lb-nav" style="color:#fff" data-dir="1" aria-label="Next">' + ic('chevron-right') + '</button>'; }
    dlg.onclick = function (e) { var n = e.target.closest('[data-dir]'); if (n) { idx = (idx + +n.dataset.dir + items.length) % items.length; draw(); $('[data-dir="' + n.dataset.dir + '"]', dlg).focus(); } else if (e.target.closest('[data-lb-close]') || e.target === dlg) dlg.close(); };
    dlg.onkeydown = function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { idx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length; draw(); } };
    draw(); dlg.showModal();
  }
  function init(root) { root = root || D; $$('[data-st-player]', root).forEach(player); $$('.st-otp', root).forEach(otp); declarative(root); }
  S.hotkeys = hotkeys; S.player = player; S.initExt3 = init;
  var b3 = S.init; S.init = function (r) { b3(r); init(r); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { init(); }); else init();
})();
