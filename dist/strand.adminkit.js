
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
  /* ---------- delegated: votes, files, editor, checklist, widgets ---------- */
  if (!D.__stx2) {
    D.__stx2 = 1;
    D.addEventListener('click', function (e) {
      var t = e.target, v = t.closest('.st-vote button');
      if (v) { var box = v.parentNode, out = $('output', box), up = v.dataset.v === 'up', other = $('button[data-v="' + (up ? 'down' : 'up') + '"]', box), n = +out.textContent, was = v.getAttribute('aria-pressed') === 'true'; if (was) { v.setAttribute('aria-pressed', 'false'); n += up ? -1 : 1; } else { if (other.getAttribute('aria-pressed') === 'true') { other.setAttribute('aria-pressed', 'false'); n += up ? 1 : -1; } v.setAttribute('aria-pressed', 'true'); n += up ? 1 : -1; } out.textContent = n; return; }
      var f = t.closest('.st-fgrid .st-file'); if (f) { var g = f.closest('.st-fgrid'); if (!e.shiftKey && !e.ctrlKey && !e.metaKey) $$('.st-file[aria-selected="true"]', g).forEach(function (x) { if (x !== f) x.setAttribute('aria-selected', 'false'); }); f.setAttribute('aria-selected', f.getAttribute('aria-selected') !== 'true'); emit(g, 'st:fileselect', { selected: $$('.st-file[aria-selected="true"]', g).map(function (x) { return x.dataset.name; }) }); return; }
      var cmd = t.closest('[data-st-cmd]'); if (cmd) { var ed = cmd.closest('.st-editor'); $('.st-editor-body', ed).focus(); var c = cmd.dataset.stCmd; if (c === 'h2') D.execCommand('formatBlock', false, 'h2'); else if (c === 'p') D.execCommand('formatBlock', false, 'p'); else if (c === 'link') { var u = W.prompt('Link address'); if (u) D.execCommand('createLink', false, u); } else D.execCommand(c); emit(ed, 'st:edit', {}); return; }
      var vw = t.closest('[data-st-view]'); if (vw) { var tg = D.querySelector(vw.dataset.stTarget); if (tg) { tg.dataset.view = vw.dataset.stView; $$('[data-st-view][data-st-target="' + vw.dataset.stTarget + '"]').forEach(function (b) { b.setAttribute('aria-pressed', b === vw); }); } }
    });
    D.addEventListener('keydown', function (e) { if (e.target.matches && e.target.matches('.st-file') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); } });
    D.addEventListener('input', function (e) {
      var b = e.target.closest && e.target.closest('.st-editor-body'); if (b) { var ed = b.closest('.st-editor'), wc = $('[data-st-words]', ed), sv = $('[data-st-saved]', ed); if (wc) wc.textContent = (b.innerText.trim().match(/\S+/g) || []).length + ' words'; if (sv) { sv.textContent = 'Saving...'; clearTimeout(sv.__t); sv.__t = setTimeout(function () { sv.textContent = 'Saved'; }, 700); } }
    });
    D.addEventListener('change', function (e) {
      var cl = e.target.closest && e.target.closest('[data-st-checklist]'); if (cl) { var all = $$('input[type=checkbox]', cl), n = all.filter(function (i) { return i.checked; }).length, bar = $('[data-st-progress]', cl.parentNode); if (bar) { bar.style.width = n / all.length * 100 + '%'; var lab = $('[data-st-progress-label]', cl.parentNode); if (lab) lab.textContent = n + ' of ' + all.length + ' done'; } }
      var w = e.target.closest && e.target.closest('[data-st-wtoggle]'); if (w) { var el = D.querySelector('[data-w="' + w.dataset.stWtoggle + '"]'); if (el) el.hidden = !w.checked; try { var k = JSON.parse(localStorage.getItem('st-widgets') || '{}'); k[w.dataset.stWtoggle] = w.checked; localStorage.setItem('st-widgets', JSON.stringify(k)); } catch (x) { } }
    });
  }
  function init(root) {
    root = root || D;
    $$('.st-checklist', root).forEach(function (cl) { if (cl.__c) return; cl.__c = 1; var all = $$('input[type=checkbox]', cl); if (all.length) { var n = all.filter(function (i) { return i.checked; }).length, bar = $('[data-st-progress]', cl.parentNode); if (bar) { bar.style.width = n / all.length * 100 + '%'; var lab = $('[data-st-progress-label]', cl.parentNode); if (lab) lab.textContent = n + ' of ' + all.length + ' done'; } } });
    $$('.st-file', root).forEach(function (f) { f.tabIndex = 0; });
    try { var k = JSON.parse(localStorage.getItem('st-widgets') || '{}'); Object.keys(k).forEach(function (id) { var el = D.querySelector('[data-w="' + id + '"]'), cb = D.querySelector('[data-st-wtoggle="' + id + '"]'); if (el) el.hidden = !k[id]; if (cb) cb.checked = k[id]; }); } catch (x) { }
  }
  hook(init);
})();
