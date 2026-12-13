
/* ===== Strand v3 behaviours: kanban, calendar, messenger, mail, charts, misc ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  var HUE = ['var(--hue-1)', 'var(--hue-2)', 'var(--hue-3)', 'var(--hue-4)', 'var(--hue-5)', 'var(--hue-6)'];
  var uid = 0;

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- charts ---------- */
  function donut(el, o) {
    var total = o.items.reduce(function (a, i) { return a + i.value; }, 0), r = 56, C = 2 * Math.PI * r, off = 0;
    var segs = o.items.map(function (it, i) { var l = it.value / total * C, s = '<circle cx="80" cy="80" r="' + r + '" fill="none" stroke="' + (it.color || HUE[i % 6]) + '" stroke-width="22" stroke-dasharray="' + Math.max(0, l - 1.5) + ' ' + C + '" stroke-dashoffset="' + -off + '"><title>' + esc(it.name) + ': ' + it.value + '</title></circle>'; off += l; return s; }).join('');
    el.innerHTML = '<div class="st-donut"><div class="st-donut-c"><svg viewBox="0 0 160 160" role="img" aria-label="' + esc(o.title || 'Breakdown') + '"><circle cx="80" cy="80" r="' + r + '" fill="none" stroke="var(--surface-sunken)" stroke-width="22"/>' + segs + '</svg><div><b>' + (o.center || total.toLocaleString('en-US')) + '</b><small>' + esc(o.label || 'Total') + '</small></div></div><ul class="st-donut-leg">' + o.items.map(function (it, i) { return '<li><i data-st-style="--c:' + (it.color || HUE[i % 6]) + '"></i>' + esc(it.name) + '<b>' + (o.pct === false ? it.value : Math.round(it.value / total * 100) + '%') + '</b></li>'; }).join('') + '</ul></div>';
  }
  function gauge(el, o) { var p = Math.max(0, Math.min(1, o.value / (o.max || 100))), L = Math.PI * 80; el.innerHTML = '<div class="st-gauge"><svg viewBox="0 0 200 110" role="img" aria-label="' + esc(o.label || 'Gauge') + ' ' + o.value + '"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--surface-sunken)" stroke-width="16" stroke-linecap="round"/><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="' + (o.color || 'var(--accent)') + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + L * p + ' ' + L + '"/></svg><b>' + (o.display || o.value) + '</b><small>' + esc(o.label || '') + '</small></div>'; }
  function funnel(el, o) { var mx = o.steps[0].value; el.innerHTML = '<div class="st-funnel" role="list">' + o.steps.map(function (s, i) { return '<div role="listitem" data-st-style="--w:' + Math.max(28, s.value / mx * 100) + '%;--k:' + i + '">' + esc(s.name) + '<span>' + s.value.toLocaleString('en-US') + '</span></div>'; }).join('') + '</div>'; }
  function hbar(el, o) { var mx = Math.max.apply(0, o.items.map(function (i) { return i.value; })); el.innerHTML = '<div class="st-hbar">' + o.items.map(function (it, i) { return '<div><span class="st-clip">' + esc(it.name) + '</span><i data-st-style="--w:' + it.value / mx * 100 + '%;--c:' + (it.color || (o.mono ? 'var(--accent)' : HUE[i % 6])) + '"></i><b>' + (o.fmt ? o.fmt(it.value) : it.value.toLocaleString('en-US')) + '</b></div>'; }).join('') + '</div>'; }
  function heatmap(el, o) { var cols = o.cols.length, mx = Math.max.apply(0, [].concat.apply([], o.values)); el.innerHTML = '<div class="st-heat" data-st-style="--cols:' + cols + '" role="img" aria-label="' + esc(o.title || 'Heatmap') + '"><span></span>' + o.cols.map(function (c) { return '<span data-st-style="text-align:center">' + c + '</span>'; }).join('') + o.rows.map(function (r, i) { return '<span>' + r + '</span>' + o.values[i].map(function (v, j) { return '<i data-st-style="--v:' + v / mx + '" title="' + r + ' ' + o.cols[j] + ': ' + v + '"></i>'; }).join(''); }).join('') + '</div>'; }

  S.donut = donut; S.gauge = gauge; S.funnel = funnel; S.hbar = hbar; S.heatmap = heatmap;
})();
