/* ===== Strand tour module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function still() { return W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* Steps come from elements with data-st-tour="1", "2"... (title in data-st-tour-title, text in
     data-st-tour-text) or from Strand.tour([{ el, title, text }]). A tour starts only when asked. */
  var box = null, steps = [], at = 0, back = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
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
    box.remove(); box = null; W.removeEventListener('resize', onResize);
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
    D.body.appendChild(box); W.addEventListener('resize', onResize); draw();
  }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-st-tour-start]'); if (b) tour(); });
  S.tour = tour; S.tour.end = function () { end(false); };
})();
