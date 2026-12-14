/* ===== Strand carousel module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit;
  function still() { return W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }

  function carousel(c) {
    if (c.__st) return; c.__st = 1;
    var track = $('.st-carousel-track', c), slides = $$('.st-carousel-slide', track), status = $('.st-carousel-status', c), play = $('[data-st-carousel-play]', c), idx = 0, timer = 0, paused = false;
    if (!track || !slides.length) return;
    slides.forEach(function (s, i) { s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', (i + 1) + ' of ' + slides.length); });
    function show(i, quiet) {
      idx = (i + slides.length) % slides.length;
      // the browser works out the scroll position, in either reading direction
      slides[idx].scrollIntoView({ inline: 'start', block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
      if (!quiet) emit(c, 'st:change', { index: idx });
    }
    function current() {   // the slide nearest the start edge, after a swipe or scroll
      var r = track.getBoundingClientRect(), rtl = getComputedStyle(track).direction === 'rtl', best = 0, d = Infinity;
      slides.forEach(function (s, i) { var b = s.getBoundingClientRect(), x = Math.abs(rtl ? r.right - b.right : b.left - r.left); if (x < d) { d = x; best = i; } });
      return best;
    }
    function label() { if (status) status.textContent = (idx + 1) + ' of ' + slides.length; }
    var raf = 0;
    track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; idx = current(); label(); }); }, { passive: true });
    c.addEventListener('click', function (e) {
      if (e.target.closest('[data-st-prev]')) show(idx - 1);
      else if (e.target.closest('[data-st-next]')) show(idx + 1);
      else if (e.target.closest('[data-st-carousel-play]')) { paused = !paused; if (!paused) c.__hold = 0; sync(); }   // Play is a request: start now, even under the pointer
    });
    track.addEventListener('keydown', function (e) { var k = key(e); if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); show(idx + (k === 'ArrowRight' ? 1 : -1)); } });
    if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
    if (!track.hasAttribute('aria-label')) track.setAttribute('aria-label', 'Slides');
    // Autoplay only when asked for, never with reduced motion, and always with a pause button (WCAG 2.2.2).
    // As in the WAI-ARIA carousel pattern: a mouse over the carousel pauses it until the mouse leaves;
    // keyboard focus moving into it stops it until Play is pressed. Touch does neither, because a tap
    // also fires mouse events, and phones may never send the matching "leave".
    var every = parseInt(c.getAttribute('data-autoplay'), 10);
    function sync() {
      clearInterval(timer); timer = 0;
      var on = every > 0 && !still() && !paused && !c.__hold;
      if (on) timer = setInterval(function () { show(idx + 1, true); }, every);
      if (status) status.setAttribute('aria-live', on ? 'off' : 'polite');
      if (play) {   // the button says what it will do; an icon-only button gets the words as its name
        var t = paused ? (play.getAttribute('data-play-label') || 'Play') : (play.getAttribute('data-pause-label') || 'Pause');
        play.hidden = !(every > 0) || still(); play.removeAttribute('aria-pressed');
        if (play.children.length) play.setAttribute('aria-label', t + ' slides'); else play.textContent = t;
      }
    }
    ['pointerenter', 'pointerleave'].forEach(function (n) { c.addEventListener(n, function (e) { if (e.pointerType === 'mouse') { c.__hold = n === 'pointerenter' ? 1 : 0; sync(); } }); });
    c.addEventListener('focusin', function (e) { if (every > 0 && !paused && e.target.matches(':focus-visible')) { paused = true; sync(); } });
    label(); sync();
  }
  hook(function (r) { $$('.st-carousel', r).forEach(carousel); });
  S.carousel = carousel;
})();
