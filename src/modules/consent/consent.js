/* ===== Strand consent module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, $$ = U.$$, emit = U.emit;

  /* ---------- consent: the banner, the preferences dialog and the stored choice ---------- */
  var banner = null, state = null;
  function key() { return (banner && banner.getAttribute('data-st-consent')) || 'st-consent'; }
  function cats() { return $$('[data-st-consent-cat]').map(function (i) { return i.getAttribute('data-st-consent-cat'); }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }); }
  function read() { try { var v = JSON.parse(localStorage.getItem(key()) || 'null'); return v && typeof v.cats === 'object' ? v : null; } catch (e) { return null; } }
  function store() { try { localStorage.setItem(key(), JSON.stringify(state)); } catch (e) { } }   // storage blocked: ask again on the next page
  function allowed(cat) { return !!(state && state.cats[cat]); }
  function save(choice, scope) {
    var c = {};
    cats().forEach(function (n) { var box = $('input[data-st-consent-cat="' + n + '"]', scope || D); c[n] = choice === 'accept' ? true : choice === 'reject' ? false : !!(box && box.checked); });
    state = { cats: c, at: new Date().toISOString() }; store();
    if (banner) banner.hidden = true;
    $$('dialog[open]').forEach(function (d) { if ($('[data-st-consent-choice]', d)) d.close(); });
    sync(); run(); emit(D, 'st:consent', { cats: c });
  }
  // tick the boxes to match the stored choice; nothing is ticked before a choice is made
  function sync() { $$('input[data-st-consent-cat]').forEach(function (b) { if (!b.disabled) b.checked = allowed(b.getAttribute('data-st-consent-cat')); }); }
  // <script type="text/plain" data-st-consent-run="analytics" src="..."> runs only after consent
  function run() {
    $$('script[type="text/plain"][data-st-consent-run]').forEach(function (old) {
      if (!allowed(old.getAttribute('data-st-consent-run'))) return;
      var s = D.createElement('script');
      Array.prototype.forEach.call(old.attributes, function (a) { if (a.name !== 'type' && a.name !== 'data-st-consent-run') s.setAttribute(a.name, a.value); });
      s.text = old.text; old.replaceWith(s);
    });
    $$('[data-st-embed][data-st-consent-cat]').forEach(function (e) { if (allowed(e.getAttribute('data-st-consent-cat'))) load(e); });
  }
  function start() {
    banner = $('[data-st-consent]'); state = read(); sync();
    if (banner) banner.hidden = !!state && !state.partial;   // "Always load" on one embed does not answer the banner
    run();
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-consent-choice]');
    if (b) { e.preventDefault(); save(b.getAttribute('data-st-consent-choice'), b.closest('form, dialog, [data-st-consent-scope]')); return; }
    var o = e.target.closest && e.target.closest('[data-st-consent-open]');
    if (o) { var d = $(o.getAttribute('data-st-consent-open')); if (d && d.showModal) { sync(); d.showModal(); } }
  });

  /* ---------- click-to-load embed (maps, video, social posts) ---------- */
  function load(box) {
    if (box.__st) return; box.__st = 1;
    var u; try { u = new URL(box.getAttribute('data-src') || '', location.href); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol)) return;   // only web pages load in the frame, never javascript: or data: URLs
    var f = D.createElement('iframe');
    f.src = u.href; f.title = box.getAttribute('data-title') || 'Embedded content';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer';
    if (box.hasAttribute('data-sandbox')) f.setAttribute('sandbox', box.getAttribute('data-sandbox'));
    if (box.hasAttribute('data-allow')) f.setAttribute('allow', box.getAttribute('data-allow'));
    box.replaceChildren(f); emit(box, 'st:load', { src: f.src });
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-embed-load]'); if (!b) return;
    var box = b.closest('[data-st-embed]'); if (!box) return;
    var always = $('input[data-st-embed-always]', box), cat = box.getAttribute('data-st-consent-cat');
    if (always && always.checked && cat) { if (!state) state = { cats: {}, at: new Date().toISOString(), partial: true }; state.cats[cat] = true; store(); sync(); run(); emit(D, 'st:consent', { cats: state.cats }); }   // other embeds of this kind load too
    load(box); var f = $('iframe', box); if (f) f.focus();
  });

  // Strand.init(root) after a page swap (Livewire, Turbo) finds the new banner and embeds
  var b0 = S.init; S.init = function (r) { b0(r); start(); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
  S.consent = { allowed: allowed, choice: function () { return state ? JSON.parse(JSON.stringify(state.cats)) : null; }, set: save };
})();
