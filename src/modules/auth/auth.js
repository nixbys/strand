
/* ===== Strand auth module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit, esc = U.esc;
  function ic(n) { return S.icon(n); }
  // Arrow keys follow the reading direction: in right-to-left text the next item is on the left
  function key(e) { var k = e.key; return (k === 'ArrowLeft' || k === 'ArrowRight') && getComputedStyle(e.target).direction === 'rtl' ? (k === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft') : k; }
  function fmt(t) { if (!isFinite(t)) return '0:00'; t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- OTP, strength, reveal, lightbox ---------- */
  function otp(el) {
    if (el.__o) return; el.__o = 1; var n = +el.dataset.len || 6; if (!$('input', el)) el.innerHTML = Array.apply(null, Array(n)).map(function (_, i) { return '<input inputmode="numeric" autocomplete="' + (i ? 'off' : 'one-time-code') + '" aria-label="Digit ' + (i + 1) + ' of ' + n + '">'; }).join('');
    var ins = $$('input', el); function val() { return ins.map(function (i) { return i.value; }).join(''); }
    // no maxlength: a phone fills the whole code from a text message into the first box at once
    function fill(t) { t.split('').slice(0, ins.length).forEach(function (c, j) { ins[j].value = c; }); ins[Math.min(t.length, ins.length - 1)].focus(); if (t.length >= ins.length) emit(el, 'st:otp', { value: t.slice(0, ins.length) }); }
    ins.forEach(function (i) { i.removeAttribute('maxlength'); });
    ins.forEach(function (i, k) {
      i.addEventListener('input', function () { var d = i.value.replace(/\D/g, ''); if (d.length > 2) return fill(d); i.value = d.slice(-1); if (i.value && ins[k + 1]) ins[k + 1].focus(); var v = val(); if (v.length === ins.length) emit(el, 'st:otp', { value: v }); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !i.value && ins[k - 1]) { ins[k - 1].focus(); ins[k - 1].value = ''; } else if (e.key === 'ArrowLeft' && ins[k - 1]) ins[k - 1].focus(); else if (e.key === 'ArrowRight' && ins[k + 1]) ins[k + 1].focus(); });
      i.addEventListener('paste', function (e) { var t = (e.clipboardData || W.clipboardData).getData('text').replace(/\D/g, ''); if (!t) return; e.preventDefault(); fill(t); });
    });
  }
  function score(p) { var s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p) || p.length >= 14) s++; return p ? Math.max(1, s) : 0; }
  D.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches('[data-st-strength]')) { var m = $(t.dataset.stStrength); if (m) { var s = score(t.value); m.dataset.s = s; var l = $('[data-st-strength-label]', m.parentNode); if (l) l.textContent = ['', 'Weak', 'Fair', 'Good', 'Strong'][s]; } } });
  D.addEventListener('click', function (e) {
    var r = e.target.closest('[data-st-password], [data-st-reveal^="#"]'); if (r) { var i = $(r.dataset.stPassword || r.dataset.stReveal); if (i) { var show = i.type === 'password'; i.type = show ? 'text' : 'password'; r.setAttribute('aria-pressed', show); } return; }   // the name stays "Show password"; pressed says the text is shown
  });
  hook(function (r) { $$('.st-otp', r).forEach(otp); });
})();
