/* ===== Strand nav module ===== */
(function () {
  'use strict';
  var D = document, S = window.Strand;
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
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
