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
