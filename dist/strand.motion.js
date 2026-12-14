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
