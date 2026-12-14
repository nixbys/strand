/* ===== Strand service module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }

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

  S.exitPage = exitNow;
})();
