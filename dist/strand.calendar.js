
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
  /* ---------- full calendar ---------- */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mins(t) { var p = (t || '0:0').split(':'); return +p[0] * 60 + +p[1]; }
  function fullCal(host, opt) {
    opt = opt || {}; var cur = opt.date ? pd(opt.date) : new Date(), view = opt.view || 'month', evs = (opt.events || []).slice(), today = iso(new Date());
    function week0(d) { var x = new Date(d); x.setDate(x.getDate() - x.getDay()); return x; }
    function evOn(day) { return evs.filter(function (e) { return e.date === day; }).sort(function (a, b) { return mins(a.start) - mins(b.start); }); }
    function chip(e) { return '<button class="st-ev" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + '" title="' + esc(e.title) + (e.start ? ' ' + e.start : '') + '">' + (e.start ? '<b data-st-style="font-weight:600">' + e.start + '</b> ' : '') + esc(e.title) + '</button>'; }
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
        for (var c = 0; c < 7; c++) { var dc = new Date(w); dc.setDate(w.getDate() + c); var kc = iso(dc); body += '<div class="st-fcal-col" data-d="' + kc + '" data-today="' + (kc === today) + '" data-st-style="height:672px">' + evOn(kc).filter(function (e) { return e.start; }).map(function (e) { var top = (mins(e.start) - 420) / 60 * 48, h = Math.max(22, (mins(e.end || e.start) - mins(e.start)) / 60 * 48 - 2); return '<button class="st-ev" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + ';top:' + top + 'px;height:' + h + 'px"><b>' + e.start + '</b> ' + esc(e.title) + '</button>'; }).join('') + '</div>'; }
        body += '</div>';
      } else {
        title = 'Agenda'; var days = {}; evs.filter(function (e) { return e.date >= iso(cur); }).sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? -1 : 1; }).forEach(function (e) { (days[e.date] = days[e.date] || []).push(e); });
        var ks = Object.keys(days).slice(0, 14); body = '<div class="st-agenda">' + (ks.length ? ks.map(function (k) { var d = pd(k); return '<div class="st-agenda-day"><b>' + DOW[d.getDay()] + ', ' + MON[d.getMonth()].slice(0, 3) + ' ' + d.getDate() + '<small>' + (k === today ? 'Today' : '') + '</small></b><div>' + days[k].map(function (e) { return '<button class="st-agenda-item" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + '"><b data-st-style="font-weight:500">' + esc(e.title) + '</b><small>' + (e.start ? e.start + (e.end ? ' - ' + e.end : '') : 'All day') + '</small></button>'; }).join('') + '</div></div>'; }).join('') : '<div class="st-empty"><h3>Nothing scheduled</h3><p data-st-style="margin:0">Add an event to get started.</p></div>') + '</div>';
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
