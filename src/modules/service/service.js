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
