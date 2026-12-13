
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
  /* ---------- kanban (pointer based: mouse, touch long-press, keyboard Alt+arrows) ---------- */
  function counts(host) { $$('.st-kcol', host).forEach(function (c) { var n = $$('.st-kcard', c).length; var k = $('.st-kcol-count', c); if (k) k.textContent = n; }); }
  function kanban(host) {
    if (host.__k) return; host.__k = 1;
    $$('.st-kcard', host).forEach(function (c) { c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-roledescription', 'draggable card'); });
    var st = null, justDragged = false;
    host.addEventListener('pointerdown', function (e) {
      var card = e.target.closest('.st-kcard'); if (!card || e.target.closest('button,a,input,textarea') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var sx = e.clientX, sy = e.clientY, touch = e.pointerType === 'touch', timer = null, active = false;
      function begin(x, y) {
        active = true; var r = card.getBoundingClientRect(), g = card.cloneNode(true); g.classList.add('st-kghost'); g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; D.body.appendChild(g);
        card.dataset.dragging = '1'; st = { card: card, g: g, ox: x - r.left, oy: y - r.top, mark: D.createElement('div'), from: card.closest('.st-kcol') }; st.mark.className = 'st-kdrop';
      }
      function move(ev) {
        if (!active) { var d = Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy); if (touch) { if (d > 10) cancel(); return; } if (d > 5) begin(ev.clientX, ev.clientY); else return; }
        ev.preventDefault && ev.cancelable && ev.preventDefault();
        st.g.style.left = ev.clientX - st.ox + 'px'; st.g.style.top = ev.clientY - st.oy + 'px';
        var el = D.elementFromPoint(ev.clientX, ev.clientY), col = el && el.closest && el.closest('.st-kcol');
        $$('.st-kcol[data-over]', host).forEach(function (c) { if (c !== col) delete c.dataset.over; });
        if (!col || !host.contains(col)) { st.mark.remove(); return; }
        col.dataset.over = 'true'; var body = $('.st-kcol-body', col), cs = $$('.st-kcard', body).filter(function (c) { return c !== card; }), ref = null;
        for (var i = 0; i < cs.length; i++) { var b = cs[i].getBoundingClientRect(); if (ev.clientY < b.top + b.height / 2) { ref = cs[i]; break; } }
        body.insertBefore(st.mark, ref);
        var hb = host.getBoundingClientRect(); if (ev.clientX > hb.right - 40) host.scrollLeft += 14; else if (ev.clientX < hb.left + 40) host.scrollLeft -= 14;
      }
      function up() {
        clearTimeout(timer); D.removeEventListener('pointermove', move); D.removeEventListener('pointerup', up); D.removeEventListener('pointercancel', cancel); D.removeEventListener('touchmove', tm);
        if (!active || !st) return; var s = st; st = null;
        if (s.mark.parentNode) { s.mark.parentNode.insertBefore(s.card, s.mark); var col = s.card.closest('.st-kcol'); s.mark.remove(); delete s.card.dataset.dragging; s.g.remove(); $$('.st-kcol[data-over]', host).forEach(function (c) { delete c.dataset.over; }); counts(host); justDragged = true; setTimeout(function () { justDragged = false; }, 50); emit(host, 'st:move', { id: s.card.dataset.id, from: s.from.dataset.col, to: col.dataset.col, index: $$('.st-kcard', col).indexOf(s.card) }); }
        else { delete s.card.dataset.dragging; s.g.remove(); $$('.st-kcol[data-over]', host).forEach(function (c) { delete c.dataset.over; }); }
      }
      function cancel() { clearTimeout(timer); D.removeEventListener('pointermove', move); D.removeEventListener('pointerup', up); D.removeEventListener('pointercancel', cancel); D.removeEventListener('touchmove', tm); if (st) { delete st.card.dataset.dragging; st.g.remove(); st.mark.remove(); st = null; } }
      function tm(ev) { if (active && ev.cancelable) ev.preventDefault(); }
      D.addEventListener('pointermove', move); D.addEventListener('pointerup', up); D.addEventListener('pointercancel', cancel); D.addEventListener('touchmove', tm, { passive: false });
      if (touch) timer = setTimeout(function () { begin(sx, sy); if (navigator.vibrate) navigator.vibrate(8); }, 260);
    });
    host.addEventListener('click', function (e) { if (justDragged) { e.stopPropagation(); e.preventDefault(); } }, true);
    host.addEventListener('keydown', function (e) {
      var card = e.target.closest && e.target.closest('.st-kcard'); if (!card || !e.altKey || e.target !== card) return;
      var col = card.closest('.st-kcol'), cols = $$('.st-kcol', host), i = cols.indexOf(col), body = card.parentNode, kids = $$('.st-kcard', body), k = kids.indexOf(card), moved = false;
      var dk = key(e);
      if (dk === 'ArrowRight' && cols[i + 1]) { $('.st-kcol-body', cols[i + 1]).appendChild(card); moved = true; }
      else if (dk === 'ArrowLeft' && cols[i - 1]) { $('.st-kcol-body', cols[i - 1]).appendChild(card); moved = true; }
      else if (e.key === 'ArrowUp' && k > 0) { body.insertBefore(card, kids[k - 1]); moved = true; }
      else if (e.key === 'ArrowDown' && kids[k + 1]) { body.insertBefore(kids[k + 1], card); moved = true; }
      if (moved) { e.preventDefault(); card.focus(); counts(host); var nc = card.closest('.st-kcol'); emit(host, 'st:move', { id: card.dataset.id, from: col.dataset.col, to: nc.dataset.col, index: $$('.st-kcard', nc).indexOf(card) }); var live = $('.st-sr[data-kl]', host.parentNode) || host.parentNode.appendChild(Object.assign(D.createElement('div'), { className: 'st-sr' })); live.setAttribute('data-kl', ''); live.setAttribute('aria-live', 'polite'); live.textContent = 'Moved to ' + (($('.st-kcol-head', nc) || {}).textContent || '').replace(/\d+$/, '').trim(); }
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('.st-kadd'); if (b) { var col = b.closest('.st-kcol'); var f = D.createElement('form'); f.className = 'st-kform'; f.innerHTML = '<textarea class="st-textarea" rows="2" placeholder="Card title" aria-label="Card title"></textarea><div class="st-row" data-st-style="gap:6px"><button class="st-btn st-btn--primary st-btn--sm">Add</button><button type="button" class="st-btn st-btn--ghost st-btn--sm" data-cancel>Cancel</button></div>'; b.replaceWith(f); $('textarea', f).focus(); f.__b = b; return; }
      var c = e.target.closest('[data-cancel]'); if (c) { var f2 = c.closest('form'); f2.replaceWith(f2.__b); }
    });
    host.addEventListener('submit', function (e) {
      var f = e.target.closest('.st-kform'); if (!f) return; e.preventDefault(); var t = $('textarea', f).value.trim(); if (!t) return;
      var col = f.closest('.st-kcol'), card = D.createElement('article'); card.className = 'st-kcard st-enter'; card.tabIndex = 0; card.dataset.id = 'n' + (++uid); card.innerHTML = '<b>' + esc(t) + '</b>'; $('.st-kcol-body', col).appendChild(card); f.replaceWith(f.__b); counts(host); emit(host, 'st:kadd', { col: col.dataset.col, title: t, id: card.dataset.id });
    });
    host.addEventListener('keydown', function (e) { if (e.key === 'Escape' && e.target.closest('.st-kform')) { var f = e.target.closest('.st-kform'); f.replaceWith(f.__b); } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229 && e.target.matches('.st-kform textarea')) { e.preventDefault(); e.target.closest('form').requestSubmit(); } });
    counts(host);
  }

  S.kanban = kanban; hook(function (r) { $$('.st-kanban', r).forEach(kanban); });
})();
