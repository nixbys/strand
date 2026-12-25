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

/* ===== Strand kanban module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- kanban (pointer based: mouse, touch long-press, keyboard Alt+arrows) ---------- */
  function counts(host) { $$('.st-kcol', host).forEach(function (c) { var n = $$('.st-kcard', c).length; var k = $('.st-kcol-count', c); if (k) k.textContent = n; }); }
  function kanban(host) {
    if (host.__k) return; host.__k = 1;
    $$('.st-kcard', host).forEach(function (c) { c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-roledescription', 'draggable card'); });
    var st = null, justDragged = false;
    host.addEventListener('pointerdown', function (e) {
      var card = e.target.closest('.st-kcard'); if (!card || e.target.closest('button,a,input,textarea') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch', timer = null, active = false;
      function begin(x, y) {
        active = true; var r = card.getBoundingClientRect(), g = card.cloneNode(true); g.classList.add('st-kghost'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; D.body.appendChild(g);
        card.dataset.dragging = '1'; st = { card: card, g: g, ox: x - r.left, oy: y - r.top, mark: D.createElement('div'), from: card.closest('.st-kcol') }; st.mark.className = 'st-kdrop';
      }
      function move(ev) {
        if (!active) { var d = Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy); if (touch) { if (d > 10) cancel(); return; } if (d > 5) begin(ev.clientX, ev.clientY); else return; }
        ev.preventDefault && ev.cancelable && ev.preventDefault();
        st.g.style.left = ev.clientX - st.ox + 'px'; st.g.style.top = ev.clientY - st.oy + 'px';
        var el = D.elementFromPoint(ev.clientX, ev.clientY), col = el && el.closest && el.closest('.st-kcol');
        $$('.st-kcol[data-over]', host).forEach(function (c) { if (c !== col) delete c.dataset.over; });
        if (!col || !host.contains(col)) { st.mark.remove(); return; }
        col.dataset.over = 'true'; var body = $('.st-kcol-body', col), cs = $$('.st-kcard', body).filter(function (c) { return c !== card; }), ref = null;
        for (var i = 0; i < cs.length; i++) { var b = cs[i].getBoundingClientRect(); if (ev.clientY < b.top + b.height / 2) { ref = cs[i]; break; } }
        body.insertBefore(st.mark, ref);
        var hb = host.getBoundingClientRect(); if (ev.clientX > hb.right - 40) host.scrollLeft += 14; else if (ev.clientX < hb.left + 40) host.scrollLeft -= 14;
      }
      function up() {
        clearTimeout(timer); D.removeEventListener('pointermove', move); D.removeEventListener('pointerup', up); D.removeEventListener('pointercancel', cancel); D.removeEventListener('touchmove', tm);
        if (!active || !st) return; var s = st; st = null;
        if (s.mark.parentNode) { s.mark.parentNode.insertBefore(s.card, s.mark); var col = s.card.closest('.st-kcol'); s.mark.remove(); delete s.card.dataset.dragging; s.g.remove(); $$('.st-kcol[data-over]', host).forEach(function (c) { delete c.dataset.over; }); counts(host); justDragged = true; setTimeout(function () { justDragged = false; }, 50); emit(host, 'st:move', { id: s.card.dataset.id, from: s.from.dataset.col, to: col.dataset.col, index: $$('.st-kcard', col).indexOf(s.card) }); }
        else { delete s.card.dataset.dragging; s.g.remove(); $$('.st-kcol[data-over]', host).forEach(function (c) { delete c.dataset.over; }); }
      }
      function cancel() { clearTimeout(timer); D.removeEventListener('pointermove', move); D.removeEventListener('pointerup', up); D.removeEventListener('pointercancel', cancel); D.removeEventListener('touchmove', tm); if (st) { delete st.card.dataset.dragging; st.g.remove(); st.mark.remove(); st = null; } }
      function tm(ev) { if (active && ev.cancelable) ev.preventDefault(); }
      D.addEventListener('pointermove', move); D.addEventListener('pointerup', up); D.addEventListener('pointercancel', cancel); D.addEventListener('touchmove', tm, { passive: false });
      if (touch) timer = setTimeout(function () { begin(sx, sy); if (navigator.vibrate) navigator.vibrate(8); }, 260);
    });
    host.addEventListener('click', function (e) { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);
    host.addEventListener('keydown', function (e) {
      var card = e.target.closest && e.target.closest('.st-kcard'); if (!card || !e.altKey || e.target !== card) return;
      var col = card.closest('.st-kcol'), cols = $$('.st-kcol', host), i = cols.indexOf(col), body = card.parentNode, kids = $$('.st-kcard', body), k = kids.indexOf(card), moved = false;
      var dk = key(e);
      if (dk === 'ArrowRight' && cols[i + 1]) { $('.st-kcol-body', cols[i + 1]).appendChild(card); moved = true; }
      else if (dk === 'ArrowLeft' && cols[i - 1]) { $('.st-kcol-body', cols[i - 1]).appendChild(card); moved = true; }
      else if (e.key === 'ArrowUp' && k > 0) { body.insertBefore(card, kids[k - 1]); moved = true; }
      else if (e.key === 'ArrowDown' && kids[k + 1]) { body.insertBefore(kids[k + 1], card); moved = true; }
      if (moved) { e.preventDefault(); card.focus(); counts(host); var nc = card.closest('.st-kcol'); emit(host, 'st:move', { id: card.dataset.id, from: col.dataset.col, to: nc.dataset.col, index: $$('.st-kcard', nc).indexOf(card) }); var live = $('.st-sr[data-kl]', host.parentNode) || host.parentNode.appendChild(Object.assign(D.createElement('div'), { className: 'st-sr' })); live.setAttribute('data-kl', ''); live.setAttribute('aria-live', 'polite'); live.textContent = 'Moved to ' + (($('.st-kcol-head', nc) || {}).textContent || '').replace(/\d+$/, '').trim(); }
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.st-kadd'); if (b) { var col = b.closest('.st-kcol'); var f = D.createElement('form'); f.className = 'st-kform'; f.innerHTML = '<textarea class="st-textarea" rows="2" placeholder="Card title" aria-label="Card title"></textarea><div class="st-row" data-st-style="gap:6px"><button class="st-btn st-btn--primary st-btn--sm">Add</button><button type="button" class="st-btn st-btn--ghost st-btn--sm" data-cancel>Cancel</button></div>'; b.replaceWith(f); $('textarea', f).focus(); f.__b = b; return; }
      var c = e.target.closest('[data-cancel]'); if (c) { var f2 = c.closest('form'); f2.replaceWith(f2.__b); }
    });
    host.addEventListener('submit', function (e) {
      var f = e.target.closest('.st-kform'); if (!f) return; e.preventDefault(); var t = $('textarea', f).value.trim(); if (!t) return;
      var col = f.closest('.st-kcol'), card = D.createElement('article'); card.className = 'st-kcard st-enter'; card.tabIndex = 0; card.setAttribute('role', 'button'); card.setAttribute('aria-roledescription', 'draggable card'); card.dataset.id = 'n' + (++uid); card.innerHTML = '<b>' + esc(t) + '</b>'; $('.st-kcol-body', col).appendChild(card); f.replaceWith(f.__b); counts(host); emit(host, 'st:kadd', { col: col.dataset.col, title: t, id: card.dataset.id });
    });
    host.addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target.closest('.st-kform')) { var f = e.target.closest('.st-kform'); f.replaceWith(f.__b); } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && e.target.matches('.st-kform textarea')) { e.preventDefault(); e.target.closest('form').requestSubmit(); } });
    counts(host);
  }

  S.kanban = kanban; hook(function (r) { $$('.st-kanban', r).forEach(kanban); });
})();

/* ===== Strand calendar module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- full calendar ---------- */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mins(t) { var p = (t || '0:0').split(':'); return +p[0] * 60 + +p[1]; }
  function fullCal(host, opt) {
    opt = opt || {}; var cur = opt.date ? pd(opt.date) : new Date(), view = opt.view || 'month', evs = (opt.events || []).slice(), today = iso(new Date());
    function week0(d) { var x = new Date(d); x.setDate(x.getDate() - x.getDay()); return x; }
    function evOn(day) { return evs.filter(function (e) { return e.date === day; }).sort(function (a, b) { return mins(a.start) - mins(b.start); }); }
    function chip(e) { return '<button class="st-ev" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + '" title="' + esc(e.title) + (e.start ? ' ' + esc(e.start) : '') + '">' + (e.start ? '<b data-st-style="font-weight:600">' + esc(e.start) + '</b> ' : '') + esc(e.title) + '</button>'; }
    function draw() {
      var title, body = '';
      if (view === 'month') {
        title = MON[cur.getMonth()] + ' ' + cur.getFullYear(); var f = new Date(cur.getFullYear(), cur.getMonth(), 1); f.setDate(1 - f.getDay());
        body = '<div class="st-fcal-month" role="group" aria-label="Month">' + DOW.map(function (d) { return '<div class="st-fcal-dow" aria-hidden="true">' + d + '</div>'; }).join('');
        for (var i = 0; i < 42; i++) { var d = new Date(f); d.setDate(f.getDate() + i); var k = iso(d), es = evOn(k); body += '<div class="st-fcal-cell" data-d="' + k + '" data-out="' + (d.getMonth() !== cur.getMonth()) + '" data-today="' + (k === today) + '"><span class="st-fcal-num">' + d.getDate() + '</span>' + es.slice(0, 3).map(chip).join('') + (es.length > 3 ? '<span class="st-fcal-more">+' + (es.length - 3) + ' more</span>' : '') + '</div>'; }
        body += '</div>';
      } else if (view === 'week') {
        var w = week0(cur), e2 = new Date(w); e2.setDate(w.getDate() + 6); title = MON[w.getMonth()].slice(0, 3) + ' ' + w.getDate() + ' - ' + MON[e2.getMonth()].slice(0, 3) + ' ' + e2.getDate() + ', ' + e2.getFullYear();
        body = '<div class="st-fcal-week"><div class="st-fcal-dow"></div>';
        for (var j = 0; j < 7; j++) { var dd = new Date(w); dd.setDate(w.getDate() + j); body += '<div class="st-fcal-dow" data-st-style="text-align:center">' + DOW[j] + ' ' + dd.getDate() + '</div>'; }
        body += '<div class="st-fcal-hours">' + Array.apply(null, Array(14)).map(function (_, h) { return '<div>' + ('0' + (h + 7)).slice(-2) + ':00</div>'; }).join('') + '</div>';
        for (var c = 0; c < 7; c++) { var dc = new Date(w); dc.setDate(w.getDate() + c); var kc = iso(dc); body += '<div class="st-fcal-col" data-d="' + kc + '" data-today="' + (kc === today) + '" data-st-style="height:672px">' + evOn(kc).filter(function (e) { return e.start; }).map(function (e) { var top = (mins(e.start) - 420) / 60 * 48, h = Math.max(22, (mins(e.end || e.start) - mins(e.start)) / 60 * 48 - 2); return '<button class="st-ev" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + ';top:' + top + 'px;height:' + h + 'px"><b>' + esc(e.start) + '</b> ' + esc(e.title) + '</button>'; }).join('') + '</div>'; }
        body += '</div>';
      } else {
        title = 'Agenda'; var days = {}; evs.filter(function (e) { return e.date >= iso(cur); }).sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? -1 : 1; }).forEach(function (e) { (days[e.date] = days[e.date] || []).push(e); });
        var ks = Object.keys(days).slice(0, 14); body = '<div class="st-agenda">' + (ks.length ? ks.map(function (k) { var d = pd(k); return '<div class="st-agenda-day"><b>' + DOW[d.getDay()] + ', ' + MON[d.getMonth()].slice(0, 3) + ' ' + d.getDate() + '<small>' + (k === today ? 'Today' : '') + '</small></b><div>' + days[k].map(function (e) { return '<button class="st-agenda-item" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + '"><b data-st-style="font-weight:500">' + esc(e.title) + '</b><small>' + (e.start ? esc(e.start) + (e.end ? ' - ' + esc(e.end) : '') : 'All day') + '</small></button>'; }).join('') + '</div></div>'; }).join('') : '<div class="st-empty"><h3>Nothing scheduled</h3><p data-st-style="margin:0">Add an event to get started.</p></div>') + '</div>';
      }
      host.className = 'st-fcal'; host.innerHTML = '<div class="st-fcal-bar"><button class="st-btn st-btn--icon st-btn--sm" data-nav="-1" aria-label="Previous">' + ic('chevron-left') + '</button><button class="st-btn st-btn--icon st-btn--sm" data-nav="1" aria-label="Next">' + ic('chevron-right') + '</button><button class="st-btn st-btn--sm" data-nav="0">Today</button><h2 class="st-fcal-title" aria-live="polite">' + title + '</h2><span class="st-spacer"></span><div class="st-seg" role="group" aria-label="View">' + ['month', 'week', 'agenda'].map(function (v) { return '<button data-view="' + v + '" aria-pressed="' + (v === view) + '">' + v[0].toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</div></div>' + body;
    }
    host.addEventListener('click', function (e) {
      var n = e.target.closest('[data-nav]'); if (n) { var v = +n.dataset.nav; if (!v) cur = new Date(); else if (view === 'month') cur = new Date(cur.getFullYear(), cur.getMonth() + v, 1); else cur.setDate(cur.getDate() + v * 7); draw(); return; }
      var vb = e.target.closest('[data-view]'); if (vb) { view = vb.dataset.view; draw(); return; }
      var ev = e.target.closest('[data-ev]'); if (ev) { e.stopPropagation(); emit(host, 'st:cal-event', { event: evs.filter(function (x) { return String(x.id) === ev.dataset.ev; })[0] }); return; }
      var cell = e.target.closest('[data-d]'); if (cell) { var t = ''; if (cell.classList.contains('st-fcal-col')) { var r = cell.getBoundingClientRect(), h = Math.floor((e.clientY - r.top) / 48) + 7; t = ('0' + h).slice(-2) + ':00'; } emit(host, 'st:cal-day', { date: cell.dataset.d, time: t }); }
    });
    host.stAdd = function (ev) { ev.id = ev.id || 'e' + (++uid); evs.push(ev); draw(); return ev; };
    host.stRemove = function (id) { evs = evs.filter(function (x) { return String(x.id) !== String(id); }); draw(); };
    host.stEvents = function () { return evs.slice(); };
    host.stGo = function (d) { cur = pd(d); draw(); };
    draw();
  }

  S.fullCal = fullCal;
})();

/* ===== Strand messenger module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- messenger ---------- */
  function messenger(host, data) {
    var me = data.me || 'Me', chans = data.channels, cur = null; host.classList.add('st-msgr');
    function av(n, h) { return '<span class="st-avatar st-avatar--sm" data-st-style="background:var(--hue-' + (h || 1) + ');color:var(--canvas)">' + esc(n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span>'; }
    function list() {
      function row(c) { return '<button class="st-chan" data-ch="' + esc(c.id) + '" aria-current="' + (cur && cur.id === c.id) + '" data-unread="' + (c.unread > 0) + '">' + (c.kind === 'dm' ? av(c.name, c.hue) : '<span class="st-chan-hash">#</span>') + '<span class="st-clip">' + esc(c.name) + '</span>' + (c.unread ? '<span class="st-badge st-badge--accent">' + c.unread + '</span>' : '') + '</button>'; }
      return '<h4 aria-level="2">Channels</h4>' + chans.filter(function (c) { return c.kind !== 'dm'; }).map(row).join('') + '<h4 aria-level="2">Direct messages</h4>' + chans.filter(function (c) { return c.kind === 'dm'; }).map(row).join('');
    }
    function msgs() {
      var last = '', h = '';
      cur.msgs.forEach(function (m, i) {
        if (m.day && m.day !== last) { h += '<div class="st-day">' + esc(m.day) + '</div>'; last = m.day; }
        var rx = Object.keys(m.rx || {}).map(function (k) { return '<button data-rx="' + i + ':' + k + '" aria-pressed="' + !!(m.mine && m.mine[k]) + '" aria-label="' + k + ' ' + m.rx[k] + '">' + ic(k) + m.rx[k] + '</button>'; }).join('');
        h += '<div class="st-m">' + av(m.who, m.hue) + '<div class="st-m-body"><div class="st-m-top"><b>' + esc(m.who) + '</b><small>' + esc(m.t) + '</small></div><p class="st-m-text">' + esc(m.text) + '</p><div class="st-m-rx">' + rx + '<button data-rx="' + i + ':thumb-up" aria-label="Add reaction" data-st-style="' + (rx ? '' : 'opacity:.6') + '">' + ic('plus') + '</button></div></div></div>';
      }); return h;
    }
    function draw() {
      var info = '<div class="st-stack" data-st-style="--gap:12px"><b>About</b><p class="st-muted" data-st-style="margin:0">' + esc(cur.topic || '') + '</p></div><div class="st-stack" data-st-style="--gap:8px"><b>Members</b>' + (cur.members || []).map(function (m) { return '<div class="st-cluster" data-st-style="flex-wrap:nowrap;--gap:8px">' + av(m[0], m[1]) + '<span>' + esc(m[0]) + '</span></div>'; }).join('') + '</div>';
      host.innerHTML = '<aside class="st-msgr-list" aria-label="Conversations">' + list() + '</aside><section class="st-msgr-main"><header class="st-msgr-head"><button class="st-btn st-btn--icon st-btn--ghost st-btn--sm st-msgr-back" data-back aria-label="Back to conversations">' + ic('chevron-left') + '</button><b>' + (cur.kind === 'dm' ? '' : '# ') + esc(cur.name) + '</b><small class="st-clip">' + esc(cur.topic || '') + '</small></header><div class="st-msgr-log" role="log" aria-live="polite">' + msgs() + '</div><div class="st-typing" aria-live="polite"></div><form class="st-msgr-form"><input placeholder="Message ' + (cur.kind === 'dm' ? esc(cur.name) : '#' + esc(cur.name)) + '" aria-label="Message"><button class="st-btn st-btn--primary st-btn--icon" aria-label="Send">' + ic('send') + '</button></form></section><aside class="st-msgr-info" aria-label="Details">' + info + '</aside>';
      var lg = $('.st-msgr-log', host); lg.scrollTop = lg.scrollHeight;
    }
    function open(id) { cur = chans.filter(function (c) { return c.id === id; })[0]; cur.unread = 0; host.dataset.pane = 'chat'; draw(); emit(host, 'st:channel', { id: id }); }
    host.addEventListener('click', function (e) {
      var c = e.target.closest('[data-ch]'); if (c) { open(c.dataset.ch); return; }
      if (e.target.closest('[data-back]')) { host.dataset.pane = 'list'; draw(); return; }
      var r = e.target.closest('[data-rx]'); if (r) { var p = r.dataset.rx.split(':'), m = cur.msgs[+p[0]]; m.rx = m.rx || {}; m.mine = m.mine || {}; if (m.mine[p[1]]) { m.rx[p[1]]--; m.mine[p[1]] = 0; if (!m.rx[p[1]]) delete m.rx[p[1]]; } else { m.rx[p[1]] = (m.rx[p[1]] || 0) + 1; m.mine[p[1]] = 1; } var sc = $('.st-msgr-log', host).scrollTop; draw(); $('.st-msgr-log', host).scrollTop = sc; }
    });
    host.addEventListener('submit', function (e) {
      e.preventDefault(); var i = $('.st-msgr-form input', host), t = i.value.trim(); if (!t) return; var ch = cur;
      ch.msgs.push({ who: me, hue: data.hue || 3, t: 'now', text: t, day: ch.msgs.length && ch.msgs[ch.msgs.length - 1].day }); draw(); $('.st-msgr-form input', host).focus();
      if (ch.kind === 'dm' || ch.autoreply) { var ty = $('.st-typing', host); if (ty) ty.textContent = ch.name + ' is typing...'; setTimeout(function () { ch.msgs.push({ who: ch.kind === 'dm' ? ch.name : (ch.members && ch.members[1] ? ch.members[1][0] : 'Teammate'), hue: ch.hue || 2, t: 'now', text: ['Sounds good.', 'On it.', 'Thanks, noted!', 'Can we sync on this later today?'][Math.floor(Math.random() * 4)], day: ch.msgs[ch.msgs.length - 1].day }); if (cur === ch) { draw(); } else { ch.unread = (ch.unread || 0) + 1; draw(); } emit(host, 'st:message', { id: ch.id }); }, 1100); }
      emit(host, 'st:send', { id: ch.id, text: t });
    });
    cur = chans[0]; host.dataset.pane = D.documentElement.clientWidth < 760 ? 'list' : 'chat'; draw();
    host.stUnread = function () { return chans.reduce(function (a, c) { return a + (c.unread || 0); }, 0); };
  }

  S.messenger = messenger;
})();

/* ===== Strand mail module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- mail ---------- */
  function mail(host, data) {
    var folder = 'inbox', sel = null, msgs = data.messages; host.classList.add('st-mail');
    function vis() { return msgs.filter(function (m) { return m.folder === folder; }); }
    function draw() {
      var fs = data.folders.map(function (f) { var n = msgs.filter(function (m) { return m.folder === f.id && m.unread; }).length; return '<button class="st-side-item" data-f="' + esc(f.id) + '" aria-current="' + (f.id === folder ? 'page' : 'false') + '">' + ic(f.icon) + '<span class="st-side-label">' + f.name + '</span>' + (n ? '<span class="st-badge st-badge--accent">' + n + '</span>' : '') + '</button>'; }).join('');
      var items = vis().map(function (m) { return '<div class="st-mail-item" role="listitem" tabindex="0" data-m="' + esc(m.id) + '" data-unread="' + !!m.unread + '" aria-current="' + (sel === m.id) + '"><span class="st-star" role="button" aria-label="Star" tabindex="0" data-star="' + esc(m.id) + '" aria-pressed="' + !!m.star + '">' + ic('star') + '</span><span><span class="st-mail-top"><b class="st-clip">' + esc(m.from) + '</b><small>' + esc(m.time) + '</small></span><span class="st-mail-sub st-clip" data-st-style="display:block">' + esc(m.subject) + '</span><span class="st-mail-snip st-clip" data-st-style="display:block">' + esc(m.body[0]) + '</span></span></div>'; }).join('') || '<div class="st-empty"><h3 aria-level="2">Nothing in ' + folder + '</h3><p data-st-style="margin:0">You are all caught up.</p></div>';
      var m = msgs.filter(function (x) { return x.id === sel; })[0], read;
      if (m) read = '<div class="st-mail-bar"><button class="st-btn st-btn--sm st-btn--ghost st-msgr-back" data-back data-st-style="display:none">' + ic('chevron-left') + 'Back</button><button class="st-btn st-btn--sm" data-act="reply">' + ic('send') + 'Reply</button><button class="st-btn st-btn--sm" data-act="archive">Archive</button><button class="st-btn st-btn--sm st-btn--danger" data-act="trash">' + ic('trash') + 'Delete</button></div><article class="st-mail-msg"><h2>' + esc(m.subject) + '</h2><div class="st-cluster" data-st-style="flex-wrap:nowrap"><span class="st-avatar" data-st-style="background:var(--hue-' + (m.hue || 1) + ');color:var(--canvas)">' + esc(m.from.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span><div><b>' + esc(m.from) + '</b><div class="st-muted" data-st-style="font-size:13px">to me - ' + esc(m.time) + '</div></div></div>' + m.body.map(function (p) { return '<p data-st-style="margin:0;line-height:1.65">' + esc(p) + '</p>'; }).join('') + '</article>';
      else read = '<div class="st-empty" data-st-style="margin:auto"><span class="st-tile-ico">' + ic('mail') + '</span><h3 aria-level="2">Select a message</h3><p data-st-style="margin:0">Choose a conversation to read it here.</p></div>';
      host.innerHTML = '<nav class="st-mail-folders" aria-label="Folders">' + fs + '</nav><div class="st-mail-list" role="list">' + items + '</div><div class="st-mail-read">' + read + '</div>';
    }
    host.addEventListener('click', function (e) {
      var s = e.target.closest('[data-star]'); if (s) { e.stopPropagation(); var m = msgs.filter(function (x) { return String(x.id) === s.dataset.star; })[0]; m.star = !m.star; draw(); return; }
      var f = e.target.closest('[data-f]'); if (f) { folder = f.dataset.f; sel = null; host.dataset.pane = 'list'; draw(); return; }
      var it = e.target.closest('[data-m]'); if (it) { sel = it.dataset.m; msgs.forEach(function (x) { if (String(x.id) === sel) { x.unread = false; sel = x.id; } }); host.dataset.pane = 'read'; draw(); emit(host, 'st:read', { id: sel }); return; }
      if (e.target.closest('[data-back]')) { host.dataset.pane = 'list'; draw(); return; }
      var a = e.target.closest('[data-act]'); if (a) { var m2 = msgs.filter(function (x) { return x.id === sel; })[0]; if (a.dataset.act === 'reply') { emit(host, 'st:compose', { to: m2.from, subject: 'Re: ' + m2.subject }); return; } m2.folder = a.dataset.act === 'trash' ? 'trash' : 'archive'; sel = null; host.dataset.pane = 'list'; draw(); emit(host, 'st:mail-action', { action: a.dataset.act }); }
    });
    host.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-star], .st-mail-item')) { e.preventDefault(); e.target.click(); } });
    host.stAdd = function (m) { m.id = m.id || 'm' + (++uid); msgs.unshift(m); draw(); };
    host.dataset.pane = 'list'; draw();
    var mq = W.matchMedia('(max-width:760px)'); function bb() { $$('[data-back]', host).forEach(function (b) { b.style.display = mq.matches ? 'inline-flex' : 'none'; }); } new MutationObserver(bb).observe(host, { childList: true }); bb();
  }

  S.mail = mail;
})();

/* ===== Strand charts module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- charts ---------- */
  function donut(el, o) {
    var sum = o.items.reduce(function (a, i) { return a + i.value; }, 0), total = sum || 1, r = 56, C = 2 * Math.PI * r, off = 0;
    var segs = o.items.map(function (it, i) { var l = it.value / total * C, s = '<circle cx="80" cy="80" r="' + r + '" fill="none" stroke="' + (it.color || HUE[i % 6]) + '" stroke-width="22" stroke-dasharray="' + Math.max(0, l - 1.5) + ' ' + C + '" stroke-dashoffset="' + -off + '"><title>' + esc(it.name) + ': ' + it.value + '</title></circle>'; off += l; return s; }).join('');
    el.innerHTML = '<div class="st-donut"><div class="st-donut-c"><svg viewBox="0 0 160 160" role="img" aria-label="' + esc(o.title || 'Breakdown') + '"><circle cx="80" cy="80" r="' + r + '" fill="none" stroke="var(--surface-sunken)" stroke-width="22"/>' + segs + '</svg><div><b>' + esc(o.center || sum.toLocaleString('en-US')) + '</b><small>' + esc(o.label || 'Total') + '</small></div></div><ul class="st-donut-leg">' + o.items.map(function (it, i) { return '<li><i data-st-style="--c:' + (it.color || HUE[i % 6]) + '"></i>' + esc(it.name) + '<b>' + (o.pct === false ? it.value : Math.round(it.value / total * 100) + '%') + '</b></li>'; }).join('') + '</ul></div>';
  }
  function gauge(el, o) { var p = Math.max(0, Math.min(1, o.value / (o.max || 100))), L = Math.PI * 80; el.innerHTML = '<div class="st-gauge"><svg viewBox="0 0 200 110" role="img" aria-label="' + esc(o.label || 'Gauge') + ' ' + o.value + '"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--surface-sunken)" stroke-width="16" stroke-linecap="round"/><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="' + (o.color || 'var(--accent)') + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + L * p + ' ' + L + '"/></svg><b>' + (o.display || o.value) + '</b><small>' + esc(o.label || '') + '</small></div>'; }
  function funnel(el, o) { var mx = o.steps[0].value || 1; el.innerHTML = '<div class="st-funnel" role="list">' + o.steps.map(function (s, i) { return '<div role="listitem" data-st-style="--w:' + Math.max(28, s.value / mx * 100) + '%;--k:' + i + '">' + esc(s.name) + '<span>' + s.value.toLocaleString('en-US') + '</span></div>'; }).join('') + '</div>'; }
  function hbar(el, o) { var mx = Math.max.apply(0, o.items.map(function (i) { return i.value; })) || 1; el.innerHTML = '<div class="st-hbar">' + o.items.map(function (it, i) { return '<div><span class="st-clip">' + esc(it.name) + '</span><i data-st-style="--w:' + it.value / mx * 100 + '%;--c:' + (it.color || (o.mono ? 'var(--accent)' : HUE[i % 6])) + '"></i><b>' + (o.fmt ? o.fmt(it.value) : it.value.toLocaleString('en-US')) + '</b></div>'; }).join('') + '</div>'; }
  function heatmap(el, o) { var cols = o.cols.length, mx = Math.max.apply(0, [].concat.apply([], o.values)) || 1; el.innerHTML = '<div class="st-heat" data-st-style="--cols:' + cols + '" role="img" aria-label="' + esc(o.title || 'Heatmap') + '"><span></span>' + o.cols.map(function (c) { return '<span data-st-style="text-align:center">' + esc(c) + '</span>'; }).join('') + o.rows.map(function (r, i) { return '<span>' + esc(r) + '</span>' + o.values[i].map(function (v, j) { return '<i data-st-style="--v:' + v / mx + '" title="' + esc(r + ' ' + o.cols[j] + ': ' + v) + '"></i>'; }).join(''); }).join('') + '</div>'; }

  S.donut = donut; S.gauge = gauge; S.funnel = funnel; S.hbar = hbar; S.heatmap = heatmap;
})();

/* ===== Strand adminkit module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- delegated: votes, files, editor, checklist, widgets ---------- */
  if (!D.__stx2) {
    D.__stx2 = 1;
    D.addEventListener('click', function (e) {
      var t = e.target, v = t.closest('.st-vote button');
      if (v) { var box = v.parentNode, out = $('output', box), up = v.dataset.v === 'up', other = $('button[data-v="' + (up ? 'down' : 'up') + '"]', box), n = +out.textContent, was = v.getAttribute('aria-pressed') === 'true'; if (was) { v.setAttribute('aria-pressed', 'false'); n += up ? -1 : 1; } else { if (other.getAttribute('aria-pressed') === 'true') { other.setAttribute('aria-pressed', 'false'); n += up ? 1 : -1; } v.setAttribute('aria-pressed', 'true'); n += up ? 1 : -1; } out.textContent = n; return; }
      var f = t.closest('.st-fgrid .st-file'); if (f) { var g = f.closest('.st-fgrid'); if (!e.shiftKey && !e.ctrlKey && !e.metaKey) $$('.st-file[aria-selected="true"]', g).forEach(function (x) { if (x !== f) x.setAttribute('aria-selected', 'false'); }); f.setAttribute('aria-selected', f.getAttribute('aria-selected') !== 'true'); emit(g, 'st:fileselect', { selected: $$('.st-file[aria-selected="true"]', g).map(function (x) { return x.dataset.name; }) }); return; }
      var cmd = t.closest('[data-st-cmd]'); if (cmd) { var ed = cmd.closest('.st-editor'); $('.st-editor-body', ed).focus(); var c = cmd.dataset.stCmd; if (c === 'h2') D.execCommand('formatBlock', false, 'h2'); else if (c === 'p') D.execCommand('formatBlock', false, 'p'); else if (c === 'link') { var u = W.prompt('Link address'); if (u && !/^\s*(javascript|data|vbscript):/i.test(u)) D.execCommand('createLink', false, u); } else D.execCommand(c); emit(ed, 'st:edit', {}); return; }
      var vw = t.closest('[data-st-view]'); if (vw) { var tg = D.querySelector(vw.dataset.stTarget); if (tg) { tg.dataset.view = vw.dataset.stView; $$('[data-st-view][data-st-target="' + vw.dataset.stTarget + '"]').forEach(function (b) { b.setAttribute('aria-pressed', b === vw); }); } }
    });
    D.addEventListener('keydown', function (e) { if (e.target.matches && e.target.matches('.st-file') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); } });
    D.addEventListener('input', function (e) {
      var b = e.target.closest && e.target.closest('.st-editor-body'); if (b) { var ed = b.closest('.st-editor'), wc = $('[data-st-words]', ed), sv = $('[data-st-saved]', ed); if (wc) wc.textContent = (b.innerText.trim().match(/\S+/g) || []).length + ' words'; if (sv) { sv.textContent = 'Saving...'; clearTimeout(sv.__t); sv.__t = setTimeout(function () { sv.textContent = 'Saved'; }, 700); } }
    });
    D.addEventListener('change', function (e) {
      var cl = e.target.closest && e.target.closest('[data-st-checklist]'); if (cl) { var all = $$('input[type=checkbox]', cl), n = all.filter(function (i) { return i.checked; }).length, bar = $('[data-st-progress]', cl.parentNode); if (bar) { bar.style.width = n / all.length * 100 + '%'; var lab = $('[data-st-progress-label]', cl.parentNode); if (lab) lab.textContent = n + ' of ' + all.length + ' done'; } }
      var w = e.target.closest && e.target.closest('[data-st-wtoggle]'); if (w) { var el = D.querySelector('[data-w="' + w.dataset.stWtoggle + '"]'); if (el) el.hidden = !w.checked; try { var k = JSON.parse(localStorage.getItem('st-widgets') || '{}'); k[w.dataset.stWtoggle] = w.checked; localStorage.setItem('st-widgets', JSON.stringify(k)); } catch (x) { } }
    });
  }
  function init(root) {
    root = root || D;
    $$('.st-checklist', root).forEach(function (cl) { if (cl.__c) return; cl.__c = 1; var all = $$('input[type=checkbox]', cl); if (all.length) { var n = all.filter(function (i) { return i.checked; }).length, bar = $('[data-st-progress]', cl.parentNode); if (bar) { bar.style.width = n / all.length * 100 + '%'; var lab = $('[data-st-progress-label]', cl.parentNode); if (lab) lab.textContent = n + ' of ' + all.length + ' done'; } } });
    $$('.st-file', root).forEach(function (f) { f.tabIndex = 0; });
    try { var k = JSON.parse(localStorage.getItem('st-widgets') || '{}'); Object.keys(k).forEach(function (id) { var el = D.querySelector('[data-w="' + id + '"]'), cb = D.querySelector('[data-st-wtoggle="' + id + '"]'); if (el) el.hidden = !k[id]; if (cb) cb.checked = k[id]; }); } catch (x) { }
  }
  hook(init);
})();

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

/* ===== Strand hotkeys module ===== */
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
    list: function () { HK.list = HK.list.filter(live); return HK.list.slice(); },
    sheet: function () {
      var g = {}; HK.list.forEach(function (h) { if (h.desc) (g[h.group || 'General'] = g[h.group || 'General'] || []).push(h); });
      var html = '<div class="st-hk-sheet">' + Object.keys(g).map(function (k) { return '<div><h4>' + esc(k) + '</h4>' + g[k].map(function (h) { return '<div class="st-hk-row"><span>' + esc(h.desc) + '</span>' + kbd(h.keys) + '</div>'; }).join('') + '</div>'; }).join('') + '</div>';
      var dlg = $('#st-hk-dialog'); if (!dlg) { dlg = D.createElement('dialog'); dlg.id = 'st-hk-dialog'; dlg.className = 'st-modal'; dlg.setAttribute('aria-label', 'Keyboard shortcuts'); D.body.appendChild(dlg); }
      dlg.innerHTML = '<div class="st-modal-head"><h2 class="st-h3" data-st-style="margin:0">Keyboard shortcuts</h2><button class="st-btn st-btn--icon st-btn--ghost" data-st-close aria-label="Close">' + ic('x') + '</button></div><div class="st-modal-body"><label class="st-switch" data-st-style="margin-bottom:16px"><input type="checkbox" role="switch" data-st-hk-toggle' + (HK.enabled ? ' checked' : '') + '><span>Single-key shortcuts</span></label>' + html + '</div>'; if (!dlg.open) dlg.showModal();
    }
  };
  D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-st-hk-toggle]')) hotkeys.enabled(e.target.checked); });
  function syncHk() { D.querySelectorAll('[data-st-hk-toggle]').forEach(function (i) { i.checked = HK.enabled; }); }
  D.addEventListener('st:hotkeys', syncHk); if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', syncHk); else syncHk();
  D.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.isComposing) return; var c = combo(e), t = e.target, single = !/mod|alt/.test(c);
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
    if (typing(t) && single && c !== 'esc') return;
    if (single && !HK.enabled) return;
    if (t.closest && t.closest('[data-st-player]') && single && /^(space|k|j|l|m|f|c|t|i|left|right|up|down|[0-9]|<|>|,|\.)$/.test(c)) return;
    HK.list = HK.list.filter(live);
    var now = Date.now(), seq = HK.seq && now - HK.seqT < 1200 ? HK.seq + ' ' + c : c;
    var hit = HK.list.filter(function (h) { return h.keys === seq && (!h.when || h.when()); })[0], pre = !hit && HK.list.some(function (h) { return h.keys.indexOf(seq + ' ') === 0; });
    if (!hit && seq !== c) { seq = c; hit = HK.list.filter(function (h) { return h.keys === c && (!h.when || h.when()); })[0]; pre = !hit && HK.list.some(function (h) { return h.keys.indexOf(c + ' ') === 0; }); }
    if (hit) { HK.seq = ''; if (hit.prevent !== false) e.preventDefault(); hit.run(e); if (hit.toast) hint(hit.toast); return; }
    if (pre) { HK.seq = seq; HK.seqT = now; hint(pretty(seq)[0].join('+') + ' ...'); e.preventDefault(); } else HK.seq = '';
  });
  // a shortcut set with data-st-hotkey belongs to its element: after a page swap (Livewire, Turbo) it goes with it
  function live(h) { return !h.el || h.el.isConnected; }
  function declarative(root) {
    HK.list = HK.list.filter(live);
    $$('[data-st-hotkey]', root || D).forEach(function (el) {
      if (el.__hk) return; el.__hk = 1; var k = el.dataset.stHotkey; el.setAttribute('aria-keyshortcuts', k.replace(/mod/i, 'Control'));
      hotkeys.register({ el: el, keys: k, desc: el.dataset.stHotkeyLabel || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 40), group: el.dataset.stHotkeyGroup || 'Navigate', run: function () { if (el.matches('input,textarea')) el.focus(); else if (el.tagName === 'A' || el.tagName === 'BUTTON') el.click(); else el.focus(); } });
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

  S.hotkeys = hotkeys; hook(declarative);
})();

/* ===== Strand auth module ===== */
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
  /* ---------- OTP, strength, reveal, lightbox ---------- */
  function otp(el) {
    if (el.__o) return; el.__o = 1; var n = +el.dataset.len || 6; if (!$('input', el)) el.innerHTML = Array.apply(null, Array(n)).map(function (_, i) { return '<input inputmode="numeric" autocomplete="' + (i ? 'off' : 'one-time-code') + '" aria-label="Digit ' + (i + 1) + ' of ' + n + '">'; }).join('');
    var ins = $$('input', el); function val() { return ins.map(function (i) { return i.value; }).join(''); }
    // no maxlength: a phone fills the whole code from a text message into the first box at once
    function fill(t) { t.split('').slice(0, ins.length).forEach(function (c, j) { ins[j].value = c; }); ins[Math.min(t.length, ins.length - 1)].focus(); if (t.length >= ins.length) emit(el, 'st:otp', { value: t.slice(0, ins.length) }); }
    ins.forEach(function (i) { i.removeAttribute('maxlength'); });
    ins.forEach(function (i, k) {
      i.addEventListener('input', function () { var d = i.value.replace(/\D/g, ''); if (d.length > 2) return fill(d); i.value = d.slice(-1); if (i.value && ins[k + 1]) ins[k + 1].focus(); var v = val(); if (v.length === ins.length) emit(el, 'st:otp', { value: v }); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !i.value && ins[k - 1]) { ins[k - 1].focus(); ins[k - 1].value = ''; } else if (e.key === 'ArrowLeft' && ins[k - 1]) ins[k - 1].focus(); else if (e.key === 'ArrowRight' && ins[k + 1]) ins[k + 1].focus(); });
      i.addEventListener('paste', function (e) { var t = (e.clipboardData || W.clipboardData).getData('text').replace(/\D/g, ''); if (!t) return; e.preventDefault(); fill(t); });
    });
  }
  function score(p) { var s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p) || p.length >= 14) s++; return p ? Math.max(1, s) : 0; }
  D.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches('[data-st-strength]')) { var m = $(t.dataset.stStrength); if (m) { var s = score(t.value); m.dataset.s = s; var l = $('[data-st-strength-label]', m.parentNode); if (l) l.textContent = ['', 'Weak', 'Fair', 'Good', 'Strong'][s]; } } });
  D.addEventListener('click', function (e) {
    var r = e.target.closest('[data-st-password], [data-st-reveal^="#"]'); if (r) { var i = $(r.dataset.stPassword || r.dataset.stReveal); if (i) { var show = i.type === 'password'; i.type = show ? 'text' : 'password'; r.setAttribute('aria-pressed', show); } return; }   // the name stays "Show password"; pressed says the text is shown
  });
  hook(function (r) { $$('.st-otp', r).forEach(otp); });
})();

/* ===== Strand gallery module ===== */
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
  D.addEventListener('click', function (e) {
    var g = e.target.closest('.st-gallery button'); if (g) { lightbox(g.closest('.st-gallery'), $$('button', g.closest('.st-gallery')).indexOf(g)); }
  });
  function lightbox(gal, idx) {
    var items = $$('button', gal), dlg = $('#st-lb'); if (!dlg) { dlg = D.createElement('dialog'); dlg.id = 'st-lb'; dlg.className = 'st-lightbox'; dlg.setAttribute('aria-label', 'Image viewer'); D.body.appendChild(dlg); }
    function draw() { var b = items[idx]; dlg.innerHTML = '<div class="st-lb-top"><span>' + (idx + 1) + ' / ' + items.length + '</span><button class="st-btn st-btn--icon st-btn--ghost" data-st-style="color:#fff" data-lb-close aria-label="Close">' + ic('x') + '</button></div><div class="st-lb-stage">' + $('.st-art', b).outerHTML + '</div><div class="st-lb-cap"><span>' + esc(b.getAttribute('aria-label') || '') + '</span></div><button class="st-btn st-btn--icon st-lb-nav" data-st-style="color:#fff" data-dir="-1" aria-label="Previous">' + ic('chevron-left') + '</button><button class="st-btn st-btn--icon st-lb-nav" data-st-style="color:#fff" data-dir="1" aria-label="Next">' + ic('chevron-right') + '</button>'; }
    dlg.onclick = function (e) { var n = e.target.closest('[data-dir]'); if (n) { idx = (idx + +n.dataset.dir + items.length) % items.length; draw(); $('[data-dir="' + n.dataset.dir + '"]', dlg).focus(); } else if (e.target.closest('[data-lb-close]') || e.target === dlg) dlg.close(); };
    dlg.onkeydown = function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { var d = key(e) === 'ArrowRight' ? 1 : -1; idx = (idx + d + items.length) % items.length; draw(); $('[data-dir="' + d + '"]', dlg).focus(); } };
    draw(); dlg.showModal();
  }

})();
/* ===== Strand service module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$;

  /* ---------- exit this page: a click, or Shift pressed three times within five seconds ---------- */
  function exitNow(link) {
    var to = (link && link.href) || 'https://www.wikipedia.org/';
    D.documentElement.setAttribute('data-st-exiting', '');
    try { D.title = 'Loading'; } catch (e) { }
    W.location.replace(to);   // replace, so Back does not return to this page
  }
  var presses = [];
  D.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-st-exit]');
    if (a) { e.preventDefault(); exitNow(a); }
  });
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Shift') { presses = []; return; }   // Shift held for a capital letter is not an exit
    if (e.repeat) return;
    var link = $('[data-st-exit]'); if (!link) return;
    var now = Date.now(); presses = presses.filter(function (t) { return now - t < 5000; }); presses.push(now);
    var live = $('[data-st-exit-status]');
    if (presses.length >= 3) { presses = []; exitNow(link); return; }
    if (live) live.textContent = 'Shift, press ' + (3 - presses.length) + ' more ' + (presses.length === 2 ? 'time' : 'times') + ' to exit.';
  });
  // a page restored from the back-forward cache must not stay hidden
  W.addEventListener('pageshow', function () { D.documentElement.removeAttribute('data-st-exiting'); });

  // site alert: <div class="st-site-alert" data-st-alert-id="maint-1220"> ... <button data-st-alert-close aria-label="Dismiss">
  function alerts(r) {
    Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-alert-id]'), function (a) {
      try { if (sessionStorage.getItem('st-alert-' + a.getAttribute('data-st-alert-id'))) a.hidden = true; } catch (e) { }
    });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-alert-close]'); if (!b) return;
    var a = b.closest('.st-site-alert'); if (!a) return;
    a.hidden = true; var id = a.getAttribute('data-st-alert-id');
    if (id) try { sessionStorage.setItem('st-alert-' + id, '1'); } catch (e2) { }
    var m = D.getElementById('main') || D.querySelector('main'); if (m) { if (!m.hasAttribute('tabindex')) m.tabIndex = -1; m.focus(); }
  });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { alerts(); }); else alerts();
  /* multi-step form: <form data-st-wizard data-st-validate> with [data-st-step] sections, an .st-steps list,
     [data-st-wizard-back], [data-st-wizard-next], [data-st-wizard-done] and an optional [data-st-wizard-status] */
  function wizard(w) {
    if (w.__stw) return; w.__stw = 1;
    var steps = Array.prototype.slice.call(w.querySelectorAll('[data-st-step]')), ind = Array.prototype.slice.call(w.querySelectorAll('.st-steps li')), at = 0;
    var back = w.querySelector('[data-st-wizard-back]'), next = w.querySelector('[data-st-wizard-next]'), done = w.querySelector('[data-st-wizard-done]'), st = w.querySelector('[data-st-wizard-status]'), sum = w.querySelector('.st-error-summary');
    if (sum) { if (!sum.id) sum.id = 'st-wsum' + Math.random().toString(36).slice(2, 6); steps.forEach(function (s) { s.setAttribute('data-st-error-summary', '#' + sum.id); }); }
    function show(i, focus) {
      at = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      ind.forEach(function (l, k) { if (k < i) l.setAttribute('data-state', 'done'); else l.removeAttribute('data-state'); if (k === i) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
      if (back) back.hidden = !i; if (next) next.hidden = i === steps.length - 1; if (done) done.hidden = i !== steps.length - 1;
      if (sum) sum.hidden = true;
      if (st) st.textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
      if (focus) { var h = steps[i].querySelector('h1, h2, h3') || steps[i].querySelector('legend'); if (h) { if (!h.hasAttribute('tabindex')) h.tabIndex = -1; h.focus(); } }
      w.dispatchEvent(new CustomEvent('st:step', { bubbles: true, detail: { step: i, total: steps.length } }));
    }
    if (next) next.addEventListener('click', function () { if (S.validate(steps[at])) show(at + 1, true); });
    // Enter in a field submits the form: before the last step that means Next, not sending half the answers
    w.addEventListener('submit', function (e) { if (at < steps.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); if (next) next.click(); } }, true);
    if (back) back.addEventListener('click', function () { show(at - 1, true); });
    show(0);
  }
  function wizards(r) { Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-wizard]'), wizard); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { wizards(); }); else wizards();
  // Strand.init(root) after a page swap (Livewire, Turbo) sets up new alerts and wizards
  var b0 = S.init; S.init = function (r) { b0(r); alerts(r); wizards(r); };
  S.exitPage = exitNow;
})();
/* ===== Strand controls module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit;
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }

  /* ---------- toolbar: one tab stop, arrow keys move between controls ---------- */
  function items(tb) { return $$('button, [href], input, select, [tabindex]', tb).filter(function (el) { return !el.disabled && el.closest('[role="toolbar"]') === tb && el.offsetParent !== null; }); }
  function toolbar(tb) {
    if (tb.__st) return; tb.__st = 1;
    var all = items(tb); all.forEach(function (el, i) { el.tabIndex = i ? -1 : 0; });
    tb.addEventListener('keydown', function (e) {
      var list = items(tb), i = list.indexOf(D.activeElement), k = key(e), n = -1;
      if (i < 0 || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (k === 'ArrowRight') n = (i + 1) % list.length; else if (k === 'ArrowLeft') n = (i - 1 + list.length) % list.length; else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = list.length - 1;
      if (n < 0) return; e.preventDefault(); list[i].tabIndex = -1; list[n].tabIndex = 0; list[n].focus();
    });
    tb.addEventListener('focusin', function (e) { items(tb).forEach(function (el) { el.tabIndex = el === e.target ? 0 : -1; }); });
  }
  // pressed state for toggle buttons in a group or toolbar
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-toggle]'); if (!b) return;
    var grp = b.getAttribute('data-st-toggle') === 'one' && b.parentNode;
    if (grp) $$('[data-st-toggle="one"]', grp).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    else b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    emit(b, 'st:change', { value: b.value || b.textContent.trim(), pressed: b.getAttribute('aria-pressed') === 'true' });
  });

  /* ---------- number stepper ---------- */
  function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function stepper(st) {
    if (st.__st) return; st.__st = 1;
    var inp = $('input', st), btns = $$('button', st), min = num(st.dataset.min, -Infinity), max = num(st.dataset.max, Infinity), step = num(st.dataset.step, 1);
    function set(v, fire) {
      v = Math.min(max, Math.max(min, v)); var dec = (String(step).split('.')[1] || '').length; inp.value = v.toFixed(dec);
      btns[0].disabled = v <= min; btns[btns.length - 1].disabled = v >= max;
      if (fire) emit(st, 'st:change', { value: v });
    }
    btns.forEach(function (b, i) { b.type = 'button'; b.addEventListener('click', function () { set(num(inp.value, min > -Infinity ? min : 0) + (i ? step : -step), true); }); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); set(num(inp.value, 0) + (e.key === 'ArrowUp' ? step : -step), true); } });
    inp.addEventListener('change', function () { set(num(inp.value, min > -Infinity ? min : 0), true); });
    set(num(inp.value, min > -Infinity ? min : 0), false);
  }

  /* ---------- tree view ---------- */
  function visible(tree) { return $$('[role="treeitem"]', tree).filter(function (it) { var p = it.parentNode.closest('[role="treeitem"]'); while (p) { if (p.getAttribute('aria-expanded') === 'false') return false; p = p.parentNode.closest('[role="treeitem"]'); } return true; }); }
  function tree(t) {
    if (t.__st) return; t.__st = 1;
    var all = $$('[role="treeitem"]', t);
    all.forEach(function (it, i) { it.tabIndex = i ? -1 : 0; });
    function go(it) { if (!it) return; all.forEach(function (x) { x.tabIndex = -1; }); it.tabIndex = 0; it.focus(); }
    function select(it) { $$('[aria-selected]', t).forEach(function (x) { x.setAttribute('aria-selected', 'false'); }); it.setAttribute('aria-selected', 'true'); emit(t, 'st:select', { value: it.getAttribute('data-value') || $('.st-tree-label', it).textContent.trim(), item: it }); }
    function toggle(it, open) { if (it.hasAttribute('aria-expanded')) it.setAttribute('aria-expanded', String(open === undefined ? it.getAttribute('aria-expanded') !== 'true' : open)); }
    t.addEventListener('click', function (e) { var lab = e.target.closest('.st-tree-label'); if (!lab) return; var it = lab.parentNode; toggle(it); select(it); go(it); });
    t.addEventListener('keydown', function (e) {
      var it = e.target.closest('[role="treeitem"]'); if (!it) return;
      var vis = visible(t), i = vis.indexOf(it), k = key(e), open = it.getAttribute('aria-expanded');
      if (k === 'ArrowDown') go(vis[i + 1]);
      else if (k === 'ArrowUp') go(vis[i - 1]);
      else if (k === 'ArrowRight') { if (open === 'false') toggle(it, true); else if (open === 'true') go($('[role="treeitem"]', it)); }
      else if (k === 'ArrowLeft') { if (open === 'true') toggle(it, false); else go(it.parentNode.closest('[role="treeitem"]')); }
      else if (e.key === 'Home') go(vis[0]); else if (e.key === 'End') go(vis[vis.length - 1]);
      else if (e.key === 'Enter' || e.key === ' ') { select(it); if (e.key === 'Enter') toggle(it); }
      else return;
      e.preventDefault();
    });
  }

  /* ---------- context menu: right-click, the Menu key or Shift+F10 opens an st-menu at the pointer ---------- */
  function openContext(host, x, y) {
    var m = $(host.getAttribute('data-st-context')); if (!m || !m.showPopover) return;
    m.__stTrig = null; m.__stReturn = host.contains(D.activeElement) ? D.activeElement : host;   // back to the file or row that had focus
    m.showPopover();
    var w = m.offsetWidth, h = m.offsetHeight;
    m.style.left = Math.max(8, Math.min(x, W.innerWidth - w - 8)) + 'px';
    m.style.top = Math.max(8, Math.min(y, W.innerHeight - h - 8)) + 'px';
    var first = $('.st-menu-item', m); if (first) first.focus();
    emit(host, 'st:context', { menu: m });
  }
  D.addEventListener('contextmenu', function (e) {
    var host = e.target.closest && e.target.closest('[data-st-context]'); if (!host || e.shiftKey) return;   // Shift+right-click keeps the browser menu
    e.preventDefault(); openContext(host, e.clientX, e.clientY);
  });
  D.addEventListener('keydown', function (e) {
    if (!(e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) return;
    var host = e.target.closest && e.target.closest('[data-st-context]'); if (!host) return;
    e.preventDefault(); var r = host.getBoundingClientRect(); openContext(host, getComputedStyle(host).direction === 'rtl' ? r.right - 200 : r.left + 8, r.top + Math.min(r.height, 32));
  });
  D.addEventListener('toggle', function (e) { var m = e.target; if (e.newState === 'closed' && m.__stReturn) { var h = m.__stReturn; m.__stReturn = null; if (!D.activeElement || D.activeElement === D.body || m.contains(D.activeElement)) h.focus(); } }, true);

  /* ---------- countdown ---------- */
  var UNITS = [['d', 86400, 'days'], ['h', 3600, 'hours'], ['m', 60, 'minutes'], ['s', 1, 'seconds']];
  function countdown(el) {
    var end = Date.parse(el.getAttribute('datetime')); if (el.__st || !isFinite(end)) return; el.__st = 1;
    var labels = (el.getAttribute('data-labels') || 'Days,Hours,Minutes,Seconds').split(','), sr = D.createElement('span'), vis = D.createElement('span'), lastMin = -1, timer;
    sr.className = 'st-sr'; vis.setAttribute('aria-hidden', 'true'); vis.style.display = 'contents';
    UNITS.forEach(function (u, i) { var p = D.createElement('span'), b = D.createElement('b'), l = D.createElement('span'); p.className = 'st-countdown-part'; b.setAttribute('data-u', u[0]); b.textContent = '0'; l.textContent = labels[i] || ''; p.append(b, l); vis.appendChild(p); });
    el.replaceChildren(vis, sr);
    function tick() {
      var left = Math.max(0, Math.round((end - Date.now()) / 1000)), rest = left, parts = [];
      UNITS.forEach(function (u) { var v = Math.floor(rest / u[1]); rest -= v * u[1]; $('[data-u="' + u[0] + '"]', vis).textContent = u[0] === 'd' ? v : ('0' + v).slice(-2); if (v && u[0] !== 's') parts.push(v + ' ' + u[2]); });
      var min = Math.floor(left / 60);
      if (min !== lastMin) { lastMin = min; sr.textContent = left ? (parts.join(', ') || 'Less than a minute') + ' left' : (el.getAttribute('data-done') || 'Time is up'); }  // screen readers: once a minute, not every second
      if (!left) { clearInterval(timer); el.setAttribute('data-ended', ''); emit(el, 'st:done', {}); }
    }
    tick(); timer = setInterval(function () { if (el.isConnected) tick(); else clearInterval(timer); }, 1000);   // removed from the page: stop
  }

  hook(function (r) { $$('[role="toolbar"]', r).forEach(toolbar); $$('.st-stepper', r).forEach(stepper); $$('.st-tree', r).forEach(tree); $$('[data-st-countdown]', r).forEach(countdown); });
  /* input mask: data-st-mask="ORB-9999-9999" (9 a digit, A a letter, * either; anything else is typed for you).
     It formats as people type and never blocks pasting. Show the format in the hint as well. */
  function ok(t, c) { return t === '9' ? /\d/.test(c) : t === 'A' ? /[a-z]/i.test(c) : /[a-z\d]/i.test(c); }
  function fmt(v, m) {
    var out = '', i = 0;
    for (var j = 0; j < m.length && i < v.length; j++) {
      var t = m[j];
      if (t === '9' || t === 'A' || t === '*') { while (i < v.length && !ok(t, v[i])) i++; if (i >= v.length) break; out += t === '9' ? v[i] : v[i].toUpperCase(); i++; }
      else { out += t; if (v[i] && v[i].toUpperCase() === t.toUpperCase()) i++; }
    }
    return out;
  }
  function mask(inp) {
    if (inp.__stm) return; inp.__stm = 1;
    var m = inp.getAttribute('data-st-mask');
    if (!inp.hasAttribute('inputmode') && !/[A*]/.test(m)) inp.inputMode = 'numeric';
    inp.addEventListener('input', function (e) {
      if (e.inputType && e.inputType.indexOf('delete') === 0) return;   // let people delete freely
      var end = inp.selectionStart === inp.value.length, v = fmt(inp.value, m);
      if (v !== inp.value) { var p = inp.selectionStart; inp.value = v; if (!end) inp.setSelectionRange(p, p); }
    });
    inp.addEventListener('blur', function () { var v = fmt(inp.value, m); if (v !== inp.value) inp.value = v; });
  }
  hook(function (r) { $$('input[data-st-mask]', r).forEach(mask); });
  S.countdown = countdown;
})();
/* ===== Strand consent module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit;

  /* ---------- consent: the banner, the preferences dialog and the stored choice ---------- */
  var banner = null, state = null;
  function key() { return (banner && banner.getAttribute('data-st-consent')) || 'st-consent'; }
  function cats() { return $$('[data-st-consent-cat]').map(function (i) { return i.getAttribute('data-st-consent-cat'); }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }); }
  function read() { try { var v = JSON.parse(localStorage.getItem(key()) || 'null'); return v && typeof v.cats === 'object' ? v : null; } catch (e) { return null; } }
  function store() { try { localStorage.setItem(key(), JSON.stringify(state)); } catch (e) { } }   // storage blocked: ask again on the next page
  function allowed(cat) { return !!(state && state.cats[cat]); }
  function save(choice, scope) {
    var c = {};
    cats().forEach(function (n) { var box = $('input[data-st-consent-cat="' + n + '"]', scope || D); c[n] = choice === 'accept' ? true : choice === 'reject' ? false : !!(box && box.checked); });
    state = { cats: c, at: new Date().toISOString() }; store();
    if (banner) banner.hidden = true;
    $$('dialog[open]').forEach(function (d) { if ($('[data-st-consent-choice]', d)) d.close(); });
    sync(); run(); emit(D, 'st:consent', { cats: c });
  }
  // tick the boxes to match the stored choice; nothing is ticked before a choice is made
  function sync() { $$('input[data-st-consent-cat]').forEach(function (b) { if (!b.disabled) b.checked = allowed(b.getAttribute('data-st-consent-cat')); }); }
  // <script type="text/plain" data-st-consent-run="analytics" src="..."> runs only after consent
  function run() {
    $$('script[type="text/plain"][data-st-consent-run]').forEach(function (old) {
      if (!allowed(old.getAttribute('data-st-consent-run'))) return;
      var s = D.createElement('script');
      Array.prototype.forEach.call(old.attributes, function (a) { if (a.name !== 'type' && a.name !== 'data-st-consent-run') s.setAttribute(a.name, a.value); });
      s.text = old.text; old.replaceWith(s);
    });
    $$('[data-st-embed][data-st-consent-cat]').forEach(function (e) { if (allowed(e.getAttribute('data-st-consent-cat'))) load(e); });
  }
  function start() {
    banner = $('[data-st-consent]'); state = read(); sync();
    if (banner) banner.hidden = !!state && !state.partial;   // "Always load" on one embed does not answer the banner
    run();
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-consent-choice]');
    if (b) { e.preventDefault(); save(b.getAttribute('data-st-consent-choice'), b.closest('form, dialog, [data-st-consent-scope]')); return; }
    var o = e.target.closest && e.target.closest('[data-st-consent-open]');
    if (o) { var d = $(o.getAttribute('data-st-consent-open')); if (d && d.showModal) { sync(); d.showModal(); } }
  });

  /* ---------- click-to-load embed (maps, video, social posts) ---------- */
  function load(box) {
    if (box.__st) return; box.__st = 1;
    var u; try { u = new URL(box.getAttribute('data-src') || '', location.href); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol)) return;   // only web pages load in the frame, never javascript: or data: URLs
    var f = D.createElement('iframe');
    f.src = u.href; f.title = box.getAttribute('data-title') || 'Embedded content';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer';
    if (box.hasAttribute('data-sandbox')) f.setAttribute('sandbox', box.getAttribute('data-sandbox'));
    if (box.hasAttribute('data-allow')) f.setAttribute('allow', box.getAttribute('data-allow'));
    box.replaceChildren(f); emit(box, 'st:load', { src: f.src });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-embed-load]'); if (!b) return;
    var box = b.closest('[data-st-embed]'); if (!box) return;
    var always = $('input[data-st-embed-always]', box), cat = box.getAttribute('data-st-consent-cat');
    if (always && always.checked && cat) { if (!state) state = { cats: {}, at: new Date().toISOString(), partial: true }; state.cats[cat] = true; store(); sync(); run(); emit(D, 'st:consent', { cats: state.cats }); }   // other embeds of this kind load too
    load(box); var f = $('iframe', box); if (f) f.focus();
  });

  // Strand.init(root) after a page swap (Livewire, Turbo) finds the new banner and embeds
  var b0 = S.init; S.init = function (r) { b0(r); start(); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
  S.consent = { allowed: allowed, choice: function () { return state ? JSON.parse(JSON.stringify(state.cats)) : null; }, set: save };
})();
/* ===== Strand carousel module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit;
  function still() { return W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }

  function carousel(c) {
    if (c.__st) return; c.__st = 1;
    var track = $('.st-carousel-track', c), slides = $$('.st-carousel-slide', track), status = $('.st-carousel-status', c), play = $('[data-st-carousel-play]', c), idx = 0, timer = 0, paused = false;
    if (!track || !slides.length) return;
    slides.forEach(function (s, i) { s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', (i + 1) + ' of ' + slides.length); });
    function show(i, quiet) {
      idx = (i + slides.length) % slides.length;
      // the browser works out the scroll position, in either reading direction
      slides[idx].scrollIntoView({ inline: 'start', block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
      if (!quiet) emit(c, 'st:change', { index: idx });
    }
    function current() {   // the slide nearest the start edge, after a swipe or scroll
      var r = track.getBoundingClientRect(), rtl = getComputedStyle(track).direction === 'rtl', best = 0, d = Infinity;
      slides.forEach(function (s, i) { var b = s.getBoundingClientRect(), x = Math.abs(rtl ? r.right - b.right : b.left - r.left); if (x < d) { d = x; best = i; } });
      return best;
    }
    function label() { if (status) status.textContent = (idx + 1) + ' of ' + slides.length; }
    var raf = 0;
    track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; idx = current(); label(); }); }, { passive: true });
    c.addEventListener('click', function (e) {
      if (e.target.closest('[data-st-prev]')) show(idx - 1);
      else if (e.target.closest('[data-st-next]')) show(idx + 1);
      else if (e.target.closest('[data-st-carousel-play]')) { paused = !paused; if (!paused) c.__hold = 0; sync(); }   // Play is a request: start now, even under the pointer
    });
    track.addEventListener('keydown', function (e) { var k = key(e); if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); show(idx + (k === 'ArrowRight' ? 1 : -1)); } });
    if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
    if (!track.hasAttribute('aria-label')) track.setAttribute('aria-label', 'Slides');
    // Autoplay only when asked for, never with reduced motion, and always with a pause button (WCAG 2.2.2).
    // As in the WAI-ARIA carousel pattern: a mouse over the carousel pauses it until the mouse leaves;
    // keyboard focus moving into it stops it until Play is pressed. Touch does neither, because a tap
    // also fires mouse events, and phones may never send the matching "leave".
    var every = parseInt(c.getAttribute('data-autoplay'), 10);
    function sync() {
      clearInterval(timer); timer = 0;
      var on = every > 0 && !still() && !paused && !c.__hold;
      if (on) timer = setInterval(function () { show(idx + 1, true); }, every);
      if (status) status.setAttribute('aria-live', on ? 'off' : 'polite');
      if (play) {   // the button says what it will do; an icon-only button gets the words as its name
        var t = paused ? (play.getAttribute('data-play-label') || 'Play') : (play.getAttribute('data-pause-label') || 'Pause');
        play.hidden = !(every > 0) || still(); play.removeAttribute('aria-pressed');
        if (play.children.length) play.setAttribute('aria-label', t + ' slides'); else play.textContent = t;
      }
    }
    ['pointerenter', 'pointerleave'].forEach(function (n) { c.addEventListener(n, function (e) { if (e.pointerType === 'mouse') { c.__hold = n === 'pointerenter' ? 1 : 0; sync(); } }); });
    c.addEventListener('focusin', function (e) { if (every > 0 && !paused && e.target.matches(':focus-visible')) { paused = true; sync(); } });
    label(); sync();
  }
  hook(function (r) { $$('.st-carousel', r).forEach(carousel); });
  S.carousel = carousel;
})();
/* ===== Strand tour module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function still() { return W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* Steps come from elements with data-st-tour="1", "2"... (title in data-st-tour-title, text in
     data-st-tour-text) or from Strand.tour([{ el, title, text }]). A tour starts only when asked. */
  var box = null, steps = [], at = 0, back = null;
  function fromPage() {
    return $$('[data-st-tour]').sort(function (a, b) { return parseFloat(a.getAttribute('data-st-tour')) - parseFloat(b.getAttribute('data-st-tour')); })
      .map(function (el) { return { el: el, title: el.getAttribute('data-st-tour-title'), text: el.getAttribute('data-st-tour-text') }; });
  }
  function place(target) {
    var r = target.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, vw = W.innerWidth, vh = W.innerHeight;
    var top = r.bottom + 12 + h <= vh - 8 ? r.bottom + 12 : Math.max(8, r.top - h - 12);
    var rtl = getComputedStyle(target).direction === 'rtl', left = rtl ? r.right - w : r.left;
    box.style.top = top + 'px'; box.style.left = Math.max(8, Math.min(left, vw - w - 8)) + 'px';
  }
  function draw() {
    $$('.st-tour-target').forEach(function (t) { t.classList.remove('st-tour-target'); });
    var s = steps[at], el = typeof s.el === 'string' ? $(s.el) : s.el, last = at === steps.length - 1;
    box.innerHTML = '<h2 id="st-tour-title">' + esc(s.title) + '</h2><p>' + esc(s.text) + '</p><div class="st-tour-foot"><span class="st-tour-count">' + (at + 1) + ' of ' + steps.length + '</span>' +
      '<button type="button" class="st-btn st-btn--sm st-btn--ghost" data-tour="end">Skip tour</button>' + (at ? '<button type="button" class="st-btn st-btn--sm" data-tour="back">Back</button>' : '') +
      '<button type="button" class="st-btn st-btn--sm st-btn--primary" data-tour="next">' + (last ? 'Done' : 'Next') + '</button></div>';
    if (el) { el.classList.add('st-tour-target'); el.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); setTimeout(function () { if (box) place(el); }, still() ? 0 : 300); place(el); }
    $('[data-tour="next"]', box).focus();
    emit(D, 'st:tour', { step: at, total: steps.length });
  }
  function end(done) {
    if (!box) return;
    $$('.st-tour-target').forEach(function (t) { t.classList.remove('st-tour-target'); });
    box.remove(); box = null; W.removeEventListener('resize', onResize); D.removeEventListener('scroll', onResize, true);
    if (back && back.focus) back.focus();
    emit(D, 'st:tourend', { completed: !!done, step: at });
  }
  function onResize() { var s = steps[at], el = s && (typeof s.el === 'string' ? $(s.el) : s.el); if (el && box) place(el); }
  function tour(list) {
    steps = (list || fromPage()).filter(function (s) { return typeof s.el !== 'string' || $(s.el); }); if (!steps.length) return;
    end(false); at = 0; back = D.activeElement;
    box = D.createElement('div'); box.className = 'st-tour'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'st-tour-title');
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-tour]'); if (!a) return; a = a.getAttribute('data-tour');
      if (a === 'end') end(false); else if (a === 'back') { at--; draw(); } else if (at === steps.length - 1) end(true); else { at++; draw(); }
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); end(false); } });
    D.body.appendChild(box); W.addEventListener('resize', onResize); D.addEventListener('scroll', onResize, { capture: true, passive: true }); draw();   // any scrolling box can move the target
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-st-tour-start]'); if (b) tour(); });
  S.tour = tour; S.tour.end = function () { end(false); };
})();
/* ===== Strand nav module ===== */
(function () {
  'use strict';
  var U = window.Strand.u;
  var $$ = U.$$;
  var D = document, S = window.Strand;
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  function slug(t) { return t.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section'; }

  /* in-page navigation: <nav class="st-toc" data-st-toc="article" data-levels="h2,h3"> lists the headings
     of that element (main by default) and gives any heading without an id one. Core marks the current one. */
  function toc(nav) {
    if (nav.__st) return; nav.__st = 1;
    var root = D.querySelector(nav.getAttribute('data-st-toc') || 'main') || D.body, lv = (nav.getAttribute('data-levels') || 'h2').toLowerCase();
    var hs = $$(lv, root).filter(function (h) { return !nav.contains(h) && !h.closest('[hidden],dialog,.st-sr') && h.textContent.trim(); });
    if (hs.length < 2) return;
    var top = lv.split(',')[0].trim(), ol = D.createElement('ol'), sub = null;
    hs.forEach(function (h) {
      if (!h.id) { var b = slug(h.textContent), id = b, n = 2; while (D.getElementById(id)) id = b + '-' + n++; h.id = id; }
      var li = D.createElement('li'), a = D.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent.trim(); li.appendChild(a);
      if (h.tagName.toLowerCase() === top || !ol.lastElementChild) { ol.appendChild(li); sub = null; }
      else { if (!sub) { sub = D.createElement('ol'); ol.lastElementChild.appendChild(sub); } sub.appendChild(li); }
    });
    nav.appendChild(ol); S.init(nav);
  }
  hook(function (r) { $$('[data-st-toc]', r).forEach(toc); });
  S.toc = toc;
})();
/* ===== Strand pickers module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit;
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mins(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; }

  /* time picker: <div data-st-time data-name="from" data-min="07:00" data-max="22:00" data-step="30" data-input-id="qf">
     becomes a searchable list of times in the visitor's own format; the form gets HH:MM in a hidden input */
  function time(h) {
    if (h.__st) return; h.__st = 1;
    var lo = mins(h.getAttribute('data-min')), hi = mins(h.getAttribute('data-max')), step = +h.getAttribute('data-step') || 30, o = [];
    if (lo == null) lo = 0; if (hi == null) hi = 1439; if (!(step > 0)) step = 30;   // a step of 0 or less would never end
    var loc = h.closest('[lang]'); loc = loc && loc.getAttribute('lang') || undefined;
    for (var m = lo; m <= hi; m += step) o.push({ value: pad(m / 60 | 0) + ':' + pad(m % 60), label: new Date(2000, 0, 1, m / 60 | 0, m % 60).toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' }) });
    h.setAttribute('data-options', JSON.stringify(o)); h.setAttribute('data-st-combo', 'search');
    if (!h.hasAttribute('data-placeholder')) h.setAttribute('data-placeholder', o[0] ? o[0].label : '');
    var name = h.getAttribute('data-name'), out = null;
    if (name) { out = D.createElement('input'); out.type = 'hidden'; out.name = name; out.value = h.getAttribute('data-value') || ''; h.after(out); }
    h.addEventListener('st:change', function (e) { if (out) out.value = e.detail.value; });
    S.init(h.parentNode);
    var inp = $('input', h); if (inp && h.getAttribute('data-input-id')) inp.id = h.getAttribute('data-input-id');
  }

  /* date range: <div class="st-daterange" data-st-range> with input[data-st-range-start], input[data-st-range-end] (type=date)
     and an optional <output data-st-range-out>; the end can never be before the start */
  function range(r) {
    if (r.__st) return; r.__st = 1;
    var a = $('[data-st-range-start]', r), b = $('[data-st-range-end]', r), out = $('[data-st-range-out]', r);
    if (!a || !b) return;
    function upd(quiet) {
      if (a.value) b.min = a.value; else b.removeAttribute('min');
      if (b.value) a.max = b.value; else a.removeAttribute('max');
      var n = a.value && b.value ? Math.round((Date.parse(b.value) - Date.parse(a.value)) / 864e5) + (r.hasAttribute('data-inclusive') ? 1 : 0) : null;
      if (out) out.textContent = n == null || n < 0 ? '' : n === 1 ? (r.getAttribute('data-one') || '1 day') : n + ' ' + (r.getAttribute('data-unit') || 'days');
      if (!quiet) emit(r, 'st:change', { start: a.value, end: b.value, length: n });
    }
    a.addEventListener('change', function () { upd(); }); b.addEventListener('change', function () { upd(); }); upd(true);
  }

  /* colour: <div class="st-color"><input type="color" aria-label="Pick a colour"><input class="st-input" id="..."></div> */
  function color(c) {
    if (c.__st) return; c.__st = 1;
    var p = $('input[type="color"]', c), t = $('input:not([type="color"])', c); if (!p || !t) return;
    if (!t.value) t.value = p.value;
    if (!t.hasAttribute('pattern')) t.pattern = '#?[0-9a-fA-F]{6}';
    if (!t.hasAttribute('data-error')) t.setAttribute('data-error', 'Enter a colour as 6 hex digits, like #3366cc.');
    p.addEventListener('input', function () { t.value = p.value; emit(c, 'st:change', { value: p.value }); });
    t.addEventListener('input', function () { var v = t.value.trim(); if (/^#?[0-9a-f]{6}$/i.test(v)) { p.value = (v[0] === '#' ? v : '#' + v).toLowerCase(); emit(c, 'st:change', { value: p.value }); } });
  }

  /* file input: <input type="file" class="st-file-input" data-st-files="#list" data-max-size="5"> (megabytes) */
  function size(n) { return n < 1024 ? n + ' bytes' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB'; }
  function files(inp) {
    if (inp.__st) return; inp.__st = 1;
    var list = $(inp.getAttribute('data-st-files')), max = parseFloat(inp.getAttribute('data-max-size'));
    inp.addEventListener('change', function () {
      var fs = Array.prototype.slice.call(inp.files || []), big = max > 0 && fs.filter(function (f) { return f.size > max * 1048576; })[0];
      inp.setCustomValidity(big ? 'Choose a file smaller than ' + max + ' MB. ' + big.name + ' is ' + size(big.size) + '.' : '');
      if (list) { list.textContent = ''; fs.forEach(function (f) { var li = D.createElement('li'), s = D.createElement('small'); li.textContent = f.name; s.textContent = size(f.size); li.appendChild(s); list.appendChild(li); }); }
      emit(inp, 'st:change', { files: fs });
    });
  }

  /* signature pad: <div class="st-signature" data-st-signature> with a canvas, input[data-st-sig-typed], a hidden input and [data-st-sig-clear] */
  function signature(s) {
    if (s.__st) return; s.__st = 1;
    var cv = $('canvas', s), clr = $('[data-st-sig-clear]', s), out = $('input[type="hidden"]', s), typed = $('input[data-st-sig-typed]', s), st = $('[data-st-sig-status]', s), ctx, on = false, drawn = false;
    if (!cv) return;
    function setup() {
      var r = cv.getBoundingClientRect(), d = W.devicePixelRatio || 1, img = drawn ? cv.toDataURL() : null;
      if (!r.width) return;
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      ctx = cv.getContext('2d'); ctx.scale(d, d); ctx.lineWidth = 2; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = getComputedStyle(cv).color;
      if (img) { var i = new Image(); i.onload = function () { ctx.drawImage(i, 0, 0, r.width, r.height); }; i.src = img; }
    }
    setup(); if ('ResizeObserver' in W) new ResizeObserver(function () { if (!on) setup(); }).observe(cv);
    function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    // the pad draws in the text colour, which is light in dark mode; the saved image is always black ink
    function ink() { var c = D.createElement('canvas'), x = c.getContext('2d'); c.width = cv.width; c.height = cv.height; x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); return c.toDataURL('image/png'); }
    function save() {
      var t = typed ? typed.value.trim() : '';
      if (out) out.value = drawn ? ink() : t ? 'typed:' + t : '';
      s.toggleAttribute('data-signed', drawn || !!t);
      emit(s, 'st:change', { drawn: drawn, typed: t });
    }
    cv.addEventListener('pointerdown', function (e) { if (!ctx) setup(); on = true; cv.setPointerCapture(e.pointerId); var p = pt(e); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + .1, p[1] + .1); ctx.stroke(); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!on) return; var p = pt(e); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
    function end() { if (!on) return; on = false; drawn = true; if (st) st.textContent = 'Signature drawn.'; save(); }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    if (clr) clr.addEventListener('click', function () { if (ctx) ctx.clearRect(0, 0, cv.width, cv.height); drawn = false; if (st) st.textContent = 'Signature cleared.'; save(); });
    if (typed) typed.addEventListener('input', save);
    s.stSignature = { clear: function () { clr && clr.click(); }, drawn: function () { return drawn; } };
  }

  hook(function (r) {
    $$('[data-st-time]', r).forEach(time); $$('[data-st-range]', r).forEach(range); $$('.st-color', r).forEach(color);
    $$('input[type="file"][data-st-files], input[type="file"][data-max-size]', r).forEach(files); $$('[data-st-signature]', r).forEach(signature);
  });
})();
/* ===== Strand qr module ===== */
(function () {
  'use strict';
  var D = document, S = window.Strand;
  /* A QR code encoder (byte mode, versions 1-10, error correction L/M/Q/H), after the ISO/IEC 18004 steps
     as set out by Project Nayuki. Draws an SVG: dark modules on white with a 4-module quiet zone. */
  var ECC = [[0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24], [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28]];
  var BLK = [[0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4], [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8], [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8]];
  var FMT = [1, 0, 3, 2];   // format bits for L, M, Q, H
  function bit(x, i) { return ((x >>> i) & 1) !== 0; }
  function raw(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function cap(v, e) { return Math.floor(raw(v) / 8) - ECC[e][v] * BLK[e][v]; }
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
  function divisor(d) { var r = []; for (var i = 0; i < d - 1; i++) r.push(0); r.push(1); var root = 1; for (i = 0; i < d; i++) { for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function rem(data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
  function utf8(s) { var u = unescape(encodeURIComponent(s)), a = []; for (var i = 0; i < u.length; i++) a.push(u.charCodeAt(i)); return a; }

  function encode(text, level) {
    var e = 'LMQH'.indexOf((level || 'M').toUpperCase()); if (e < 0) e = 1;
    var data = utf8(text), v, bits = [];
    for (v = 1; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + data.length * 8 <= cap(v, e) * 8) break;
    if (v > 10) throw new RangeError('Text too long for a QR code here (' + data.length + ' bytes)');
    function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(function (b) { put(b, 8); });
    var max = cap(v, e) * 8; put(0, Math.min(4, max - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < max; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var cw = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
    // error correction, split into blocks and interleaved
    var nb = BLK[e][v], el = ECC[e][v], rc = Math.floor(raw(v) / 8), ns = nb - rc % nb, sl = Math.floor(rc / nb), dv = divisor(el), blocks = [], k = 0;
    for (i = 0; i < nb; i++) { var d = cw.slice(k, k + sl - el + (i < ns ? 0 : 1)); k += d.length; var c = rem(d, dv); if (i < ns) d.push(0); blocks.push(d.concat(c)); }
    var all = []; for (i = 0; i < blocks[0].length; i++) for (j = 0; j < nb; j++) if (i !== sl - el || j >= ns) all.push(blocks[j][i]);
    // the grid
    var n = v * 4 + 17, m = [], fn = [];
    for (i = 0; i < n; i++) { m.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    function set(x, y, on) { m[y][x] = on; fn[y][x] = true; }
    for (i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (p) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var q = Math.max(Math.abs(dx), Math.abs(dy)), x = p[0] + dx, y = p[1] + dy; if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, q !== 2 && q !== 4); } });
    if (v > 1) {
      var na = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (var ps = n - 7; pos.length < na; ps -= step) pos.splice(1, 0, ps);
      for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
        for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) set(pos[i] + ax, pos[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
      }
    }
    function format(mask) {
      var dt = FMT[e] << 3 | mask, r = dt; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var f = (dt << 10 | r) ^ 0x5412;
      for (i = 0; i <= 5; i++) set(8, i, bit(f, i));
      set(8, 7, bit(f, 6)); set(8, 8, bit(f, 7)); set(7, 8, bit(f, 8));
      for (i = 9; i < 15; i++) set(14 - i, 8, bit(f, i));
      for (i = 0; i < 8; i++) set(n - 1 - i, 8, bit(f, i));
      for (i = 8; i < 15; i++) set(8, n - 15 + i, bit(f, i));
      set(8, n - 8, true);
    }
    format(0);
    if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); var vb = v << 12 | r; for (i = 0; i < 18; i++) { var a = n - 11 + i % 3, bb = Math.floor(i / 3); set(a, bb, bit(vb, i)); set(bb, a, bit(vb, i)); } }
    // data, in the zigzag order
    var t = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
        if (!fn[y][x] && t < all.length * 8) { m[y][x] = bit(all[t >>> 3], 7 - (t & 7)); t++; }
      }
    }
    function flip(mask) {
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        var inv = [(x + y) % 2, y % 2, x % 3, (x + y) % 3, (Math.floor(x / 3) + Math.floor(y / 2)) % 2, x * y % 2 + x * y % 3, (x * y % 2 + x * y % 3) % 2, ((x + y) % 2 + x * y % 3) % 2][mask] === 0;
        if (!fn[y][x] && inv) m[y][x] = !m[y][x];
      }
    }
    function penalty() {   // the four penalty rules of the standard, so the chosen mask scans easily
      var p = 0, dark = 0, x, y;
      function line(get) {
        for (var a = 0; a < n; a++) {
          var run = 1, s = '';
          for (var b = 0; b < n; b++) { var c = get(a, b); s += c ? '1' : '0'; if (b && c === get(a, b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
          s = '0000' + s + '0000'; for (var q = s.indexOf('1011101'); q >= 0; q = s.indexOf('1011101', q + 1)) { if (s.substr(q - 4, 4) === '0000' || s.substr(q + 7, 4) === '0000') p += 40; }
        }
      }
      line(function (a, b) { return m[a][b]; }); line(function (a, b) { return m[b][a]; });
      for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) dark++;
      return p + (Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10;
    }
    var best = 0, low = Infinity;
    for (var mk = 0; mk < 8; mk++) { flip(mk); format(mk); var pp = penalty(); if (pp < low) { low = pp; best = mk; } flip(mk); }
    flip(best); format(best);
    return m;
  }
  function svg(text, level, label) {
    var m = encode(text, level), n = m.length, q = 4, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
    return '<svg class="st-qr-code" viewBox="0 0 ' + (n + 2 * q) + ' ' + (n + 2 * q) + '" role="img" aria-label="' + S.u.esc(label || 'QR code') + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
  }
  // <div class="st-qr" data-st-qr="https://..." data-ecl="M" data-label="QR code for your profile link"></div>
  function draw(el) {
    if (el.__st) return; el.__st = 1;
    try { el.insertAdjacentHTML('afterbegin', svg(el.getAttribute('data-st-qr'), el.getAttribute('data-ecl'), el.getAttribute('data-label'))); }
    catch (err) { el.setAttribute('data-error', err.message); }
  }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  hook(function (r) { Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-qr]'), draw); });
  S.qr = { matrix: encode, svg: svg };
})();
/* ===== Strand data module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, emit = U.emit, esc = U.esc;
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }

  /* ---------- diff view ---------- */
  function lines(A, B) {   // line diff from the longest common subsequence
    // lines that match at the start and end are kept as they are, so the table only covers the changed middle
    var p = 0, s = 0, t = [], i, j, out = [];
    while (p < A.length && p < B.length && A[p] === B[p]) { out.push([' ', A[p], p + 1, p + 1]); p++; }
    while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
    var a = A.slice(p, A.length - s), b = B.slice(p, B.length - s), n = a.length, m = b.length;
    for (i = 0; i <= n; i++) { t.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    for (i = 0, j = 0; i < n || j < m;) {
      if (i < n && j < m && a[i] === b[j]) { out.push([' ', a[i], p + i + 1, p + j + 1]); i++; j++; }
      else if (j < m && (i >= n || t[i][j + 1] >= t[i + 1][j])) { out.push(['+', b[j], '', p + j + 1]); j++; }
      else { out.push(['-', a[i], p + i + 1, '']); i++; }
    }
    for (i = s; i > 0; i--) out.push([' ', A[A.length - i], A.length - i + 1, B.length - i + 1]);
    return out;
  }
  function diff(el) {
    if (el.__st) return; el.__st = 1;
    function src(k) { var s = el.getAttribute('data-' + k), t = s ? $(s) : $('template[data-' + k + ']', el); return t ? (t.content ? t.content.textContent : t.textContent).replace(/^\n/, '').replace(/\s+$/, '') : ''; }
    var d = lines(src('before').split('\n'), src('after').split('\n')), ctx = parseInt(el.getAttribute('data-context'), 10), add = 0, del = 0, rows = '', keep = d.map(function () { return false; });
    if (!(ctx >= 0)) ctx = 3;   // missing, negative or not a number
    d.forEach(function (r, i) { if (r[0] !== ' ') { if (r[0] === '+') add++; else del++; for (var k = Math.max(0, i - ctx); k <= Math.min(d.length - 1, i + ctx); k++) keep[k] = true; } });
    for (var i = 0; i < d.length; i++) {
      if (!keep[i]) { var s = i; while (i < d.length && !keep[i]) i++; rows += '<tr class="st-diff-skip"><td colspan="4">' + (i - s) + ' unchanged line' + (i - s === 1 ? '' : 's') + '</td></tr>'; i--; continue; }
      var r = d[i], k = r[0] === '+' ? 'add' : r[0] === '-' ? 'del' : '', tag = k === 'add' ? 'ins' : k === 'del' ? 'del' : '';
      rows += '<tr' + (k ? ' class="st-diff-' + k + '"' : '') + '><td class="st-diff-n">' + r[2] + '</td><td class="st-diff-n">' + r[3] + '</td><td class="st-diff-s">' +
        (k ? '<span aria-hidden="true">' + r[0] + '</span><span class="st-sr">' + (k === 'add' ? 'Added' : 'Removed') + '</span>' : '') + '</td><td>' + (tag ? '<' + tag + '>' + esc(r[1]) + '</' + tag + '>' : esc(r[1])) + '</td></tr>';
    }
    var cap = add + ' line' + (add === 1 ? '' : 's') + ' added, ' + del + ' removed';
    el.innerHTML = '<table><caption>' + esc(el.getAttribute('data-title') ? el.getAttribute('data-title') + ': ' : '') + cap + '</caption><thead class="st-sr"><tr><th>Old line</th><th>New line</th><th>Change</th><th>Text</th></tr></thead><tbody>' + rows + '</tbody></table>';
    emit(el, 'st:diff', { added: add, removed: del });
  }

  /* ---------- virtual list: Strand.vlist(el, { count, row, render(i) }) ---------- */
  function vlist(el, o) {
    var rh = function () { return (typeof o.row === 'function' ? o.row() : o.row) || 48; }, row = rh(), inner = D.createElement('div'), a = -1, b = -1, raf = 0;
    inner.className = 'st-vlist-inner'; inner.setAttribute('role', 'none'); el.replaceChildren(inner);
    if (!el.hasAttribute('role')) el.setAttribute('role', 'list');
    if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
    function draw(force) {
      raf = 0; inner.style.blockSize = o.count * row + 'px';
      var top = el.scrollTop, h = el.clientHeight || 480, na = Math.max(0, Math.floor(top / row) - 5), nb = Math.min(o.count, Math.ceil((top + h) / row) + 5);
      if (!force && na === a && nb === b) return; a = na; b = nb;
      var f = D.createDocumentFragment();   // styles go through the DOM, not style attributes, so a strict CSP allows them
      for (var i = a; i < b; i++) {
        var r = D.createElement('div'); r.className = 'st-vlist-row'; r.setAttribute('role', 'listitem'); r.setAttribute('aria-setsize', o.count); r.setAttribute('aria-posinset', i + 1);
        r.style.top = i * row + 'px'; r.style.blockSize = row + 'px'; r.innerHTML = o.render(i); f.appendChild(r);
      }
      inner.replaceChildren(f); emit(el, 'st:range', { first: a, last: b - 1, count: o.count });
    }
    el.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { draw(); }); }, { passive: true });
    if ('ResizeObserver' in W) new ResizeObserver(function () { var n = rh(); draw(n !== row && (row = n)); }).observe(el);
    draw(true);
    return { refresh: function (count) { if (count != null) o.count = count; draw(true); }, scrollTo: function (i) { el.scrollTop = i * row; draw(); } };
  }

  hook(function (r) { Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-diff]'), diff); });
  S.diff = diff; S.diff.lines = lines; S.vlist = vlist;
})();
/* Strand theme module: accent colour from hex/RGB/HSL, image, screen or palette.
   Generates contrast-safe light and dark tokens, persists them, exports and imports. */
(function () {
  'use strict';
  var W = window, D = document, S = W.Strand = W.Strand || {};
  var KEY = 'st-theme', STYLE_ID = 'st-theme-style', sheet = null;
  var WHITE = '#ffffff', BLACK = '#0a0a0b', CANVAS = { light: '#ffffff', dark: '#09090b' };
  var DEFAULTS = { accent: '#d92d1a', radius: 8, accent2: null, tint: { color: null, amount: 50 }, density: 'default', heading: 'sans', pill: true };
  /* Control heights (default, small, large) per density, and the face and weight per heading style. */
  var DENSITY = { compact: [32, 24, 40], default: [36, 28, 44], comfortable: [40, 32, 48] };
  var HEADING = { sans: ['var(--font-sans)', 600], serif: ['var(--font-serif)', 400], system: ['ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', 650], mono: ['var(--font-mono)', 600] };
  /* Curated starting points. Each runs through the same contrast-safe derivation as a custom theme. */
  var THEMES = [
    { id: 'ember', name: 'Ember', accent: '#d92d1a', accent2: '#e8590c', tint: null, radius: 8 },
    { id: 'ocean', name: 'Ocean', accent: '#0e7490', accent2: '#2563eb', tint: '#0ea5e9', amount: 35, radius: 10 },
    { id: 'forest', name: 'Forest', accent: '#15803d', accent2: '#a16207', tint: '#16a34a', amount: 30, radius: 6 },
    { id: 'violet', name: 'Violet', accent: '#6d28d9', accent2: '#db2777', tint: '#7c3aed', amount: 35, radius: 14 },
    { id: 'slate', name: 'Slate', accent: '#334155', accent2: '#0891b2', tint: '#64748b', amount: 40, radius: 4 },
    { id: 'sand', name: 'Sand', accent: '#b45309', accent2: '#65a30d', tint: '#d97706', amount: 45, radius: 12 },
    { id: 'rose', name: 'Rose', accent: '#be185d', accent2: '#7c3aed', tint: '#f43f5e', amount: 30, radius: 16 },
    { id: 'mono', name: 'Mono', accent: '#3f3f46', accent2: '#71717a', tint: null, radius: 2 }
  ];
  /* Personalities change more than colour: corners, density and the heading face, so the same markup reads as a different brand. */
  var PERSONAS = [
    { id: 'ledger', name: 'Ledger', note: 'Dense and square, for finance and admin', accent: '#0f766e', accent2: '#1e40af', tint: '#64748b', amount: 25, radius: 3, density: 'compact', heading: 'system', pill: false },
    { id: 'gazette', name: 'Gazette', note: 'Serif headings and paper tones, for editorial', accent: '#9f1239', accent2: '#374151', tint: '#d6a756', amount: 30, radius: 0, density: 'comfortable', heading: 'serif', pill: false },
    { id: 'civic', name: 'Civic', note: 'Plain, square and roomy, for public services', accent: '#1d4ed8', accent2: '#0f766e', tint: null, radius: 0, density: 'comfortable', heading: 'system', pill: false },
    { id: 'studio', name: 'Studio', note: 'Soft and rounded, for creative products', accent: '#7c3aed', accent2: '#db2777', tint: '#a78bfa', amount: 30, radius: 16, density: 'default', heading: 'sans', pill: true }
  ];
  /* Original neutrals, and how far each moves toward the tint colour at 100%. Text is re-checked for contrast after mixing. */
  var NEUTRALS = {
    light: { '--canvas': ['#ffffff', .10], '--surface': ['#ffffff', .05], '--surface-sunken': ['#f4f4f5', .16], '--surface-raised': ['#ffffff', .05], '--ink': ['#18181b', .14], '--ink-muted': ['#52525b', .18], '--ink-subtle': ['#6b6b75', .18], '--line': ['#e4e4e7', .22], '--line-strong': ['#d4d4d8', .26], '--line-control': ['#878791', .25] },
    dark: { '--canvas': ['#09090b', .10], '--surface': ['#141417', .14], '--surface-sunken': ['#0c0c0e', .08], '--surface-raised': ['#1c1c21', .17], '--ink': ['#f4f4f5', .08], '--ink-muted': ['#a1a1aa', .12], '--ink-subtle': ['#8d8d97', .12], '--line': ['#27272a', .20], '--line-strong': ['#3f3f46', .22], '--line-control': ['#71717a', .20] }
  };
  var PRESETS = ['#d92d1a', '#e8590c', '#d97706', '#65a30d', '#0b7a52', '#0891b2', '#2563eb', '#4f46e5', '#7c3aed', '#c026d3', '#db2777', '#475569'];

  /* ---------- colour maths ---------- */
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  var hx = function (n) { return ('0' + Math.round(clamp(n, 0, 255)).toString(16)).slice(-2); };
  function toHex(c) { return '#' + hx(c[0]) + hx(c[1]) + hx(c[2]); }
  function fromHex(h) { h = h.replace('#', ''); if (h.length < 6) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function rgb2hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s * 100, l * 100];
  }
  function hsl2rgb(c) {
    var h = ((c[0] % 360) + 360) % 360, s = clamp(c[1], 0, 100) / 100, l = clamp(c[2], 0, 100) / 100, a = s * Math.min(l, 1 - l);
    var f = function (n) { var k = (n + h / 30) % 12; return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; };
    return [f(0), f(8), f(4)];
  }
  function rgb2hsv(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = rgb2hsl(c)[0]; return [h, mx ? d / mx * 100 : 0, mx * 100]; }
  function rgb2cmyk(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, k = 1 - Math.max(r, g, b); if (k === 1) return [0, 0, 0, 100]; return [(1 - r - k) / (1 - k) * 100, (1 - g - k) / (1 - k) * 100, (1 - b - k) / (1 - k) * 100, k * 100]; }
  function lum(c) { var a = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
  function contrast(a, b) { var x = lum(fromHex(a)), y = lum(fromHex(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function mix(a, b, t) { var x = fromHex(a), y = fromHex(b); return toHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function shift(hex, dl) { var h = rgb2hsl(fromHex(hex)); return toHex(hsl2rgb([h[0], h[1], h[2] + dl])); }
  /* move lightness away from bg until contrast reaches min; returns the colour */
  function ensure(hex, bg, min, dir) {
    var h = rgb2hsl(fromHex(hex)), out = hex, i = 0;
    while (contrast(out, bg) < min && i++ < 100) { h[2] += dir; if (h[2] < 0 || h[2] > 100) break; out = toHex(hsl2rgb(h)); }
    return out;
  }
  var probe;
  /* parse any CSS colour (hex, rgb(), hsl(), names) into #rrggbb, or null */
  function parse(str) {
    if (typeof str !== 'string') return null;
    str = str.trim();
    if (/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(str)) return '#' + str.replace('#', '').toLowerCase().replace(/^([0-9a-f])([0-9a-f])([0-9a-f])$/, '$1$1$2$2$3$3');
    if (/^#[0-9a-f]{8}$/i.test(str)) return str.slice(0, 7).toLowerCase();
    var m = str.match(/^(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})$/);
    if (m) return toHex([m[1], m[2], m[3]].map(Number));
    if (!/^[a-z]+$|^(rgb|hsl)a?\(/i.test(str)) return null;
    try {
      probe = probe || D.createElement('canvas').getContext('2d');
      probe.fillStyle = '#010203'; probe.fillStyle = str;
      var v = probe.fillStyle; if (v === '#010203' && !/^#010203$/i.test(str)) return null;
      return /^#/.test(v) ? v : (m = v.match(/(\d+),\s*(\d+),\s*(\d+)/)) ? toHex([m[1], m[2], m[3]].map(Number)) : null;
    } catch (e) { return null; }
  }
  function formats(hex) {
    var c = fromHex(hex), l = rgb2hsl(c), v = rgb2hsv(c), k = rgb2cmyk(c), r = Math.round;
    return { HEX: hex.toUpperCase(), RGB: 'rgb(' + c.join(', ') + ')', HSL: 'hsl(' + r(l[0]) + ', ' + r(l[1]) + '%, ' + r(l[2]) + '%)', HSV: 'hsv(' + r(v[0]) + ', ' + r(v[1]) + '%, ' + r(v[2]) + '%)', CMYK: 'cmyk(' + k.map(r).join('%, ') + '%)' };
  }
  var STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  function scale(hex) {
    var t = [.9, .8, .64, .46, .24], s = [.16, .32, .5, .68, .84], out = {};
    STEPS.forEach(function (k, i) { out[k] = i < 5 ? mix(hex, WHITE, t[i]) : i === 5 ? hex : mix(hex, '#000000', s[i - 6]); });
    return out;
  }
  function harmonies(hex) {
    var h = rgb2hsl(fromHex(hex)), at = function (d) { return toHex(hsl2rgb([h[0] + d, h[1], h[2]])); };
    return { Complementary: [hex, at(180)], Analogous: [at(-30), hex, at(30)], 'Split complementary': [hex, at(150), at(210)], Triadic: [hex, at(120), at(240)], Tetradic: [hex, at(90), at(180), at(270)], Monochrome: [shift(hex, -24), hex, shift(hex, 24)] };
  }

  /* ---------- tokens from a seed ---------- */
  function onAccent(bg) { return contrast(bg, WHITE) >= contrast(bg, BLACK) ? WHITE : BLACK; }
  function neutrals(m, tint, amount) {
    var base = NEUTRALS[m], o = {}, k = clamp(amount, 0, 100) / 100, dark = m === 'dark';
    Object.keys(base).forEach(function (n) { o[n] = tint && k ? mix(base[n][0], tint, base[n][1] * k * 2) : base[n][0]; });
    if (tint && k) {                                                            /* text must stay readable on every tinted surface */
      var worst = dark ? ['--surface-raised', '--surface'] : ['--surface-sunken', '--canvas'];
      var bg = worst.map(function (w) { return o[w]; }).sort(function (x, y) { return lum(fromHex(x)) - lum(fromHex(y)); })[dark ? 1 : 0];
      o['--ink'] = ensure(o['--ink'], bg, 12, dark ? 1 : -1); o['--ink-muted'] = ensure(o['--ink-muted'], bg, 5, dark ? 1 : -1); o['--ink-subtle'] = ensure(o['--ink-subtle'], bg, 4.6, dark ? 1 : -1);
    }
    return o;
  }
  function family(seed, m, cv, p) {                                              /* accent, hover, soft, ink, on-accent for one seed in one mode */
    var dark = m === 'dark', a = seed, hsl = rgb2hsl(fromHex(seed)), notes = [];
    if (dark && hsl[2] < 58) a = toHex(hsl2rgb([hsl[0], hsl[1], 62]));
    var on = onAccent(a);
    if (contrast(a, on) < 4.5) { a = ensure(a, on, 4.5, on === WHITE ? -1 : 1); on = onAccent(a); notes.push(m + ': ' + p + ' adjusted so button text reaches 4.5:1'); }
    var ink = ensure(a, cv, 4.5, dark ? 1 : -1), h = rgb2hsl(fromHex(a)), t = {};
    t['--' + p] = a; t['--' + p + '-hover'] = shift(a, dark ? 7 : -8); t['--on-' + p] = on; t['--' + p + '-ink'] = ink;
    t['--' + p + '-soft'] = toHex(hsl2rgb([h[0], Math.min(h[1], dark ? 45 : 75), dark ? 11 : 95]));
    return { t: t, notes: notes, a: a };
  }
  function derive(o) {
    o = typeof o === 'string' ? { accent: o } : o;
    o = sanitize(o);
    var out = { notes: [] }, tint = o.tint.color, amount = o.tint.amount;
    var a2 = o.accent2 || toHex(hsl2rgb((function (h) { return [(h[0] + 32) % 360, h[1], h[2]]; })(rgb2hsl(fromHex(o.accent)))));
    ['light', 'dark'].forEach(function (m) {
      var dark = m === 'dark', n = neutrals(m, tint, amount), cv = n['--canvas'];
      var f = family(o.accent, m, cv, 'accent'), g = family(a2, m, cv, 'accent-2');
      var t = {}; Object.keys(f.t).forEach(function (k) { t[k] = f.t[k]; }); Object.keys(g.t).forEach(function (k) { t[k] = g.t[k]; });
      t['--glow-accent'] = '0 0 0 4px ' + f.a + (dark ? '33' : '26');
      t['--grad-accent'] = 'linear-gradient(135deg, ' + f.a + ', ' + g.a + ')';
      if (tint && amount) Object.keys(n).forEach(function (k) { t[k] = n[k]; });
      t.__canvas = cv; out.notes = out.notes.concat(f.notes, g.notes); out[m] = t;
    });
    return out;
  }
  /* corners, density and heading face for a state, as custom properties */
  function shape(st) {
    var r = st.radius, dn = DENSITY[st.density], hd = HEADING[st.heading];
    var o = { '--radius-xs': Math.round(r * .5) + 'px', '--radius-sm': Math.round(r * .75) + 'px', '--radius-md': r + 'px', '--radius-lg': Math.round(r * 1.5) + 'px', '--radius-xl': Math.round(r * 2) + 'px', '--radius-2xl': Math.round(r * 3) + 'px',
      '--control-h': dn[0] + 'px', '--control-h-sm': dn[1] + 'px', '--control-h-lg': dn[2] + 'px', '--font-heading': hd[0], '--heading-weight': String(hd[1]) };
    if (!st.pill) o['--radius-pill'] = Math.round(r * 1.5) + 'px';
    return o;
  }
  /* Theme one element and what is inside it, leaving the rest of the page alone. t is a preset or personality id, or a theme object. */
  function find(id) { return THEMES.concat(PERSONAS).filter(function (x) { return x.id === id; })[0]; }
  function scope(el, t) {
    var f = typeof t === 'string' ? find(t) : null, st = sanitize(f ? themeState(f) : t);
    function paint() {
      var dark = D.documentElement.getAttribute('data-theme') === 'dark' || (!D.documentElement.getAttribute('data-theme') && W.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      var o = derive(st)[dark ? 'dark' : 'light'], s = shape(st);
      Object.keys(o).forEach(function (k) { if (k.indexOf('__') !== 0) el.style.setProperty(k, o[k]); });
      Object.keys(s).forEach(function (k) { el.style.setProperty(k, s[k]); });
    }
    paint();
    if (!el.__stScope && W.MutationObserver) { el.__stScope = 1; new MutationObserver(paint).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }
    return st;
  }
  function css(state) {
    var d = derive(state), r = state.radius, line = function (o) { return Object.keys(o).filter(function (k) { return k.indexOf('__') !== 0; }).map(function (k) { return k + ':' + o[k] + ';'; }).join(''); };
    var rad = line(shape(state));
    return ':root,[data-theme="light"]{' + line(d.light) + rad + '}[data-theme="dark"]{' + line(d.dark) + '}';
  }

  /* ---------- state, apply, persist ---------- */
  var state = clone(DEFAULTS);
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sanitize(o) {
    o = o || state;
    var a = parse(String(o.accent || '')), a2 = o.accent2 ? parse(String(o.accent2)) : null, r = Number(o.radius), t = o.tint || {}, tc = t.color ? parse(String(t.color)) : null, am = Number(t.amount);
    return { accent: a || DEFAULTS.accent, radius: isFinite(r) ? clamp(Math.round(r), 0, 24) : state.radius, accent2: a2 || null, tint: { color: tc || null, amount: isFinite(am) ? clamp(Math.round(am), 0, 100) : 50 },
      density: DENSITY.hasOwnProperty(o.density) ? o.density : 'default', heading: HEADING.hasOwnProperty(o.heading) ? o.heading : 'sans', pill: o.pill !== false };
  }
  function apply(next, persist) {
    state = sanitize(next || state);
    var text = css(state);
    if ('adoptedStyleSheets' in D && W.CSSStyleSheet && 'replaceSync' in W.CSSStyleSheet.prototype) {
      // a constructed stylesheet works under a strict Content Security Policy; an injected <style> does not
      if (!sheet) { sheet = new W.CSSStyleSheet(); D.adoptedStyleSheets = D.adoptedStyleSheets.concat([sheet]); }
      sheet.replaceSync(text);
    } else {
      var el = D.getElementById(STYLE_ID);
      if (!el) { el = D.createElement('style'); el.id = STYLE_ID; D.head.appendChild(el); }
      el.textContent = text;
    }
    D.dispatchEvent(new CustomEvent('st:accent', { detail: get() }));
    // like the colour scheme: with the consent module, remembered only once the visitor allows preferences
    if (persist !== false && (!S.consent || S.consent.allowed('preferences'))) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    return get();
  }
  function get() { var o = clone(state); o.tokens = derive(state); return o; }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { } var el = D.getElementById(STYLE_ID); if (el) el.remove(); if (sheet) sheet.replaceSync(''); state = clone(DEFAULTS); D.dispatchEvent(new CustomEvent('st:accent', { detail: get() })); }
  function exportTheme(kind) {
    if (kind === 'json') return JSON.stringify({ strand: 3, accent: state.accent, accent2: state.accent2, tint: state.tint, radius: state.radius, density: state.density, heading: state.heading, pill: state.pill }, null, 2);
    return '/* Strand theme: accent ' + state.accent + (state.accent2 ? ', secondary ' + state.accent2 : '') + (state.tint.color ? ', tint ' + state.tint.color + ' ' + state.tint.amount + '%' : '') + ' */\n' + css(state).replace(/\}/g, '}\n').replace(/\{/g, ' {\n  ').replace(/;(?!\n)/g, ';\n  ').replace(/\n  \}/g, '\n}');
  }
  function importTheme(text) {
    var o; try { o = JSON.parse(text); } catch (e) { var m = /--accent:\s*(#[0-9a-f]{3,6})/i.exec(text); o = m && { accent: m[1] }; }
    if (!o || !parse(String(o.accent || ''))) return null;
    return apply(o);
  }
  function themeState(t) { return { accent: t.accent, accent2: t.accent2, radius: t.radius, tint: { color: t.tint, amount: t.amount || 0 }, density: t.density || 'default', heading: t.heading || 'sans', pill: t.pill !== false }; }
  function surprise() {
    var hue = Math.floor(Math.random() * 360), off = [30, 150, 180, 210][Math.floor(Math.random() * 4)], rr = [4, 8, 12, 16][Math.floor(Math.random() * 4)];
    var A = toHex(hsl2rgb([hue, 62 + Math.random() * 18, 40 + Math.random() * 8])), B = toHex(hsl2rgb([(hue + off) % 360, 58 + Math.random() * 20, 42 + Math.random() * 8]));
    var withTint = Math.random() > .4;
    return apply({ accent: A, accent2: B, radius: rr, tint: { color: withTint ? toHex(hsl2rgb([hue, 70, 50])) : null, amount: 20 + Math.floor(Math.random() * 30) } });
  }

  /* ---------- image tools ---------- */
  /* median cut over a downsampled copy; returns up to n hex colours, most common first */
  function extract(img, n) {
    var c = D.createElement('canvas'), w = c.width = 64, h = c.height = Math.max(1, Math.round(64 * (img.naturalHeight || img.height) / (img.naturalWidth || img.width)));
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
    var px = x.getImageData(0, 0, w, h).data, list = [];
    for (var i = 0; i < px.length; i += 4) if (px[i + 3] > 200) list.push([px[i], px[i + 1], px[i + 2]]);
    if (!list.length) return [];
    var boxes = [list];
    while (boxes.length < n) {
      boxes.sort(function (a, b) { return b.length - a.length; });
      var big = boxes.shift(); if (big.length < 2) { boxes.push(big); break; }
      var rng = [0, 1, 2].map(function (k) { var v = big.map(function (p) { return p[k]; }); return Math.max.apply(0, v) - Math.min.apply(0, v); }), ch = rng.indexOf(Math.max.apply(0, rng));
      big.sort(function (a, b) { return a[ch] - b[ch]; }); var mid = big.length >> 1; boxes.push(big.slice(0, mid), big.slice(mid));
    }
    return boxes.sort(function (a, b) { return b.length - a.length; }).filter(function (b) { return b.length; }).map(function (b) { return toHex([0, 1, 2].map(function (k) { return b.reduce(function (s, p) { return s + p[k]; }, 0) / b.length; })); });
  }
  function loadImage(src, cors) {
    return new Promise(function (ok, no) { var i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('Image could not be loaded')); }; i.src = src; });
  }
  function fromFile(file) {
    if (!file || !/^image\//.test(file.type)) return Promise.reject(new Error('That file is not an image'));
    var url = URL.createObjectURL(file);
    return loadImage(url).then(function (img) { img.__url = url; return img; });
  }

  /* ---------- UI ---------- */
  var uid = 0;
  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? D.createTextNode(c) : c); });
    return e;
  }
  function copy(text) { try { navigator.clipboard.writeText(text); } catch (e) { var t = h('textarea', { 'aria-hidden': 'true' }); t.value = text; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); } catch (x) { } t.remove(); } if (S.toast) S.toast({ title: 'Copied', description: text }); }
  function swatch(hex, label, onpick) {
    var b = h('button', { type: 'button', class: 'st-tp-sw', style: 'background:' + hex, 'aria-label': (label ? label + ' ' : '') + hex, title: hex });
    b.addEventListener('click', function () { onpick(hex); }); return b;
  }
  function badge(r) { var t = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'Fail'; return h('span', { class: 'st-tp-badge st-tp-' + (r >= 4.5 ? 'ok' : r >= 3 ? 'mid' : 'bad'), text: t }); }

  function mount(root, opts) {
    root = typeof root === 'string' ? D.querySelector(root) : root; if (!root) return;
    opts = opts || {};
    var id = 'tp' + (++uid), live = h('p', { class: 'st-tp-live st-sr', role: 'status' });
    var hexIn = h('input', { class: 'st-input', id: id + '-hex', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': id + '-err', placeholder: '#d92d1a, rgb(217 45 26) or tomato' });
    var err = h('p', { class: 'st-tp-err', id: id + '-err', role: 'alert' });
    var native = h('input', { type: 'color', class: 'st-tp-native', 'aria-label': 'Open colour wheel' });
    var radius = h('input', { type: 'range', min: 0, max: 24, id: id + '-r', 'aria-label': 'Corner radius' });
    var radiusOut = h('output', { for: id + '-r' });
    var personaEl = h('div', { class: 'st-tp-themes st-tp-personas' });
    function choice(key, label, opts) { var s = h('select', { class: 'st-select', id: id + '-' + key }); Object.keys(opts).forEach(function (k) { s.appendChild(h('option', { value: k, text: opts[k] })); });
      s.addEventListener('change', function () { var n = clone(state); n[key] = s.value; apply(n); render(); say(label + ': ' + opts[s.value]); }); return s; }
    var densityIn = choice('density', 'Density', { compact: 'Compact', default: 'Default', comfortable: 'Comfortable' });
    var headingIn = choice('heading', 'Headings', { sans: 'Sans serif', serif: 'Serif', system: 'System', mono: 'Monospace' });
    var pillIn = h('input', { type: 'checkbox', role: 'switch', id: id + '-pill' });
    pillIn.addEventListener('change', function () { var n = clone(state); n.pill = pillIn.checked; apply(n); render(); });
    var fmt = h('dl', { class: 'st-tp-fmt' }), scaleEl = h('div', { class: 'st-tp-scale' }), harmEl = h('div', { class: 'st-tp-harm' }), conEl = h('table', { class: 'st-tp-con' }), palEl = h('div', { class: 'st-tp-pal' });
    var canvas = h('canvas', { class: 'st-tp-canvas', tabindex: 0, role: 'application', 'aria-label': 'Image. Use arrow keys to move the crosshair, Enter to pick a colour.' });
    var mag = h('canvas', { class: 'st-tp-mag', width: 90, height: 90, 'aria-hidden': 'true' });
    var imgWrap = h('div', { class: 'st-tp-img', hidden: '' }, [canvas, mag]);
    var drop = h('div', { class: 'st-tp-drop' }, [h('p', { text: 'Drop an image, paste one (Ctrl+V), or choose a file.' })]);
    var file = h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose an image' });
    var url = h('input', { class: 'st-input', type: 'url', placeholder: 'https://… image URL', 'aria-label': 'Image URL' });
    var io = h('textarea', { class: 'st-textarea', rows: 6, 'aria-label': 'Theme code', spellcheck: 'false' });

    var themesEl = h('div', { class: 'st-tp-themes', role: 'group', 'aria-label': 'Preset themes' });
    var acc2In = h('input', { class: 'st-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Secondary accent colour', placeholder: 'Optional, e.g. #2563eb' });
    var acc2Native = h('input', { type: 'color', class: 'st-tp-native', 'aria-label': 'Open secondary colour wheel' });
    var tintIn = h('input', { class: 'st-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Surface tint colour', placeholder: 'Optional, e.g. #0ea5e9' });
    var tintNative = h('input', { type: 'color', class: 'st-tp-native', 'aria-label': 'Open tint colour wheel' });
    var tintAmt = h('input', { type: 'range', min: 0, max: 100, id: id + '-ta', 'aria-label': 'Tint strength' }), tintOut = h('output', { for: id + '-ta' });
    function renderThemes() {
      themesEl.textContent = ''; personaEl.textContent = '';
      THEMES.concat(PERSONAS).forEach(function (t) {
        var cur = state.accent === t.accent && (state.accent2 || '') === (t.accent2 || '') && (state.tint.color || '') === (t.tint || '') && state.radius === t.radius && state.density === (t.density || 'default') && state.heading === (t.heading || 'sans');
        var b = h('button', { type: 'button', class: 'st-tp-theme', 'aria-pressed': cur ? 'true' : 'false', 'aria-label': 'Apply the ' + t.name + ' theme' }, [
          h('span', { class: 'st-tp-theme-sw', 'aria-hidden': 'true', style: 'background:' + (t.tint ? mix('#ffffff', t.tint, .09) : '#ffffff') }, [h('i', { style: 'background:' + t.accent }), h('i', { style: 'background:' + t.accent2 })]),
          h('span', { class: 'st-tp-theme-n', text: t.name })]);
        if (t.note) b.appendChild(h('span', { class: 'st-tp-theme-note', text: t.note }));
        b.addEventListener('click', function () { apply(themeState(t)); render(); say(t.name + ' theme applied'); });
        (t.note ? personaEl : themesEl).appendChild(b);
      });
    }
    function setSec(key, val) { var n = clone(state); if (key === 'accent2') n.accent2 = val; else if (key === 'tint') n.tint.color = val; else n.tint.amount = val; apply(n); render(); }
    function say(t) { live.textContent = t; }
    // draw a known pattern and read it back: privacy protections add noise or return blank pixels
    function canvasTrusted() {
      try {
        var c = document.createElement('canvas'); c.width = c.height = 4; var t = c.getContext('2d', { willReadFrequently: true });
        t.fillStyle = 'rgb(23,111,201)'; t.fillRect(0, 0, 4, 4); var d = t.getImageData(0, 0, 4, 4).data;
        for (var i = 0; i < d.length; i += 4) if (d[i] !== 23 || d[i + 1] !== 111 || d[i + 2] !== 201) return false;
        return true;
      } catch (e) { return false; }
    }
    function set(hex, persist) { var n = clone(state); n.accent = hex; apply(n, persist); render(); say('Accent set to ' + hex); }
    function render() {
      var a = state.accent, f = formats(a), d = derive(state); renderThemes(); acc2In.value = state.accent2 || ''; acc2Native.value = state.accent2 || a; tintIn.value = state.tint.color || ''; tintNative.value = state.tint.color || '#808080'; tintAmt.value = state.tint.amount; tintOut.textContent = state.tint.color ? state.tint.amount + '%' : 'off';
      if (D.activeElement !== hexIn) hexIn.value = a;
      native.value = a; radius.value = state.radius; radiusOut.textContent = state.radius + 'px'; err.textContent = '';
      densityIn.value = state.density; headingIn.value = state.heading; pillIn.checked = state.pill;
      fmt.textContent = ''; Object.keys(f).forEach(function (k) { var b = h('button', { type: 'button', class: 'st-tp-copy', 'aria-label': 'Copy ' + k + ' ' + f[k] , text: f[k] }); b.addEventListener('click', function () { copy(f[k]); }); fmt.appendChild(h('div', {}, [h('dt', { text: k }), h('dd', {}, [b])])); });
      scaleEl.textContent = ''; var sc = scale(a); STEPS.forEach(function (k) { var s = swatch(sc[k], k, set); s.appendChild(h('span', { text: String(k), style: 'color:' + onAccent(sc[k]) })); scaleEl.appendChild(s); });
      harmEl.textContent = ''; var hm = harmonies(a); Object.keys(hm).forEach(function (k) { var row = h('div', { class: 'st-tp-row' }, [h('span', { class: 'st-tp-lab', text: k })]); hm[k].forEach(function (c) { row.appendChild(swatch(c, k, set)); }); harmEl.appendChild(row); });
      conEl.textContent = ''; conEl.appendChild(h('caption', { class: 'st-sr', text: 'Contrast of generated colours' }));
      conEl.appendChild(h('thead', {}, [h('tr', {}, ['Pair', 'Mode', 'Ratio', 'WCAG'].map(function (t) { return h('th', t === 'Ratio' ? { scope: 'col', class: 'num', text: t } : { scope: 'col', text: t }); }))]));
      var tb = h('tbody'); [['light', 'Button text on accent', d.light['--on-accent'], d.light['--accent']], ['light', 'Link text on page', d.light['--accent-ink'], d.light.__canvas], ['light', 'Button text on secondary', d.light['--on-accent-2'], d.light['--accent-2']], ['light', 'Body text on page', d.light['--ink'] || NEUTRALS.light['--ink'][0], d.light.__canvas], ['dark', 'Button text on accent', d.dark['--on-accent'], d.dark['--accent']], ['dark', 'Link text on page', d.dark['--accent-ink'], d.dark.__canvas], ['dark', 'Button text on secondary', d.dark['--on-accent-2'], d.dark['--accent-2']], ['dark', 'Body text on page', d.dark['--ink'] || NEUTRALS.dark['--ink'][0], d.dark.__canvas]].forEach(function (p) {
        var r = contrast(p[2], p[3]); tb.appendChild(h('tr', {}, [h('th', { scope: 'row', text: p[1] }), h('td', { text: p[0] }), h('td', { class: 'num', text: r.toFixed(2) + ':1' }), h('td', {}, [badge(r)])]));
      }); conEl.appendChild(tb);
      if (d.notes.length) conEl.appendChild(h('tfoot', {}, [h('tr', {}, [h('td', { colspan: 4, text: d.notes.join('. ') + '.' })])]));
      io.value = exportTheme('css');
    }
    hexIn.addEventListener('input', function () { var c = parse(hexIn.value); if (c) set(c); else err.textContent = hexIn.value ? 'Not a colour. Try #d92d1a, rgb(217 45 26) or a name like tomato.' : ''; });
    native.addEventListener('input', function () { set(native.value); });
    acc2In.addEventListener('input', function () { var c = acc2In.value ? parse(acc2In.value) : null; if (!acc2In.value) setSec('accent2', null); else if (c) setSec('accent2', c); });
    acc2Native.addEventListener('input', function () { setSec('accent2', acc2Native.value); });
    tintIn.addEventListener('input', function () { var c = tintIn.value ? parse(tintIn.value) : null; if (!tintIn.value) setSec('tint', null); else if (c) setSec('tint', c); });
    tintNative.addEventListener('input', function () { setSec('tint', tintNative.value); });
    tintAmt.addEventListener('input', function () { var n = clone(state); if (!n.tint.color) n.tint.color = tintNative.value; n.tint.amount = Number(tintAmt.value); apply(n); render(); });
    radius.addEventListener('input', function () { var n = clone(state); n.radius = radius.value; apply(n); render(); });

    /* palette from image + magnifier */
    var img, picked = [];
    function showPalette(cols) { palEl.textContent = ''; cols.concat(picked).slice(0, 12 + picked.length).forEach(function (c) { palEl.appendChild(swatch(c, 'Palette colour', set)); }); }
    function draw(i) {
      img = i; var maxW = Math.min(root.clientWidth || 480, 640), sc = Math.min(1, maxW / i.naturalWidth);
      canvas.width = Math.round(i.naturalWidth * sc); canvas.height = Math.round(i.naturalHeight * sc);
      var x = canvas.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, canvas.width, canvas.height);
      if (!canvasTrusted()) { var m = 'Your browser protects image data, so colours cannot be read from images. Pick a colour or type a hex code instead.'; say(m); err.textContent = m; imgWrap.hidden = true; return; }
      try { x.getImageData(0, 0, 1, 1); } catch (e) { say('This image host blocks pixel access. Upload the file instead.'); err.textContent = 'This image host blocks pixel access. Download it and upload the file instead.'; imgWrap.hidden = true; return; }
      imgWrap.hidden = false; showPalette(extract(i, 10)); cx = canvas.width >> 1; cy = canvas.height >> 1; say('Image loaded. ' + palEl.children.length + ' colours extracted.');
    }
    var cx = 0, cy = 0;
    function at(x, y) { var p = canvas.getContext('2d', { willReadFrequently: true }).getImageData(clamp(x, 0, canvas.width - 1), clamp(y, 0, canvas.height - 1), 1, 1).data; return toHex([p[0], p[1], p[2]]); }
    function magnify(x, y) {
      var m = mag.getContext('2d'); m.imageSmoothingEnabled = false; m.clearRect(0, 0, 90, 90); m.drawImage(canvas, x - 4, y - 4, 9, 9, 0, 0, 90, 90);
      m.strokeStyle = '#fff'; m.lineWidth = 2; m.strokeRect(40, 40, 10, 10); m.strokeStyle = '#000'; m.lineWidth = 1; m.strokeRect(39, 39, 12, 12);
      var r = canvas.getBoundingClientRect(), px = x * r.width / canvas.width; mag.style.left = clamp(px + 14, 0, r.width - 90) + 'px'; mag.style.top = clamp(y * r.height / canvas.height - 100, 0, r.height - 90) + 'px'; mag.classList.add('on');
    }
    function pick(x, y) { var c = at(x, y); picked.unshift(c); picked = picked.slice(0, 12); showPalette(extract(img, 10)); set(c); }
    function rel(e) { var r = canvas.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * canvas.width / r.width), Math.round((e.clientY - r.top) * canvas.height / r.height)]; }
    canvas.addEventListener('pointermove', function (e) { var p = rel(e); cx = p[0]; cy = p[1]; magnify(cx, cy); });
    canvas.addEventListener('pointerleave', function () { mag.classList.remove('on'); });
    canvas.addEventListener('click', function (e) { var p = rel(e); pick(p[0], p[1]); });
    canvas.addEventListener('keydown', function (e) {
      var st = e.shiftKey ? 10 : 1, k = e.key;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(cx, cy); return; }
      var d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[k]; if (!d) return;
      e.preventDefault(); cx = clamp(cx + d[0], 0, canvas.width - 1); cy = clamp(cy + d[1], 0, canvas.height - 1); magnify(cx, cy); say(at(cx, cy));
    });
    function useImage(p) { p.then(draw, function (e) { err.textContent = e.message; say(e.message); }); }
    file.addEventListener('change', function () { useImage(fromFile(file.files[0])); });
    url.addEventListener('change', function () { if (url.value) useImage(loadImage(url.value, true)); });
    ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function () { drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); useImage(fromFile(e.dataTransfer.files[0])); });
    root.addEventListener('paste', function (e) { var it = [].slice.call((e.clipboardData || {}).items || []).filter(function (i) { return /^image\//.test(i.type); })[0]; if (it) { e.preventDefault(); useImage(fromFile(it.getAsFile())); } });

    var eye = W.EyeDropper ? h('button', { type: 'button', class: 'st-btn st-btn--sm', text: 'Pick from screen', onclick: function () { new W.EyeDropper().open().then(function (r) { set(r.sRGBHex); }, function () { }); } }) : null;
    var presets = h('div', { class: 'st-tp-row' }); PRESETS.forEach(function (c) { presets.appendChild(swatch(c, 'Preset', set)); });
    var btn = function (t, f, c) { return h('button', { type: 'button', class: 'st-btn st-btn--sm ' + (c || ''), text: t, onclick: f }); };
    function sec(title, body) { return h('section', { class: 'st-tp-sec' }, [h('h3', { text: title })].concat(body)); }

    root.classList.add('st-tp');
    root.textContent = '';
    [
      sec('Personalities', [h('p', { class: 'st-tp-hint', text: 'Colour, corners, density and heading type together. The same page reads as a different brand.' }), personaEl]),
      sec('Preset themes', [themesEl, h('div', { class: 'st-tp-inputs' }, [btn('Surprise me', function () { surprise(); render(); say('Random theme applied'); }), btn('Neutral surfaces', function () { setSec('tint', null); }), btn('Cool', function () { var n = clone(state); n.tint = { color: '#3b82f6', amount: 30 }; apply(n); render(); }), btn('Warm', function () { var n = clone(state); n.tint = { color: '#f59e0b', amount: 30 }; apply(n); render(); })])]),
      sec('Accent colour', [h('div', { class: 'st-tp-inputs' }, [h('label', { for: id + '-hex', class: 'st-sr', text: 'Colour value' }), hexIn, native, eye]), err, presets, fmt]),
      sec('Secondary accent', [h('p', { class: 'st-tp-hint', text: 'Used for gradients and secondary highlights. Leave empty to derive one from the main accent.' }), h('div', { class: 'st-tp-inputs' }, [acc2In, acc2Native])]),
      sec('Surface tint', [h('p', { class: 'st-tp-hint', text: 'Gives backgrounds, borders and cards a faint hint of a colour. Text is re-checked so it stays readable.' }), h('div', { class: 'st-tp-inputs' }, [tintIn, tintNative]), h('label', { for: id + '-ta', text: 'Strength ' }), tintAmt, tintOut]),
      sec('Shades and tints', [scaleEl]),
      sec('Harmonies', [harmEl]),
      sec('Pick from an image', [drop, h('div', { class: 'st-tp-inputs' }, [file, url]), imgWrap, h('p', { class: 'st-tp-hint', text: 'Images stay in your browser. Nothing is uploaded.' }), palEl]),
      sec('Shape', [h('label', { for: id + '-r', text: 'Corner radius ' }), radius, radiusOut,
        h('label', { class: 'st-switch' }, [pillIn, h('span'), document.createTextNode(' Fully round pills and tags')])]),
      sec('Density and type', [h('div', { class: 'st-tp-inputs' }, [h('label', { for: id + '-density', text: 'Density' }), densityIn, h('label', { for: id + '-heading', text: 'Headings' }), headingIn])]),
      sec('Contrast check', [conEl]),
      sec('Save and share', [io, h('div', { class: 'st-tp-inputs' }, [
        btn('Copy CSS', function () { copy(exportTheme('css')); }), btn('Copy JSON', function () { copy(exportTheme('json')); }),
        btn('Apply pasted code', function () { if (importTheme(io.value)) { render(); say('Theme applied'); } else err.textContent = 'Could not read that theme code.'; }),
        btn('Copy share link', function () { copy(location.href.split('#')[0] + '#st-theme=' + encodeURIComponent(exportTheme('json'))); }),
        btn('Reset', function () { reset(); render(); say('Theme reset'); })
      ])]), live
    ].forEach(function (n) { root.appendChild(n); });
    render();
  }

  /* ---------- boot: saved theme, or a #st-theme= share link ---------- */
  function boot() {
    var m = /[#&]st-theme=([^&]+)/.exec(location.hash), saved = null;
    try { if (m) saved = JSON.parse(decodeURIComponent(m[1])); } catch (e) { }
    if (!saved) try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (saved && parse(String(saved.accent || ''))) apply(saved, !!m);
  }
  // Strand.theme() still returns the colour scheme in use; the theme API hangs off the same function
  S.theme = Object.assign(function () { return D.documentElement.getAttribute('data-theme') || 'light'; }, { get: get, set: function (o) { return apply(o); }, personalities: PERSONAS, reset: reset, parse: parse, formats: formats, scale: scale, harmonies: harmonies, contrast: contrast, derive: derive, extract: extract, export: exportTheme, import: importTheme, mount: mount, presets: PRESETS, themes: THEMES, surprise: surprise, applyTheme: function (id) { var t = find(id); return t ? apply(themeState(t)) : null; }, scope: scope });
  boot();
  var hook = function () {
    Array.prototype.forEach.call(D.querySelectorAll('[data-st-theme-panel]'), function (el) { if (!el.__tp) { el.__tp = 1; mount(el); } });
    Array.prototype.forEach.call(D.querySelectorAll('[data-st-theme-scope]'), function (el) { scope(el, el.getAttribute('data-st-theme-scope')); });
  };
  /* data-st-apply-theme="id" applies a preset or personality to the whole site; an empty value resets to the default */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-apply-theme]'); if (!b) return;
    var id = b.getAttribute('data-st-apply-theme');
    if (id) S.theme.applyTheme(id); else reset();
    Array.prototype.forEach.call(D.querySelectorAll('[data-st-apply-theme]'), function (x) { x.setAttribute('aria-pressed', String(x === b && !!id)); });
  });
  // Light, dark or system buttons: data-st-theme-set="light|dark|system"; aria-pressed shows the choice
  function sets(m) { Array.prototype.forEach.call(D.querySelectorAll('[data-st-theme-set]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-st-theme-set') === m)); }); }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-st-theme-set]'); if (b && S.setTheme) S.setTheme(b.getAttribute('data-st-theme-set')); });
  D.addEventListener('st:theme', function (e) { sets(e.detail && e.detail.mode); });
  function initSets() { if (S.themeMode) sets(S.themeMode()); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { hook(); initSets(); }); else { hook(); initSets(); }
  var b0 = S.init; S.init = function (r) { b0(r); hook(); initSets(); };
})();
/* Strand motion: Strand.motion.{ring, stop, play, count, remove, stagger}. Declarative: [data-st-ring], [data-st-stagger]. */
(function () {
  'use strict';
  var W = window, D = document, S = W.Strand = W.Strand || {};
  var mq = W.matchMedia ? W.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var rm = { get matches() { return mq.matches || D.documentElement.getAttribute('data-st-motion') === 'reduce'; } };
  var timers = new WeakMap();

  function play(el, name, ms) {
    if (!el || rm.matches) return;
    var c = 'st-' + name; el.classList.remove(c); void el.offsetWidth; el.classList.add(c);
    var t = el.__stT || (el.__stT = {}); clearTimeout(t[c]);   // played again before it ended: the newer one decides when it stops
    t[c] = setTimeout(function () { el.classList.remove(c); }, ms || 1900);
  }

  /* Swing an element every `every` ms until it is activated, or `max` swings have played (WCAG 2.2.2: nothing runs forever). */
  function ring(el, o) {
    o = o || {}; stop(el, true);
    if (rm.matches) return function () {};
    var n = 0, every = o.every || 6000, max = o.max || 10;
    function tick() { if (D.hidden) return; if (n++ >= max) return stop(el); play(el, 'ringing', 1100); }
    var t = { first: setTimeout(function () { tick(); t.iv = setInterval(tick, every); }, o.first == null ? 1200 : o.first) };
    function done() { stop(el); }
    t.off = function () { el.removeEventListener('click', done); el.removeEventListener('keydown', key); };
    function key(e) { if (e.key === 'Enter' || e.key === ' ') done(); }
    el.addEventListener('click', done); el.addEventListener('keydown', key);
    timers.set(el, t); el.setAttribute('data-st-ringing', 'on');
    return done;
  }
  function stop(el, quiet) {
    var t = timers.get(el); if (!t) return;
    clearTimeout(t.first); clearInterval(t.iv); t.off(); timers.delete(el);
    el.removeAttribute('data-st-ringing'); el.classList.remove('st-ringing');
    var g = el.getAttribute('data-st-ring-group');
    if (g && !quiet) [].forEach.call(D.querySelectorAll('[data-st-ring-group="' + g + '"]'), function (x) { if (x !== el) stop(x, true); });
    if (!quiet) el.dispatchEvent(new CustomEvent('st:ring-stop', { bubbles: true }));
  }

  /* Update a count badge: bump on change, shrink away at zero, pop back in when it returns. */
  function count(el, n) {
    if (!el) return; n = Math.max(0, n | 0);
    clearTimeout(el.__stOut);
    if (!n) { el.classList.add('st-out'); el.__stOut = setTimeout(function () { el.hidden = true; el.classList.remove('st-out'); el.textContent = '0'; }, rm.matches ? 0 : 200); return; }
    el.classList.remove('st-out'); el.hidden = false; el.textContent = n > 99 ? '99+' : String(n); play(el, 'bump', 400);
  }

  function remove(el, cb) {
    if (!el) return;
    var go = function () { var p = el.parentNode; el.remove(); if (cb) cb(p); };
    if (rm.matches) return go(); el.classList.add('st-row-out'); setTimeout(go, 200);
  }

  function stagger(root) { [].forEach.call((root || D).querySelectorAll('[data-st-stagger]'), function (p) { [].forEach.call(p.children, function (c, i) { c.style.setProperty('--i', Math.min(i, 12)); }); }); }

  function auto(root) {
    root = root || D; stagger(root); waitInView(root);
    [].forEach.call(root.querySelectorAll('[data-st-ring]'), function (el) {
      if (el.__r) return; el.__r = 1;
      if (el.getAttribute('data-st-ring') === 'off') return;
      ring(el, { every: parseInt(el.getAttribute('data-st-ring'), 10) || 6000 });
    });
  }

  /* Charts and bars below the fold hold their first frame until they scroll into view, then play once. */
  var WAIT = '.st-progress, .st-hbar, .st-funnel, .st-donut, .st-gauge, .st-gantt';
  function waitInView(root) {
    if (rm.matches || !('IntersectionObserver' in W)) return;
    var io = waitInView.io || (waitInView.io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('st-wait'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -10% 0px' }));
    [].forEach.call((root || D).querySelectorAll(WAIT), function (el) {
      if (el.__w) return; el.__w = 1; var r = el.getBoundingClientRect();
      if (r.top > W.innerHeight * 0.9) { el.classList.add('st-wait'); io.observe(el); }
    });
  }
  /* Tabs: the panel you land on rises in. */
  D.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[role="tab"]'); if (!t || rm.matches) return;
    var id = t.getAttribute('aria-controls'); if (!id) return;
    requestAnimationFrame(function () { var p = D.getElementById(id); if (p && !p.hidden) play(p, 'pane-swap', 300); });
  });

  S.motion = { ring: ring, stop: stop, play: play, count: count, remove: remove, stagger: stagger, waitInView: waitInView, reduced: function () { return rm.matches; } };
  var b = S.init; S.init = function (r) { if (b) b(r); auto(r || D); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { auto(D); }); else auto(D);
  /* marquee: <div class="st-marquee" data-st-marquee><div class="st-marquee-view"><div class="st-marquee-track"><ul>...</ul></div></div>
     <button data-st-marquee-toggle>Pause</button></div>. The copy that makes the loop seamless is hidden from screen readers. */
  function marquee(m) {
    if (m.__stm) return; m.__stm = 1;
    var tr = m.querySelector('.st-marquee-track'), ul = tr && tr.querySelector('ul'), b = m.querySelector('[data-st-marquee-toggle]'); if (!ul) return;
    var c = ul.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.inert = true; tr.appendChild(c); m.setAttribute('data-on', '');
    // the button says what it will do, like the carousel; data-play-label and data-pause-label translate it
    if (b) { b.removeAttribute('aria-pressed'); b.addEventListener('click', function () { var p = !m.hasAttribute('data-paused'); m.toggleAttribute('data-paused', p); var t = p ? (b.getAttribute('data-play-label') || 'Play') : (b.getAttribute('data-pause-label') || 'Pause'); if (b.children.length) b.setAttribute('aria-label', t); else b.textContent = t; }); }
  }
  function marquees(r) { Array.prototype.forEach.call((r || document).querySelectorAll('[data-st-marquee]'), marquee); }
  var _init = window.Strand.init; window.Strand.init = function (r) { _init(r); marquees(r); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { marquees(); }); else marquees();
})();
