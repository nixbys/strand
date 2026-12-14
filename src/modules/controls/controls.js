/* ===== Strand controls module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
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
    vis.innerHTML = UNITS.map(function (u, i) { return '<span class="st-countdown-part"><b data-u="' + u[0] + '">0</b><span>' + labels[i] + '</span></span>'; }).join('');
    el.replaceChildren(vis, sr);
    function tick() {
      var left = Math.max(0, Math.round((end - Date.now()) / 1000)), rest = left, parts = [];
      UNITS.forEach(function (u) { var v = Math.floor(rest / u[1]); rest -= v * u[1]; $('[data-u="' + u[0] + '"]', vis).textContent = u[0] === 'd' ? v : ('0' + v).slice(-2); if (v && u[0] !== 's') parts.push(v + ' ' + u[2]); });
      var min = Math.floor(left / 60);
      if (min !== lastMin) { lastMin = min; sr.textContent = left ? (parts.join(', ') || 'Less than a minute') + ' left' : (el.getAttribute('data-done') || 'Time is up'); }  // screen readers: once a minute, not every second
      if (!left) { clearInterval(timer); el.setAttribute('data-ended', ''); emit(el, 'st:done', {}); }
    }
    tick(); timer = setInterval(tick, 1000);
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
    if (!inp.hasAttribute('maxlength')) inp.maxLength = m.length;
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
