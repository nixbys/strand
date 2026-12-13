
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
  /* ---------- messenger ---------- */
  function messenger(host, data) {
    var me = data.me || 'Me', chans = data.channels, cur = null; host.classList.add('st-msgr');
    function av(n, h) { return '<span class="st-avatar st-avatar--sm" data-st-style="background:var(--hue-' + (h || 1) + ');color:var(--canvas)">' + esc(n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span>'; }
    function list() {
      function row(c) { return '<button class="st-chan" data-ch="' + c.id + '" aria-current="' + (cur && cur.id === c.id) + '" data-unread="' + (c.unread > 0) + '">' + (c.kind === 'dm' ? av(c.name, c.hue) : '<span class="st-chan-hash">#</span>') + '<span class="st-clip">' + esc(c.name) + '</span>' + (c.unread ? '<span class="st-badge st-badge--accent">' + c.unread + '</span>' : '') + '</button>'; }
      return '<h4 aria-level="2">Channels</h4>' + chans.filter(function (c) { return c.kind !== 'dm'; }).map(row).join('') + '<h4 aria-level="2">Direct messages</h4>' + chans.filter(function (c) { return c.kind === 'dm'; }).map(row).join('');
    }
    function msgs() {
      var last = '', h = '';
      cur.msgs.forEach(function (m, i) {
        if (m.day && m.day !== last) { h += '<div class="st-day">' + esc(m.day) + '</div>'; last = m.day; }
        var rx = Object.keys(m.rx || {}).map(function (k) { return '<button data-rx="' + i + ':' + k + '" aria-pressed="' + !!(m.mine && m.mine[k]) + '" aria-label="' + k + ' ' + m.rx[k] + '">' + ic(k) + m.rx[k] + '</button>'; }).join('');
        h += '<div class="st-m">' + av(m.who, m.hue) + '<div class="st-m-body"><div class="st-m-top"><b>' + esc(m.who) + '</b><small>' + esc(m.t) + '</small></div><p class="st-m-text">' + esc(m.text) + '</p><div class="st-m-rx">' + rx + '<button data-rx="' + i + ':thumb-up" aria-label="Add reaction" data-st-style="' + (rx ? '' : 'opacity:.6') + '">' + ic('plus') + '</button></div></div></div>';
      }); return h;
    }
    function draw() {
      var info = '<div class="st-stack" data-st-style="--gap:12px"><b>About</b><p class="st-muted" data-st-style="margin:0">' + esc(cur.topic || '') + '</p></div><div class="st-stack" data-st-style="--gap:8px"><b>Members</b>' + (cur.members || []).map(function (m) { return '<div class="st-cluster" data-st-style="flex-wrap:nowrap;--gap:8px">' + av(m[0], m[1]) + '<span>' + esc(m[0]) + '</span></div>'; }).join('') + '</div>';
      host.innerHTML = '<aside class="st-msgr-list" aria-label="Conversations">' + list() + '</aside><section class="st-msgr-main"><header class="st-msgr-head"><button class="st-btn st-btn--icon st-btn--ghost st-btn--sm st-msgr-back" data-back aria-label="Back to conversations">' + ic('chevron-left') + '</button><b>' + (cur.kind === 'dm' ? '' : '# ') + esc(cur.name) + '</b><small class="st-clip">' + esc(cur.topic || '') + '</small></header><div class="st-msgr-log" role="log" aria-live="polite">' + msgs() + '</div><div class="st-typing" aria-live="polite"></div><form class="st-msgr-form"><input placeholder="Message ' + (cur.kind === 'dm' ? esc(cur.name) : '#' + esc(cur.name)) + '" aria-label="Message"><button class="st-btn st-btn--primary st-btn--icon" aria-label="Send">' + ic('send') + '</button></form></section><aside class="st-msgr-info" aria-label="Details">' + info + '</aside>';
      var lg = $('.st-msgr-log', host); lg.scrollTop = lg.scrollHeight;
    }
    function open(id) { cur = chans.filter(function (c) { return c.id === id; })[0]; cur.unread = 0; host.dataset.pane = 'chat'; draw(); emit(host, 'st:channel', { id: id }); }
    host.addEventListener('click', function (e) {
      var c = e.target.closest('[data-ch]'); if (c) { open(c.dataset.ch); return; }
      if (e.target.closest('[data-back]')) { host.dataset.pane = 'list'; draw(); return; }
      var r = e.target.closest('[data-rx]'); if (r) { var p = r.dataset.rx.split(':'), m = cur.msgs[+p[0]]; m.rx = m.rx || {}; m.mine = m.mine || {}; if (m.mine[p[1]]) { m.rx[p[1]]--; m.mine[p[1]] = 0; if (!m.rx[p[1]]) delete m.rx[p[1]]; } else { m.rx[p[1]] = (m.rx[p[1]] || 0) + 1; m.mine[p[1]] = 1; } var sc = $('.st-msgr-log', host).scrollTop; draw(); $('.st-msgr-log', host).scrollTop = sc; }
    });
    host.addEventListener('submit', function (e) {
      e.preventDefault(); var i = $('.st-msgr-form input', host), t = i.value.trim(); if (!t) return; var ch = cur;
      ch.msgs.push({ who: me, hue: data.hue || 3, t: 'now', text: t, day: ch.msgs.length && ch.msgs[ch.msgs.length - 1].day }); draw(); $('.st-msgr-form input', host).focus();
      if (ch.kind === 'dm' || ch.autoreply) { var ty = $('.st-typing', host); if (ty) ty.textContent = ch.name + ' is typing...'; setTimeout(function () { ch.msgs.push({ who: ch.kind === 'dm' ? ch.name : (ch.members && ch.members[1] ? ch.members[1][0] : 'Teammate'), hue: ch.hue || 2, t: 'now', text: ['Sounds good.', 'On it.', 'Thanks, noted!', 'Can we sync on this later today?'][Math.floor(Math.random() * 4)], day: ch.msgs[ch.msgs.length - 1].day }); if (cur === ch) { draw(); } else { ch.unread = (ch.unread || 0) + 1; draw(); } emit(host, 'st:message', { id: ch.id }); }, 1100); }
      emit(host, 'st:send', { id: ch.id, text: t });
    });
    cur = chans[0]; host.dataset.pane = D.documentElement.clientWidth < 760 ? 'list' : 'chat'; draw();
    host.stUnread = function () { return chans.reduce(function (a, c) { return a + (c.unread || 0); }, 0); };
  }

  S.messenger = messenger;
})();
