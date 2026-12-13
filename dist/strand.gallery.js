
/* ===== Strand v3b behaviours: media player, hotkeys, OTP, strength, lightbox ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function fmt(t) { if (!isFinite(t)) return '0:00'; t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  D.addEventListener('click', function (e) {
    var g = e.target.closest('.st-gallery button'); if (g) { lightbox(g.closest('.st-gallery'), $$('button', g.closest('.st-gallery')).indexOf(g)); }
  });
  function lightbox(gal, idx) {
    var items = $$('button', gal), dlg = $('#st-lb'); if (!dlg) { dlg = D.createElement('dialog'); dlg.id = 'st-lb'; dlg.className = 'st-lightbox'; dlg.setAttribute('aria-label', 'Image viewer'); D.body.appendChild(dlg); }
    function draw() { var b = items[idx]; dlg.innerHTML = '<div class="st-lb-top"><span>' + (idx + 1) + ' / ' + items.length + '</span><button class="st-btn st-btn--icon st-btn--ghost" data-st-style="color:#fff" data-lb-close aria-label="Close">' + ic('x') + '</button></div><div class="st-lb-stage">' + $('.st-art', b).outerHTML + '</div><div class="st-lb-cap"><span>' + esc(b.getAttribute('aria-label') || '') + '</span></div><button class="st-btn st-btn--icon st-lb-nav" data-st-style="color:#fff" data-dir="-1" aria-label="Previous">' + ic('chevron-left') + '</button><button class="st-btn st-btn--icon st-lb-nav" data-st-style="color:#fff" data-dir="1" aria-label="Next">' + ic('chevron-right') + '</button>'; }
    dlg.onclick = function (e) { var n = e.target.closest('[data-dir]'); if (n) { idx = (idx + +n.dataset.dir + items.length) % items.length; draw(); $('[data-dir="' + n.dataset.dir + '"]', dlg).focus(); } else if (e.target.closest('[data-lb-close]') || e.target === dlg) dlg.close(); };
    dlg.onkeydown = function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { idx = (idx + (key(e) === 'ArrowRight' ? 1 : -1) + items.length) % items.length; draw(); } };
    draw(); dlg.showModal();
  }

})();
