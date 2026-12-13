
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
  /* ---------- mail ---------- */
  function mail(host, data) {
    var folder = 'inbox', sel = null, msgs = data.messages; host.classList.add('st-mail');
    function vis() { return msgs.filter(function (m) { return m.folder === folder; }); }
    function draw() {
      var fs = data.folders.map(function (f) { var n = msgs.filter(function (m) { return m.folder === f.id && m.unread; }).length; return '<button class="st-side-item" data-f="' + f.id + '" aria-current="' + (f.id === folder ? 'page' : 'false') + '">' + ic(f.icon) + '<span class="st-side-label">' + f.name + '</span>' + (n ? '<span class="st-badge st-badge--accent">' + n + '</span>' : '') + '</button>'; }).join('');
      var items = vis().map(function (m) { return '<div class="st-mail-item" role="listitem" tabindex="0" data-m="' + m.id + '" data-unread="' + !!m.unread + '" aria-current="' + (sel === m.id) + '"><span class="st-star" role="button" aria-label="Star" tabindex="0" data-star="' + m.id + '" aria-pressed="' + !!m.star + '">' + ic('star') + '</span><span><span class="st-mail-top"><b class="st-clip">' + esc(m.from) + '</b><small>' + esc(m.time) + '</small></span><span class="st-mail-sub st-clip" data-st-style="display:block">' + esc(m.subject) + '</span><span class="st-mail-snip st-clip" data-st-style="display:block">' + esc(m.body[0]) + '</span></span></div>'; }).join('') || '<div class="st-empty"><h3 aria-level="2">Nothing in ' + folder + '</h3><p data-st-style="margin:0">You are all caught up.</p></div>';
      var m = msgs.filter(function (x) { return x.id === sel; })[0], read;
      if (m) read = '<div class="st-mail-bar"><button class="st-btn st-btn--sm st-btn--ghost st-msgr-back" data-back data-st-style="display:none">' + ic('chevron-left') + 'Back</button><button class="st-btn st-btn--sm" data-act="reply">' + ic('send') + 'Reply</button><button class="st-btn st-btn--sm" data-act="archive">Archive</button><button class="st-btn st-btn--sm st-btn--danger" data-act="trash">' + ic('trash') + 'Delete</button></div><article class="st-mail-msg"><h2>' + esc(m.subject) + '</h2><div class="st-cluster" data-st-style="flex-wrap:nowrap"><span class="st-avatar" data-st-style="background:var(--hue-' + (m.hue || 1) + ');color:var(--canvas)">' + esc(m.from.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span><div><b>' + esc(m.from) + '</b><div class="st-muted" data-st-style="font-size:13px">to me - ' + esc(m.time) + '</div></div></div>' + m.body.map(function (p) { return '<p data-st-style="margin:0;line-height:1.65">' + esc(p) + '</p>'; }).join('') + '</article>';
      else read = '<div class="st-empty" data-st-style="margin:auto"><span class="st-tile-ico">' + ic('mail') + '</span><h3 aria-level="2">Select a message</h3><p data-st-style="margin:0">Choose a conversation to read it here.</p></div>';
      host.innerHTML = '<nav class="st-mail-folders" aria-label="Folders">' + fs + '</nav><div class="st-mail-list" role="list">' + items + '</div><div class="st-mail-read">' + read + '</div>';
    }
    host.addEventListener('click', function (e) {
      var s = e.target.closest('[data-star]'); if (s) { e.stopPropagation(); var m = msgs.filter(function (x) { return String(x.id) === s.dataset.star; })[0]; m.star = !m.star; draw(); return; }
      var f = e.target.closest('[data-f]'); if (f) { folder = f.dataset.f; sel = null; host.dataset.pane = 'list'; draw(); return; }
      var it = e.target.closest('[data-m]'); if (it) { sel = it.dataset.m; msgs.forEach(function (x) { if (String(x.id) === sel) { x.unread = false; sel = x.id; } }); host.dataset.pane = 'read'; draw(); emit(host, 'st:read', { id: sel }); return; }
      if (e.target.closest('[data-back]')) { host.dataset.pane = 'list'; draw(); return; }
      var a = e.target.closest('[data-act]'); if (a) { var m2 = msgs.filter(function (x) { return x.id === sel; })[0]; if (a.dataset.act === 'reply') { emit(host, 'st:compose', { to: m2.from, subject: 'Re: ' + m2.subject }); return; } m2.folder = a.dataset.act === 'trash' ? 'trash' : 'archive'; sel = null; host.dataset.pane = 'list'; draw(); emit(host, 'st:mail-action', { action: a.dataset.act }); }
    });
    host.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-star], .st-mail-item')) { e.preventDefault(); e.target.click(); } });
    host.stAdd = function (m) { m.id = m.id || 'm' + (++uid); msgs.unshift(m); draw(); };
    host.dataset.pane = 'list'; draw();
    var mq = W.matchMedia('(max-width:760px)'); function bb() { $$('[data-back]', host).forEach(function (b) { b.style.display = mq.matches ? 'inline-flex' : 'none'; }); } new MutationObserver(bb).observe(host, { childList: true }); bb();
  }

  S.mail = mail;
})();
