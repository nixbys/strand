/* @ds-bundle: {"format":4,"namespace":"Strand","components":[]} */
(function () {
  'use strict';
  var D = document, W = window;
  function $(s, r) { return (r || D).querySelector(s); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function emit(el, name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail })); }

  /* ---------- icons (24px grid, 1.75 stroke, round caps) ---------- */
  var ICONS = {
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    captions: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 11h3M7 15h3M13 11h4M13 15h4"/>',
    theater: '<rect x="3" y="7" width="18" height="10" rx="1.5"/>',
    pip: '<rect x="3" y="5" width="18" height="14" rx="2"/><rect x="11" y="11" width="7" height="5" rx="1" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    volume: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    'volume-x': '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
    folder: '<path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2.5h8a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    'thumb-up': '<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 2 2v3h5.2a2 2 0 0 1 2 2.3l-1 6a2 2 0 0 1-2 1.7H7"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/>',
    share: '<path d="M14 4l6 6-6 6V12c-5 0-8 1.5-10 5 .5-5 3-8.5 10-9z"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m4 18 5-5 4 4 3-3 4 4"/>',
    send: '<path d="m4 12 16-8-6 16-3-7z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    bookmark: '<path d="M7 4h10v16l-5-4-5 4z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
    cart: '<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.2"/><circle cx="16.5" cy="19" r="1.2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    phone: '<path d="M6 3h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.2"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    cursor: '<path d="m5 4 14 6-6 2-2 6z"/>',
    type: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    crop: '<path d="M6 2v16h16M2 6h16v16"/>',
    brush: '<path d="M20 4c-6 2-9 5-10 9l2 2c4-1 7-4 8-11zM9 14c-3 0-4 2-4 4s-1 2-1 2c4 1 7 0 7-3"/>',
    hand: '<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v7c0 4-2 7-6 7s-5-2-7-6l-1-2a1.5 1.5 0 0 1 3-1z"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/>',
    undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>',
    redo: '<path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.5 2 2 3.5 2s2.5-.5 3.5-2M9 9.5v.5M15 9.5v.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    flag: '<path d="M5 21V4M5 5h13l-2.5 4L18 13H5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-3 0-4-4-1.5-4S12 8 12 8zm0 0c3 0 4-4 1.5-4S12 8 12 8z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    package: '<path d="m3.5 7.5 8.5-4 8.5 4v9l-8.5 4-8.5-4zM3.5 7.5 12 12l8.5-4.5M12 12v8.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-up': '<path d="m6 15 6-6 6 6"/>',
    'chevron-left': '<path d="m15 6-6 6 6 6"/>',
    'chevron-right': '<path d="m9 6 6 6-6 6"/>',
    'chevrons-up-down': '<path d="m8 9 4-4 4 4M8 15l4 4 4-4"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
    bell: '<path d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
    graph: '<circle cx="12" cy="12" r="2"/><circle cx="5" cy="6" r="1.5"/><circle cx="19" cy="6" r="1.5"/><circle cx="5" cy="18" r="1.5"/><circle cx="19" cy="18" r="1.5"/><path d="m10.5 10.5-4-3.5M13.5 10.5l4-3.5M10.5 13.5l-4 3.5M13.5 13.5l4 3.5"/>',
    home: '<path d="m4 11 8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    command: '<path d="M9 9V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17h.01"/>',
    'alert-circle': '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5h.01"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 9-9M16 6l3 3"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
    'align-left': '<path d="M4 6h16M4 10h10M4 14h16M4 18h10"/>',
    'align-center': '<path d="M4 6h16M7 10h10M4 14h16M7 18h10"/>',
    'align-right': '<path d="M4 6h16M10 10h10M4 14h16M10 18h10"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>'
  };
  var FLIP = { 'chevron-left': 1, 'chevron-right': 1, 'arrow-right': 1, 'arrow-up-right': 1, 'log-out': 1 };
  function svg(name, cls) {
    return '<svg class="st-ico' + (FLIP[name] ? ' st-ico--flip' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }
  // Content Security Policy: templates write data-st-style, applied here through the CSSOM, so pages can use a
  // strict style-src without 'unsafe-inline'. New markup is handled by init() and by one MutationObserver.
  function styleOne(el) { el.style.cssText += ';' + el.getAttribute('data-st-style'); el.removeAttribute('data-st-style'); }
  function styles(root) {
    if (root.nodeType === 1 && root.hasAttribute('data-st-style')) styleOne(root);
    if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll('[data-st-style]'), styleOne);
  }
  // When a widget cannot load, say so in its place: what, why (only a reason that was actually detected) and what to do.
  // The rest of the page keeps working. Strand.guard(el, what, fn) runs fn and shows the notice if it throws.
  var cspSeen = false;
  D.addEventListener('securitypolicyviolation', function () { cspSeen = true; });
  function why() {
    if (cspSeen) return ['This site’s security settings (Content Security Policy) blocked something it needs.', 'The rest of the page still works. If you run this site, see the policy notes in the Strand docs.'];
    if (W.navigator && navigator.onLine === false) return ['You appear to be offline.', 'Reconnect, then reload the page.'];
    return ['Something stopped it from loading.', 'Reload the page. If it keeps happening, contact the site owner.'];
  }
  function unavailable(el, what) {
    if (!el || el.__stNa) return; el.__stNa = 1;
    var r = why(), n = D.createElement('div'), t = D.createElement('strong'), p1 = D.createElement('p'), p2 = D.createElement('p'), b = D.createElement('button');
    n.className = 'st-unavailable'; n.setAttribute('role', 'status');
    t.textContent = (what || 'This part of the page') + ' can’t load here';
    p1.textContent = 'Why: ' + r[0]; p2.textContent = r[1];
    b.type = 'button'; b.className = 'st-btn st-btn--sm'; b.textContent = 'Reload'; b.addEventListener('click', function () { location.reload(); });
    n.appendChild(t); n.appendChild(p1); n.appendChild(p2); n.appendChild(b);
    el.textContent = ''; el.appendChild(n);
  }
  function guard(el, what, fn) { try { return fn(); } catch (e) { unavailable(el, what); if (W.console) console.error(e); } }
  function guarded(what, fn) { return function (el) { var a = arguments, t = this; return guard(el, what, function () { return fn.apply(t, a); }); }; }
  function icons(root) {
    $$('i[data-icon]', root).forEach(function (el) {
      var t = D.createElement('div');
      t.innerHTML = svg(el.getAttribute('data-icon'), el.className);
      var s = t.firstChild;
      if (el.style.cssText) s.style.cssText = el.style.cssText;
      el.parentNode.replaceChild(s, el);
    });
  }

  /* ---------- theme ---------- */
  // light, dark or system; the mode is remembered in this browser only (with the consent module, only after consent to preferences)
  var MQ = matchMedia('(prefers-color-scheme: dark)');
  var MODE; try { MODE = localStorage.getItem('st-scheme'); } catch (e) { }
  function themeMode() { return MODE || 'system'; }
  function setTheme(t) {
    var c = W.Strand.consent;
    if ((!c || c.allowed('preferences'))) try { localStorage.setItem('st-scheme', t); } catch (e) { }
    MODE = t;
    if (t === 'system') t = MQ.matches ? 'dark' : 'light';
    D.documentElement.setAttribute('data-theme', t);
    $$('[data-st-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(t === 'dark'));
      var ic = $('.st-ico', b);
      if (ic) ic.outerHTML = svg(t === 'dark' ? 'sun' : 'moon', ic.getAttribute('class').replace('st-ico', '').trim());
    });
    emit(D.documentElement, 'st:theme', { theme: t, mode: MODE });
  }
  function theme() { return D.documentElement.getAttribute('data-theme') || 'light'; }
  MQ.addEventListener('change', function () { if (themeMode() === 'system') setTheme('system'); });

  /* ---------- toast ---------- */
  function toast(o) {
    o = o || {};
    var box = $('.st-toasts');
    if (!box) { box = D.createElement('div'); box.className = 'st-toasts'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Notifications'); box.setAttribute('aria-live', 'polite'); D.body.appendChild(box); }
    var tone = o.tone || 'info', ms = o.duration || 4500;
    var ic = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'alert-circle' }[tone] || 'info';
    var t = D.createElement('div');
    t.className = 'st-toast'; t.setAttribute('data-tone', tone);
    t.innerHTML = svg(ic, 'st-ico--20') + '<div class="st-toast-body"><b></b><span></span></div>' +
      (o.action ? '<button class="st-btn st-btn--sm" type="button"></button>' : '') +
      '<button class="st-btn st-btn--ghost st-btn--sm st-btn--icon" type="button" aria-label="Dismiss">' + svg('x') + '</button>' +
      '<div class="st-toast-bar" data-st-style="animation-duration:' + ms + 'ms"></div>';
    $('b', t).textContent = o.title || 'Done';
    $('span', t).textContent = o.text || '';
    if (o.action) { var ab = $('.st-btn:not(.st-btn--icon)', t); ab.textContent = o.action; ab.addEventListener('click', function () { if (o.onAction) o.onAction(); close(); }); }
    var timer;
    function close() { clearTimeout(timer); t.classList.add('is-leaving'); setTimeout(function () { t.remove(); }, 200); }
    $('[aria-label="Dismiss"]', t).addEventListener('click', close);
    $('.st-toast-bar', t).addEventListener('animationend', close);
    box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    return { close: close };
  }

  /* ---------- dialogs ---------- */
  function open(sel) { var d = typeof sel === 'string' ? $(sel) : sel; if (d && d.showModal && !d.open) d.showModal(); return d; }
  function close(sel) { var d = typeof sel === 'string' ? $(sel) : sel; if (d && d.open) d.close(); }

  /* ---------- popover polyfill (Safari < 17, Chrome < 114, Firefox < 125) ---------- */
  if (!('popover' in HTMLElement.prototype)) {
    D.documentElement.classList.add('st-no-popover');
    var openPops = [];
    var setPop = function (p, on) {
      if (on === p.hasAttribute('data-popover-open')) return;
      if (on) { p.setAttribute('data-popover-open', ''); openPops.push(p); } else { p.removeAttribute('data-popover-open'); openPops = openPops.filter(function (x) { return x !== p; }); }
      var ev = new Event('toggle', { bubbles: false }); ev.newState = on ? 'open' : 'closed'; ev.oldState = on ? 'closed' : 'open'; p.dispatchEvent(ev);
    };
    HTMLElement.prototype.showPopover = function () { openPops.slice().forEach(function (o) { if (!o.contains(this)) setPop(o, false); }, this); setPop(this, true); };
    HTMLElement.prototype.hidePopover = function () { setPop(this, false); };
    HTMLElement.prototype.togglePopover = function () { setPop(this, !this.hasAttribute('data-popover-open')); };
    D.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[popovertarget]');
      if (t) { var p = D.getElementById(t.getAttribute('popovertarget')); if (p) { e.preventDefault(); var a = t.getAttribute('popovertargetaction'); if (a === 'show') p.showPopover(); else if (a === 'hide') p.hidePopover(); else p.togglePopover(); } return; }
      openPops.slice().forEach(function (o) { if (!o.contains(e.target)) setPop(o, false); });
    }, true);
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openPops.length) { var o = openPops[openPops.length - 1]; setPop(o, false); var tr = trigOf(o); if (tr) tr.focus(); } });
  }

  /* ---------- popovers & menus ---------- */
  D.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[popovertarget]'), p = t && D.getElementById(t.getAttribute('popovertarget')); if (p) p.__stTrig = t; }, true);
  function trigOf(p) { return p.__stTrig || $('[popovertarget="' + p.id + '"]'); }
  function place(pop, trig) {
    var r = trig.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = W.innerWidth, vh = W.innerHeight;
    var end = (pop.getAttribute('data-align') === 'end') !== (getComputedStyle(trig).direction === 'rtl');
    var left = end ? r.right - pw : r.left;
    var top = r.bottom + 6;
    if (top + ph > vh - 8 && r.top - ph - 6 > 8) top = r.top - ph - 6;
    left = Math.max(8, Math.min(left, vw - pw - 8));
    pop.style.top = top + 'px'; pop.style.left = left + 'px';
  }
  function follow(p, trig) {
    var raf = 0;
    function check() {
      raf = 0; var open = p.hasAttribute('data-popover-open'); try { open = open || p.matches(':popover-open'); } catch (x) { } if (!open) return stop();
      var r = trig.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, at = D.elementFromPoint(x, y);
      if (r.bottom < 0 || r.top > W.innerHeight || (at && !trig.contains(at) && !p.contains(at))) { stop(); if (p.hidePopover) p.hidePopover(); return; }
      place(p, trig);
    }
    function on() { if (!raf) raf = W.requestAnimationFrame(check); }
    function stop() { W.removeEventListener('scroll', on, true); W.removeEventListener('resize', on); }
    W.addEventListener('scroll', on, { capture: true, passive: true }); W.addEventListener('resize', on);
    p.addEventListener('toggle', function t(e) { if (e.newState === 'closed') { stop(); p.removeEventListener('toggle', t); } });
  }
  D.addEventListener('toggle', function (e) {
    var p = e.target;
    if (!p.classList || !(p.classList.contains('st-menu') || p.classList.contains('st-pop'))) return;
    var trig = trigOf(p);
    if (e.newState === 'open') {
      if (trig) { place(p, trig); trig.setAttribute('aria-expanded', 'true'); follow(p, trig); }
      var first = $('.st-menu-item', p); if (first && p.classList.contains('st-menu')) first.focus();
    } else if (trig) trig.setAttribute('aria-expanded', 'false');
  }, true);

  /* ---------- combobox / select ---------- */
  function initCombos(root) {
    $$('[data-st-combo]', root).forEach(function (host) {
      if (host.getAttribute('data-st-ready')) return; host.setAttribute('data-st-ready', '1');
      var mode = host.getAttribute('data-st-combo') || 'select';
      var opts = JSON.parse(host.getAttribute('data-options') || '[]').map(function (o) { return typeof o === 'string' ? { value: o, label: o } : o; });
      var id = host.id || 'stc' + Math.random().toString(36).slice(2, 7);
      host.classList.add('st-combo');
      var input = D.createElement('input');
      input.className = 'st-input'; input.setAttribute('role', 'combobox'); input.setAttribute('aria-expanded', 'false'); input.setAttribute('aria-autocomplete', mode === 'search' ? 'list' : 'none'); input.setAttribute('aria-controls', id + '-list'); input.setAttribute('autocomplete', 'off');
      input.placeholder = host.getAttribute('data-placeholder') || (mode === 'search' ? 'Search...' : 'Select...');
      if (host.getAttribute('data-label')) input.setAttribute('aria-label', host.getAttribute('data-label'));
      if (mode === 'select') input.readOnly = true;
      host.innerHTML = ''; host.appendChild(input);
      var tmp = D.createElement('div'); tmp.innerHTML = svg('chevron-down'); host.appendChild(tmp.firstChild);
      var list = null, active = -1, shown = [];
      function render(q) {
        shown = opts.filter(function (o) { return !q || o.label.toLowerCase().indexOf(q.toLowerCase()) > -1; });
        if (!list) { list = D.createElement('ul'); list.className = 'st-combo-list'; list.id = id + '-list'; list.setAttribute('role', 'listbox'); host.appendChild(list); }
        list.innerHTML = shown.length ? shown.map(function (o, i) {
          return '<li class="st-opt" role="option" id="' + id + '-o' + i + '" data-i="' + i + '" aria-selected="' + (host.getAttribute('data-value') === o.value) + '">' + svg('check') + '<span>' + esc(o.label) + '</span>' + (o.meta ? '<small>' + esc(o.meta) + '</small>' : '') + '</li>';
        }).join('') : '<li class="st-opt-empty">No matches for "' + esc(q || '') + '"</li>';
        setActive(shown.length ? Math.max(0, shown.findIndex(function (o) { return o.value === host.getAttribute('data-value'); })) : -1);
      }
      function setActive(i) {
        active = i; $$('.st-opt', list).forEach(function (n, k) { n.classList.toggle('is-active', k === i); });
        if (i > -1) { input.setAttribute('aria-activedescendant', id + '-o' + i); var n = $('#' + id + '-o' + i, list); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
      }
      function openList() { render(mode === 'search' && input.getAttribute('data-typed') ? input.value : ''); input.setAttribute('aria-expanded', 'true'); }
      function closeList() { if (list) { list.remove(); list = null; } input.setAttribute('aria-expanded', 'false'); input.removeAttribute('data-typed'); }
      function choose(i) {
        var o = shown[i]; if (!o) return;
        host.setAttribute('data-value', o.value); input.value = o.label; closeList();
        emit(host, 'st:change', { value: o.value, label: o.label });
      }
      input.addEventListener('click', function () { if (!list) openList(); else if (mode === 'select') closeList(); });
      input.addEventListener('focus', function () { if (mode === 'search' && !list) openList(); });
      input.addEventListener('input', function () { input.setAttribute('data-typed', '1'); render(input.value); input.setAttribute('aria-expanded', 'true'); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); if (!list) openList(); else setActive(Math.min(shown.length - 1, active + 1)); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (!list) openList(); else setActive(Math.max(0, active - 1)); }
        else if (e.key === 'Home' && list) { e.preventDefault(); setActive(0); }
        else if (e.key === 'End' && list) { e.preventDefault(); setActive(shown.length - 1); }
        else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { if (list) { e.preventDefault(); choose(active); } else if (mode === 'select') { e.preventDefault(); openList(); } }
        else if (e.key === ' ' && mode === 'select') { e.preventDefault(); if (list) choose(active); else openList(); }
        else if (e.key === 'Escape' && list) { e.stopPropagation(); closeList(); }
        else if (e.key === 'Tab' && list) closeList();
      });
      host.addEventListener('mousedown', function (e) { var o = e.target.closest('.st-opt'); if (o) { e.preventDefault(); choose(+o.getAttribute('data-i')); } });
      D.addEventListener('click', function (e) { if (list && !host.contains(e.target)) closeList(); });
      if (host.getAttribute('data-value')) { var m = opts.filter(function (o) { return o.value === host.getAttribute('data-value'); })[0]; if (m) input.value = m.label; }
    });
  }

  /* ---------- calendar ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function initCals(root) {
    $$('[data-st-cal]', root).forEach(function (cal) {
      if (cal.getAttribute('data-st-ready')) return; cal.setAttribute('data-st-ready', '1');
      cal.classList.add('st-cal');
      var today = new Date(), sel = cal.getAttribute('data-value') ? parse(cal.getAttribute('data-value')) : null;
      var view = new Date((sel || today).getFullYear(), (sel || today).getMonth(), 1), focusDate = null;
      var fmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
      var dows = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
      function draw() {
        var first = new Date(view.getFullYear(), view.getMonth(), 1), start = new Date(first); start.setDate(1 - first.getDay());
        var h = '<div class="st-cal-head"><button type="button" class="st-btn st-btn--ghost st-btn--sm st-btn--icon" data-nav="-1" aria-label="Previous month">' + svg('chevron-left') + '</button><b aria-live="polite">' + fmt.format(view) + '</b><button type="button" class="st-btn st-btn--ghost st-btn--sm st-btn--icon" data-nav="1" aria-label="Next month">' + svg('chevron-right') + '</button></div><div class="st-cal-grid" role="grid" aria-label="' + fmt.format(view) + '">';
        dows.forEach(function (d) { h += '<div class="st-cal-dow" role="columnheader">' + d + '</div>'; });
        for (var i = 0; i < 42; i++) {
          var d = new Date(start); d.setDate(start.getDate() + i); var k = iso(d);
          var isSel = sel && iso(sel) === k, isToday = iso(today) === k, out = d.getMonth() !== view.getMonth();
          var tab = (focusDate ? focusDate === k : (isSel || (!sel && isToday && !out) || (!sel && !isToday && d.getDate() === 1 && !out && !(view.getMonth() === today.getMonth() && view.getFullYear() === today.getFullYear())))) ? 0 : -1;
          h += '<button type="button" class="st-cal-day" role="gridcell" data-date="' + k + '" data-out="' + out + '" tabindex="' + tab + '"' + (isSel ? ' aria-selected="true"' : '') + (isToday ? ' aria-current="date"' : '') + '>' + d.getDate() + '</button>';
        }
        cal.innerHTML = h + '</div>';
        if (focusDate) { var f = $('[data-date="' + focusDate + '"]', cal); if (f) f.focus(); focusDate = null; }
      }
      function pick(k) {
        sel = parse(k); cal.setAttribute('data-value', k);
        if (sel.getMonth() !== view.getMonth()) view = new Date(sel.getFullYear(), sel.getMonth(), 1);
        focusDate = k; draw();
        var f = cal.getAttribute('data-st-cal-for'); if (f) { var inp = $(f); if (inp) inp.value = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(sel); }
        emit(cal, 'st:change', { value: k });
      }
      cal.addEventListener('click', function (e) {
        var n = e.target.closest('[data-nav]'); if (n) { view = new Date(view.getFullYear(), view.getMonth() + +n.getAttribute('data-nav'), 1); draw(); var nb = $('[data-nav="' + n.getAttribute('data-nav') + '"]', cal); if (nb) nb.focus(); return; }
        var d = e.target.closest('[data-date]'); if (d) pick(d.getAttribute('data-date'));
      });
      cal.addEventListener('keydown', function (e) {
        var d = e.target.closest('[data-date]'); if (!d) return;
        var cur = parse(d.getAttribute('data-date')), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[key(e)];
        if (step) { e.preventDefault(); cur.setDate(cur.getDate() + step); }
        else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); cur.setMonth(cur.getMonth() + (e.key === 'PageUp' ? -1 : 1)); }
        else return;
        view = new Date(cur.getFullYear(), cur.getMonth(), 1); focusDate = iso(cur); draw();
      });
      cal.pick = pick; draw();
    });
  }

  /* ---------- table ---------- */
  function initTables(root) {
    $$('[data-st-table]', root).forEach(function (host) {
      if (host.getAttribute('data-st-ready')) return; host.setAttribute('data-st-ready', '1');
      var tb = $('tbody', host), rows = $$('tr', tb), size = +host.getAttribute('data-page-size') || 0;
      var st = { key: null, dir: 1, q: '', page: 1 };
      var all = $('[data-st-all]', host), count = $('[data-st-count]', host), bulk = $('[data-st-bulk]', host), pager = $('[data-st-pager]', host), range = $('[data-st-range]', host);
      function cell(r, i) { var c = r.children[i]; return c ? (c.getAttribute('data-v') || c.textContent.trim()) : ''; }
      function visible() { var q = st.q.toLowerCase(); return rows.filter(function (r) { return !q || r.textContent.toLowerCase().indexOf(q) > -1; }); }
      function selected() { return rows.filter(function (r) { var c = $('input[type=checkbox]', r); return c && c.checked; }); }
      function draw() {
        var vis = visible();
        if (st.key !== null) {
          var type = $$('th', host)[st.key].getAttribute('data-type') || 'text';
          vis.sort(function (a, b) { var x = cell(a, st.key), y = cell(b, st.key); if (type === 'num') return (parseFloat(x) - parseFloat(y)) * st.dir; return x.localeCompare(y, undefined, { numeric: true }) * st.dir; });
          vis.forEach(function (r) { tb.appendChild(r); });
        }
        var pages = size ? Math.max(1, Math.ceil(vis.length / size)) : 1; st.page = Math.min(st.page, pages);
        rows.forEach(function (r) { r.hidden = true; });
        var from = size ? (st.page - 1) * size : 0, slice = size ? vis.slice(from, from + size) : vis;
        slice.forEach(function (r) { r.hidden = false; });
        if (range) range.textContent = vis.length ? (from + 1) + '-' + (from + slice.length) + ' of ' + vis.length : 'No results';
        if (pager) {
          var h = '<button type="button" data-p="' + (st.page - 1) + '" aria-label="Previous page"' + (st.page === 1 ? ' disabled' : '') + '>' + svg('chevron-left') + '</button>';
          for (var i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === st.page ? ' aria-current="page"' : '') + '>' + i + '</button>';
          pager.innerHTML = h + '<button type="button" data-p="' + (st.page + 1) + '" aria-label="Next page"' + (st.page === pages ? ' disabled' : '') + '>' + svg('chevron-right') + '</button>';
        }
        sync();
      }
      function sync() {
        var s = selected(), vis = visible().filter(function (r) { return !r.hidden; });
        rows.forEach(function (r) { r.classList.toggle('is-selected', s.indexOf(r) > -1); });
        if (all) { var n = vis.filter(function (r) { return s.indexOf(r) > -1; }).length; all.checked = vis.length > 0 && n === vis.length; all.indeterminate = n > 0 && n < vis.length; }
        if (count) count.textContent = s.length;
        if (bulk) bulk.hidden = s.length === 0;
        emit(host, 'st:select', { rows: s });
      }
      host.addEventListener('click', function (e) {
        var th = e.target.closest('th[data-sort]');
        if (th) { var i = $$('th', host).indexOf(th); st.dir = st.key === i ? -st.dir : 1; st.key = i; $$('th', host).forEach(function (t) { t.removeAttribute('aria-sort'); }); th.setAttribute('aria-sort', st.dir === 1 ? 'ascending' : 'descending'); draw(); return; }
        var p = e.target.closest('[data-p]'); if (p && !p.disabled) { st.page = +p.getAttribute('data-p'); draw(); return; }
        var tr = e.target.closest('tbody tr');
        if (tr && !e.target.closest('input, button, a, label')) emit(host, 'st:row', { row: tr });
      });
      host.addEventListener('change', function (e) {
        if (e.target === all) { visible().filter(function (r) { return !r.hidden; }).forEach(function (r) { var c = $('input[type=checkbox]', r); if (c) c.checked = all.checked; }); sync(); }
        else if (e.target.matches('tbody input[type=checkbox]')) sync();
      });
      host.addEventListener('input', function (e) { if (e.target.matches('[data-st-filter]')) { st.q = e.target.value; st.page = 1; draw(); } });
      host.stAdd = function (tr) { tb.insertBefore(tr, tb.firstChild); rows.unshift(tr); draw(); };
      host.stRows = function () { return rows; };
      host.stRefresh = function () { draw(); };
      host.stClear = function () { rows.forEach(function (r) { var c = $('input[type=checkbox]', r); if (c) c.checked = false; }); sync(); };
      host.stRemove = function () { selected().forEach(function (r) { r.remove(); rows.splice(rows.indexOf(r), 1); }); draw(); };
      draw();
    });
  }

  /* ---------- command palette ---------- */
  function cmdRun(action) {
    var p = action.split(':'), k = p[0], v = p.slice(1).join(':');
    if (k === 'theme') setTheme(v === 'toggle' ? (theme() === 'dark' ? 'light' : 'dark') : v);
    else if (k === 'toast') { var q = v.split('|'); toast({ tone: q[0], title: q[1], text: q[2] }); }
    else if (k === 'open') open(v);
    emit(D.documentElement, 'st:command', { action: action });
  }
  function initCmd(root) {
    $$('dialog.st-cmd', root).forEach(function (dlg) {
      if (dlg.getAttribute('data-st-ready')) return; dlg.setAttribute('data-st-ready', '1');
      var input = $('.st-cmd-input', dlg), items = $$('.st-cmd-item', dlg), empty = $('.st-cmd-empty', dlg), act = 0;
      function vis() { return items.filter(function (i) { return !i.hidden; }); }
      function mark(n) { var v = vis(); act = Math.max(0, Math.min(n, v.length - 1)); items.forEach(function (i) { i.classList.remove('is-active'); }); if (v[act]) { v[act].classList.add('is-active'); v[act].scrollIntoView({ block: 'nearest' }); } }
      function filter() {
        var q = input.value.toLowerCase().replace(/\s+/g, '');
        items.forEach(function (i) { var t = i.textContent.toLowerCase().replace(/\s+/g, ''), j = 0; for (var c = 0; c < t.length && j < q.length; c++) if (t[c] === q[j]) j++; i.hidden = j < q.length; });
        $$('.st-menu-label', dlg).forEach(function (g) { var n = g.nextElementSibling, any = false; while (n && !n.classList.contains('st-menu-label')) { if (!n.hidden) any = true; n = n.nextElementSibling; } g.hidden = !any; });
        if (empty) empty.hidden = vis().length > 0; mark(0);
      }
      input.addEventListener('input', filter);
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); mark(act + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); mark(act - 1); }
        else if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); var a = vis()[act]; if (a) a.click(); }
      });
      dlg.addEventListener('click', function (e) { var it = e.target.closest('.st-cmd-item'); if (it) { dlg.close(); cmdRun(it.getAttribute('data-action') || ''); } });
      dlg.addEventListener('close', function () { input.value = ''; filter(); });
      dlg.stOpen = function () { dlg.showModal(); input.value = ''; filter(); input.focus(); };
      filter();
    });
  }

  /* ---------- charts ---------- */
  var DASH = ['', '7 4', '2 4', '10 3 2 3', '', '7 4'];
  function hueOf(s, i) { return s.hue || 'var(--hue-' + ((i % 6) + 1) + ')'; }
  function tip(el) { var t = $('.st-chart-tip', el); if (!t) { t = D.createElement('div'); t.className = 'st-chart-tip'; t.hidden = true; el.appendChild(t); } return t; }
  function legend(el, o, redraw) {
    var lg = D.createElement('div'); lg.className = 'st-legend';
    o.series.forEach(function (s, i) {
      var b = D.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(!s.off)); b.style.setProperty('--h', hueOf(s, i));
      b.innerHTML = '<i></i>' + esc(s.name); b.addEventListener('click', function () { s.off = !s.off; b.setAttribute('aria-pressed', String(!s.off)); redraw(); }); lg.appendChild(b);
    });
    el.appendChild(lg);
  }
  // Draw at the real width so 12px labels stay 12px on phones; redraw when the width changes
  function fit(el, draw) { var last = Math.round(el.clientWidth); if (W.ResizeObserver) new ResizeObserver(function () { var w = Math.round(el.clientWidth); if (w && w !== last) { last = w; draw(); } }).observe(el); }
  function wide(el) { return Math.max(200, Math.round(el.clientWidth) || 640); }
  // the top of the axis is four round steps (0, 10, 20, 30, 40), not the max split in four
  function niceMax(v) { var s = (v || 1) / 4, p = Math.pow(10, Math.floor(Math.log10(s))), n = s / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p * 4; }
  function line(el, o) {
    el.classList.add('st-chart'); el.innerHTML = '';
    var W_, H_ = o.height || 260, m = { l: 40, r: 16, t: 12, b: 28 }, iw, ih = H_ - m.t - m.b;
    var host = D.createElement('div'); el.appendChild(host); var tp = tip(el);
    function draw() {
      W_ = wide(el); iw = W_ - m.l - m.r;
      var act = o.series.filter(function (s) { return !s.off; });
      var max = o.max || niceMax(Math.max.apply(null, act.length ? act.map(function (s) { return Math.max.apply(null, s.values); }) : [1]) * 1.05);
      var n = o.labels.length, x = function (i) { return m.l + (n === 1 ? iw / 2 : iw * i / (n - 1)); }, y = function (v) { return m.t + ih - ih * v / max; };
      var h = '<svg viewBox="0 0 ' + W_ + ' ' + H_ + '" role="img" aria-label="' + esc(o.title || 'Line chart') + '">';
      for (var g = 0; g <= 4; g++) { var gv = max * g / 4; h += '<line class="grid" x1="' + m.l + '" x2="' + (W_ - m.r) + '" y1="' + y(gv) + '" y2="' + y(gv) + '"/><text x="' + (m.l - 8) + '" y="' + (y(gv) + 4) + '" text-anchor="end">' + Math.round(gv) + (o.unit || '') + '</text>'; }
      var room = Math.max(2, Math.floor(iw / 56)); o.labels.forEach(function (l, i) { if (n <= room || i % Math.ceil(n / room) === 0) h += '<text x="' + x(i) + '" y="' + (H_ - 8) + '" text-anchor="middle">' + esc(l) + '</text>'; });
      o.series.forEach(function (s, i) {
        if (s.off) return; var c = hueOf(s, i);
        var pts = s.values.map(function (v, k) { return x(k) + ',' + y(v); });
        if (act.length === 1) h += '<polygon class="area" data-st-style="fill:' + c + '" points="' + x(0) + ',' + y(0) + ' ' + pts.join(' ') + ' ' + x(n - 1) + ',' + y(0) + '"/>';
        h += '<polyline class="ser" data-st-style="stroke:' + c + '"' + (DASH[i] ? ' stroke-dasharray="' + DASH[i] + '"' : '') + ' points="' + pts.join(' ') + '"/>';
      });
      h += '<line class="cross" y1="' + m.t + '" y2="' + (m.t + ih) + '" data-st-style="display:none"/><g class="dots"></g><rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '"/></svg>';
      host.innerHTML = h;
      var hit = $('.hit', host), cr = $('.cross', host), dots = $('.dots', host), svgEl = $('svg', host);
      function move(ev) {
        var r = svgEl.getBoundingClientRect(), px = (ev.clientX - r.left) * W_ / r.width, i = Math.max(0, Math.min(n - 1, Math.round((px - m.l) / iw * (n - 1))));
        cr.style.display = ''; cr.setAttribute('x1', x(i)); cr.setAttribute('x2', x(i));
        dots.innerHTML = act.map(function (s) { var k = o.series.indexOf(s); return '<circle class="dot" r="4" cx="' + x(i) + '" cy="' + y(s.values[i]) + '" data-st-style="stroke:' + hueOf(s, k) + '"/>'; }).join('');
        tp.hidden = false; tp.innerHTML = '<b>' + esc(o.labels[i]) + '</b>' + act.map(function (s) { var k = o.series.indexOf(s); return '<div><i data-st-style="background:' + hueOf(s, k) + '"></i>' + esc(s.name) + ': <b data-st-style="display:inline">' + s.values[i] + (o.unit || '') + '</b></div>'; }).join('');
        var er = el.getBoundingClientRect(); tp.style.left = (ev.clientX - er.left) + 'px'; tp.style.top = (ev.clientY - er.top) + 'px';
      }
      hit.addEventListener('mousemove', move); hit.addEventListener('mouseleave', function () { cr.style.display = 'none'; dots.innerHTML = ''; tp.hidden = true; });
    }
    legend(el, o, draw); draw(); fit(el, draw);
  }
  function bar(el, o) {
    el.classList.add('st-chart'); el.innerHTML = '';
    var W_, H_ = o.height || 260, m = { l: 40, r: 16, t: 12, b: 28 }, iw, ih = H_ - m.t - m.b;
    var host = D.createElement('div'); el.appendChild(host); var tp = tip(el);
    function draw() {
      W_ = wide(el); iw = W_ - m.l - m.r;
      var act = o.series.filter(function (s) { return !s.off; });
      var max = o.max || niceMax(Math.max.apply(null, act.length ? act.map(function (s) { return Math.max.apply(null, s.values); }) : [1]) * 1.05);
      var n = o.labels.length, gw = iw / n, bw = Math.min(28, (gw * .7) / Math.max(1, act.length)), y = function (v) { return m.t + ih - ih * v / max; };
      var h = '<svg viewBox="0 0 ' + W_ + ' ' + H_ + '" role="img" aria-label="' + esc(o.title || 'Bar chart') + '">';
      for (var g = 0; g <= 4; g++) { var gv = max * g / 4; h += '<line class="grid" x1="' + m.l + '" x2="' + (W_ - m.r) + '" y1="' + y(gv) + '" y2="' + y(gv) + '"/><text x="' + (m.l - 8) + '" y="' + (y(gv) + 4) + '" text-anchor="end">' + Math.round(gv) + (o.unit || '') + '</text>'; }
      o.labels.forEach(function (l, i) {
        var cx = m.l + gw * i + gw / 2, x0 = cx - bw * act.length / 2;
        if (i % Math.ceil(56 / gw) === 0) h += '<text x="' + cx + '" y="' + (H_ - 8) + '" text-anchor="middle">' + esc(l) + '</text>';
        act.forEach(function (s, k) { var si = o.series.indexOf(s), v = s.values[i], bh = ih * v / max; h += '<path class="bar" data-i="' + i + '" data-s="' + si + '" data-st-style="fill:' + hueOf(s, si) + '" d="M' + (x0 + k * bw) + ' ' + (y(0)) + 'v' + (-bh + 4) + 'a4 4 0 0 1 4 -4h' + (bw - 10) + 'a4 4 0 0 1 4 4v' + (bh - 4) + 'z"/>'; });
      });
      host.innerHTML = h + '</svg>';
      $$('.bar', host).forEach(function (b) {
        b.addEventListener('mousemove', function (ev) { var s = o.series[+b.getAttribute('data-s')], i = +b.getAttribute('data-i'); tp.hidden = false; tp.innerHTML = '<b>' + esc(o.labels[i]) + '</b><i data-st-style="background:' + hueOf(s, +b.getAttribute('data-s')) + '"></i>' + esc(s.name) + ': <b data-st-style="display:inline">' + s.values[i] + (o.unit || '') + '</b>'; var er = el.getBoundingClientRect(); tp.style.left = (ev.clientX - er.left) + 'px'; tp.style.top = (ev.clientY - er.top) + 'px'; });
        b.addEventListener('mouseleave', function () { tp.hidden = true; });
      });
    }
    legend(el, o, draw); draw(); fit(el, draw);
  }
  function radar(el, o) {
    el.classList.add('st-chart'); el.innerHTML = '';
    var S = 360, cx = S / 2, cy = S / 2, R = 120, n = o.axes.length, max = o.max || 100;
    var host = D.createElement('div'); el.appendChild(host); var tp = tip(el);
    function pt(i, v) { var a = -Math.PI / 2 + 2 * Math.PI * i / n, r = R * v / max; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    function draw() {
      var h = '<svg viewBox="0 0 ' + S + ' ' + S + '" role="img" aria-label="' + esc((o.title || 'Radar chart') + ': ' + o.series.map(function (s) { return s.name + ' - ' + o.axes.map(function (a, i) { return a + ' ' + s.values[i]; }).join(', '); }).join('; ')) + '">';
      for (var r = 1; r <= 5; r++) h += '<polygon class="ring" points="' + o.axes.map(function (a, i) { return pt(i, max * r / 5).join(','); }).join(' ') + '"/>';
      o.axes.forEach(function (a, i) { var p = pt(i, max), q = pt(i, max * 1.2); h += '<line class="spoke" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/><text x="' + q[0] + '" y="' + (q[1] + 4) + '" text-anchor="' + (Math.abs(q[0] - cx) < 8 ? 'middle' : q[0] > cx ? 'start' : 'end') + '">' + esc(a) + '</text>'; });
      o.series.forEach(function (s, k) { if (s.off) return; var c = hueOf(s, k); h += '<polygon class="poly" data-st-style="stroke:' + c + ';fill:' + c + '" points="' + s.values.map(function (v, i) { return pt(i, v).join(','); }).join(' ') + '"/>'; });
      o.series.forEach(function (s, k) { if (s.off) return; var c = hueOf(s, k); s.values.forEach(function (v, i) { var p = pt(i, v); h += '<circle class="vtx" tabindex="0" r="4" cx="' + p[0] + '" cy="' + p[1] + '" data-st-style="stroke:' + c + '" data-s="' + k + '" data-i="' + i + '" aria-label="' + esc(s.name + ', ' + o.axes[i] + ': ' + v) + '"/>'; }); });
      host.innerHTML = h + '</svg>';
      function show(v, ev) { var s = o.series[+v.getAttribute('data-s')], i = +v.getAttribute('data-i'); tp.hidden = false; tp.innerHTML = '<b>' + esc(o.axes[i]) + '</b><i data-st-style="background:' + hueOf(s, +v.getAttribute('data-s')) + '"></i>' + esc(s.name) + ': <b data-st-style="display:inline">' + s.values[i] + '</b>'; var er = el.getBoundingClientRect(), vr = v.getBoundingClientRect(); tp.style.left = ((ev && ev.clientX ? ev.clientX : vr.left + 4) - er.left) + 'px'; tp.style.top = ((ev && ev.clientY ? ev.clientY : vr.top + 4) - er.top) + 'px'; emit(el, 'st:axis', { axis: o.axes[i], value: s.values[i], series: s.name }); }
      $$('.vtx', host).forEach(function (v) { v.addEventListener('mousemove', function (ev) { show(v, ev); }); v.addEventListener('focus', function () { show(v); }); v.addEventListener('mouseleave', function () { tp.hidden = true; }); v.addEventListener('blur', function () { tp.hidden = true; }); });
    }
    legend(el, o, draw); draw();
  }

  /* ---------- misc behaviours ---------- */
  function copyText(btn) {
    var src = $(btn.getAttribute('data-st-copy')); if (!src) return;
    var txt = src.textContent.replace(/\s+$/, '');
    function done() { var old = btn.innerHTML; btn.innerHTML = svg('check') + 'Copied'; btn.setAttribute('data-copied', '1'); setTimeout(function () { btn.innerHTML = old; btn.removeAttribute('data-copied'); }, 1600); emit(btn, 'st:copy', { text: txt }); }
    function fallback() { var t = D.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); } catch (e) { } t.remove(); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  }
  function progress(el, v) { el.style.setProperty('--v', v + '%'); el.setAttribute('aria-valuenow', v); }
  function fillSlider(s) { var p = (s.value - s.min) / (s.max - s.min) * 100; s.style.setProperty('--st-fill', p + '%'); var out = s.getAttribute('data-out'); if (out) { var o = $(out); if (o) o.textContent = s.value; } }
  // quiet: re-check while typing, without moving focus
  function desc(f, id, on) { var l = (f.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== id; }); if (on) l.push(id); if (l.length) f.setAttribute('aria-describedby', l.join(' ')); else f.removeAttribute('aria-describedby'); }
  // show msg in the error box, made after 'at' when there is none yet
  function showErr(err, msg, id, at) {
    if (!err) { err = D.createElement('div'); err.className = 'st-error'; err.id = id; at.after(err); }
    err.innerHTML = svg('alert-circle') + '<span></span>'; $('span', err).textContent = msg; return err;
  }
  function validate(form, quiet) {
    var first = null, ok = true, errs = [];
    $$('input, textarea, select', form).forEach(function (f) {   // a lone required checkbox or a select counts too
      var c = f.type === 'checkbox';
      if (f.type === 'radio' || c && !f.required || f.type === 'hidden' || f.readOnly) return;
      var lab = f.id && $('label[for="' + f.id + '"]', form), name = lab ? lab.textContent.trim().replace(/\*$/, '') : (f.name || 'this field'), msg = '', v = f.value.trim();
      if (f.required && (c ? !f.checked : !v)) msg = c ? f.getAttribute('data-error') || 'Select this to continue.' : (f.tagName == 'SELECT' ? 'Choose ' : 'Enter ') + name.toLowerCase() + '.';
      else if (v && f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'Enter a valid email address.';
      else if (v && f.minLength > 0 && v.length < f.minLength) msg = 'Use at least ' + f.minLength + ' characters.';
      else if (v && (f.validity.rangeUnderflow || f.validity.rangeOverflow)) msg = f.getAttribute('data-error') || 'Enter ' + (f.validity.rangeUnderflow ? 'a later ' : 'an earlier ') + name.toLowerCase() + '.';
      else if (f.validity.customError) msg = f.validationMessage;
      else if (v && f.pattern && !new RegExp('^(?:' + f.pattern + ')$').test(v)) msg = f.getAttribute('data-error') || 'Check the format of ' + name.toLowerCase() + '.';
      var box = f.closest('.st-field'), lab = !box && (f.closest('label') || f), err = box ? $('.st-error', box) : lab.nextElementSibling;
      if (err && !err.matches('.st-error')) err = null;
      if (msg) {
        ok = false; first = first || f; f.setAttribute('aria-invalid', 'true'); errs.push({ f: f, msg: msg });
        var at = lab || f; while (box && at.parentNode !== box) at = at.parentNode;
        desc(f, showErr(err, msg, (f.id || 'f') + '-err', at).id, 1);
      } else { f.removeAttribute('aria-invalid'); if (err) { desc(f, err.id, 0); err.remove(); } }
    });
    $$('fieldset[data-st-required], fieldset:has(input[type=radio][required])', form).forEach(function (g) {   // a group needs one choice
      var f = $('input', g), err = $('.st-error', g), msg = g.getAttribute('data-error') || 'Select an option.';
      if (f && !$('input:checked', g)) {
        ok = false; first = first || f; errs.push({ f: f, msg: msg }); g.setAttribute('data-invalid', '');
        desc(g, showErr(err, msg, (f.id || 'g') + '-err', $('.st-help', g) || $('legend', g)).id, 1);
      } else if (err) { g.removeAttribute('data-invalid'); desc(g, err.id, 0); err.remove(); }
    });
    var sum = $('.st-error-summary', form) || (form.getAttribute('data-st-error-summary') && $(form.getAttribute('data-st-error-summary')));
    if (sum) errorSummary(sum, errs);
    if (!quiet) { if (sum && errs.length) sum.focus(); else if (first) first.focus(); }
    return ok;
  }
  // Lists every problem as a link to its field, so people with screen readers or magnifiers find them all
  function errorSummary(box, errs) {
    box.hidden = !errs.length; if (!errs.length) return;
    box.tabIndex = -1;
    var h = D.createElement('h2'), ul = D.createElement('ul');
    h.className = 'st-error-summary-title'; h.id = (box.id || 'st-errors') + '-title'; h.textContent = box.getAttribute('data-title') || 'There is a problem';
    errs.forEach(function (x, i) {
      if (!x.f.id) x.f.id = 'st-field-' + i;
      var li = D.createElement('li'), a = D.createElement('a'); a.href = '#' + x.f.id; a.textContent = x.msg; li.appendChild(a); ul.appendChild(li);
    });
    box.replaceChildren(h, ul); box.setAttribute('aria-labelledby', h.id);
  }

  function init(root) {
    root = root || D;
    styles(root); icons(root); initCombos(root);
    try { initCals(root); } catch (e) { $$('[data-st-cal]', root).forEach(function (c) { if (!c.children.length) unavailable(c, 'Calendar'); }); if (W.console) console.error(e); }
    initTables(root); initCmd(root);
    $$('input.st-slider', root).forEach(fillSlider);
  }

  /* ---------- delegated events (bound once) ---------- */
  if (!W.__stBound) {
    W.__stBound = true;
    D.addEventListener('click', function (e) {
      var t = e.target, el;
      if ((el = t.closest('[data-st-open]'))) { var d = $(el.getAttribute('data-st-open')); if (d) { if (d.stOpen) d.stOpen(); else open(d); } }
      if ((el = t.closest('[data-st-close]'))) { var dd = el.closest('dialog'); if (dd) dd.close(); }
      if (t.tagName === 'DIALOG' && t.open) { var r = t.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) t.close(); }   // a click on the backdrop closes
      if ((el = t.closest('[data-st-theme-toggle]'))) setTheme(theme() === 'dark' ? 'light' : 'dark');
      if ((el = t.closest('[data-st-toast]'))) { var p = el.getAttribute('data-st-toast').split('|'); toast({ tone: p[0], title: p[1], text: p[2], action: p[3] }); }
      if ((el = t.closest('[data-st-copy]'))) copyText(el);
      if ((el = t.closest('.st-error-summary a[href^="#"]'))) { var fld = D.getElementById(el.getAttribute('href').slice(1)); if (fld) { e.preventDefault(); var lb = $('label[for="' + fld.id + '"]') || fld; lb.scrollIntoView({ block: 'center' }); fld.focus({ preventScroll: true }); } }
      if ((el = t.closest('[data-st-collapse]'))) { var sd = el.closest('.st-side') || $('.st-side'); if (sd) sd.setAttribute('data-collapsed', String(sd.getAttribute('data-collapsed') !== 'true')); }
      if ((el = t.closest('[role="tab"]')) && el.closest('[data-st-tabs]')) selectTab(el);
      if ((el = t.closest('.st-seg > button')) && el.closest('.st-seg').getAttribute('data-st-seg') !== null) { $$('button', el.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); }); emit(el.parentNode, 'st:change', { value: el.getAttribute('data-value') || el.textContent.trim() }); }
      if ((el = t.closest('[data-st-mega]'))) { var pn = $('#' + el.getAttribute('aria-controls')); if (pn) { var o = pn.hidden; closeMegas(); pn.hidden = !o; el.setAttribute('aria-expanded', String(o)); } }
      else if (!t.closest('.st-mega')) closeMegas();
      if ((el = t.closest('.st-menu-item')) && el.closest('.st-menu')) { var m = el.closest('.st-menu'); try { m.hidePopover(); } catch (x) { } emit(m, 'st:select', { value: el.getAttribute('data-value') || el.textContent.trim() }); }
    });
    D.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { var c = $('dialog.st-cmd'); if (c && c.stOpen) { e.preventDefault(); c.open ? c.close() : c.stOpen(); } }
      if (e.key === 'Escape') { $$('[data-tip]:hover').concat(D.activeElement && D.activeElement.closest ? [D.activeElement.closest('[data-tip]')] : []).forEach(function (el) { if (el) el.setAttribute('data-tip-off', ''); });
        var mg = $$('.st-mega').filter(function (m) { return !m.hidden; })[0]; if (mg) { closeMegas(); var tr = $('[data-st-mega]'); if (tr) tr.focus(); } }
      var tab = e.target.closest && e.target.closest('[role="tab"]');
      if (tab && tab.closest('[data-st-tabs]')) {
        var tabs = $$('[role="tab"]', tab.closest('[role="tablist"]')), i = tabs.indexOf(tab), n = null;
        var k = key(e); if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length]; else if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length]; else if (e.key === 'Home') n = tabs[0]; else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); n.focus(); selectTab(n); }
      }
      var mi = e.target.closest && e.target.closest('.st-menu');
      if (mi && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); var its = $$('.st-menu-item', mi), j = its.indexOf(D.activeElement); its[(j + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length].focus(); }
    });
    ['mouseout', 'focusout'].forEach(function (n) { D.addEventListener(n, function (e) { var el = e.target.closest && e.target.closest('[data-tip-off]'); if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) el.removeAttribute('data-tip-off'); }); });
    D.addEventListener('submit', function (e) {
      var f = e.target; if (f.hasAttribute && f.hasAttribute('data-st-validate')) { e.preventDefault(); f.setAttribute('data-st-tried', '1'); if (validate(f)) emit(f, 'st:valid', {}); }
    });
    D.addEventListener('input', function (e) {
      if (e.target.matches && e.target.matches('input.st-slider')) fillSlider(e.target);
      var f = e.target.form; if (f && f.getAttribute && f.getAttribute('data-st-tried') && (e.target.hasAttribute('aria-invalid') || e.target.closest('[data-invalid]'))) validate(f, true);
    });
  }
  function selectTab(tab) {
    var list = tab.closest('[role="tablist"]');
    $$('[role="tab"]', list).forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; var p = $('#' + t.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    emit(list, 'st:change', { value: tab.id || tab.textContent.trim() });
  }
  function closeMegas() { $$('.st-mega').forEach(function (m) { m.hidden = true; }); $$('[data-st-mega]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }

  function watchStyles() { if (W.MutationObserver && !D.__stStyles) { D.__stStyles = true; new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) styles(n); }); }); }).observe(D.documentElement, { childList: true, subtree: true }); } }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { init(); watchStyles(); }); else { init(); watchStyles(); }

  W.Strand = { u: { $: $, $$: $$, emit: emit, esc: esc }, init: init, validate: validate, toast: toast, open: open, close: close, setTheme: setTheme, theme: theme, themeMode: themeMode, line: guarded('Chart', line), bar: guarded('Chart', bar), radar: guarded('Chart', radar), unavailable: unavailable, guard: guard, progress: progress, icon: svg, icons: Object.keys(ICONS), addIcons: function (m) { Object.assign(ICONS, m); } };
})();

/* ===== Strand core: layout, navigation and site behaviours ===== */
(function () {
  'use strict';
  var U = window.Strand.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  var D = document, W = window;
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
      if (tg) { var tw = tg.closest('.st-tags'); tg.closest('.st-tag').remove(); if (tw) $('input', tw).focus(); return; }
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
        var cc = $('[data-st-ccount]', post); if (cc) { var n = (parseInt(cc.textContent, 10) || 0) + 1, w = cc.nextSibling; cc.textContent = n; if (w && w.data) w.data = w.data.replace(/s?$/, n > 1 ? 's' : ''); }   // the word after the count: 1 comment, 2 comments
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
