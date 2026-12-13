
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

  /* ---------- full calendar ---------- */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mins(t) { var p = (t || '0:0').split(':'); return +p[0] * 60 + +p[1]; }
  function fullCal(host, opt) {
    opt = opt || {}; var cur = opt.date ? pd(opt.date) : new Date(), view = opt.view || 'month', evs = (opt.events || []).slice(), today = iso(new Date());
    function week0(d) { var x = new Date(d); x.setDate(x.getDate() - x.getDay()); return x; }
    function evOn(day) { return evs.filter(function (e) { return e.date === day; }).sort(function (a, b) { return mins(a.start) - mins(b.start); }); }
    function chip(e) { return '<button class="st-ev" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + '" title="' + esc(e.title) + (e.start ? ' ' + e.start : '') + '">' + (e.start ? '<b data-st-style="font-weight:600">' + e.start + '</b> ' : '') + esc(e.title) + '</button>'; }
    function draw() {
      var title, body = '';
      if (view === 'month') {
        title = MON[cur.getMonth()] + ' ' + cur.getFullYear(); var f = new Date(cur.getFullYear(), cur.getMonth(), 1); f.setDate(1 - f.getDay());
        body = '<div class="st-fcal-month" role="group" aria-label="Month">' + DOW.map(function (d) { return '<div class="st-fcal-dow" aria-hidden="true">' + d + '</div>'; }).join('');
        for (var i = 0; i < 42; i++) { var d = new Date(f); d.setDate(f.getDate() + i); var k = iso(d), es = evOn(k); body += '<div class="st-fcal-cell" data-d="' + k + '" data-out="' + (d.getMonth() !== cur.getMonth()) + '" data-today="' + (k === today) + '"><span class="st-fcal-num">' + d.getDate() + '</span>' + es.slice(0, 3).map(chip).join('') + (es.length > 3 ? '<span class="st-fcal-more">+' + (es.length - 3) + ' more</span>' : '') + '</div>'; }
        body += '</div>';
      } else if (view === 'week') {
        var w = week0(cur), e2 = new Date(w); e2.setDate(w.getDate() + 6); title = MON[w.getMonth()].slice(0, 3) + ' ' + w.getDate() + ' - ' + MON[e2.getMonth()].slice(0, 3) + ' ' + e2.getDate() + ', ' + e2.getFullYear();
        body = '<div class="st-fcal-week"><div class="st-fcal-dow"></div>';
        for (var j = 0; j < 7; j++) { var dd = new Date(w); dd.setDate(w.getDate() + j); body += '<div class="st-fcal-dow" data-st-style="text-align:center">' + DOW[j] + ' ' + dd.getDate() + '</div>'; }
        body += '<div class="st-fcal-hours">' + Array.apply(null, Array(14)).map(function (_, h) { return '<div>' + ('0' + (h + 7)).slice(-2) + ':00</div>'; }).join('') + '</div>';
        for (var c = 0; c < 7; c++) { var dc = new Date(w); dc.setDate(w.getDate() + c); var kc = iso(dc); body += '<div class="st-fcal-col" data-d="' + kc + '" data-today="' + (kc === today) + '" data-st-style="height:672px">' + evOn(kc).filter(function (e) { return e.start; }).map(function (e) { var top = (mins(e.start) - 420) / 60 * 48, h = Math.max(22, (mins(e.end || e.start) - mins(e.start)) / 60 * 48 - 2); return '<button class="st-ev" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + ';top:' + top + 'px;height:' + h + 'px"><b>' + e.start + '</b> ' + esc(e.title) + '</button>'; }).join('') + '</div>'; }
        body += '</div>';
      } else {
        title = 'Agenda'; var days = {}; evs.filter(function (e) { return e.date >= iso(cur); }).sort(function (a, b) { return (a.date + a.start) < (b.date + b.start) ? -1 : 1; }).forEach(function (e) { (days[e.date] = days[e.date] || []).push(e); });
        var ks = Object.keys(days).slice(0, 14); body = '<div class="st-agenda">' + (ks.length ? ks.map(function (k) { var d = pd(k); return '<div class="st-agenda-day"><b>' + DOW[d.getDay()] + ', ' + MON[d.getMonth()].slice(0, 3) + ' ' + d.getDate() + '<small>' + (k === today ? 'Today' : '') + '</small></b><div>' + days[k].map(function (e) { return '<button class="st-agenda-item" data-ev="' + esc(e.id) + '" data-st-style="--c:' + HUE[(e.color || 1) - 1] + '"><b data-st-style="font-weight:500">' + esc(e.title) + '</b><small>' + (e.start ? e.start + (e.end ? ' - ' + e.end : '') : 'All day') + '</small></button>'; }).join('') + '</div></div>'; }).join('') : '<div class="st-empty"><h3>Nothing scheduled</h3><p data-st-style="margin:0">Add an event to get started.</p></div>') + '</div>';
      }
      host.className = 'st-fcal'; host.innerHTML = '<div class="st-fcal-bar"><button class="st-btn st-btn--icon st-btn--sm" data-nav="-1" aria-label="Previous">' + ic('chevron-left') + '</button><button class="st-btn st-btn--icon st-btn--sm" data-nav="1" aria-label="Next">' + ic('chevron-right') + '</button><button class="st-btn st-btn--sm" data-nav="0">Today</button><h2 class="st-fcal-title" aria-live="polite">' + title + '</h2><span class="st-spacer"></span><div class="st-seg" role="group" aria-label="View">' + ['month', 'week', 'agenda'].map(function (v) { return '<button data-view="' + v + '" aria-pressed="' + (v === view) + '">' + v[0].toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</div></div>' + body;
    }
    host.addEventListener('click', function (e) {
      var n = e.target.closest('[data-nav]'); if (n) { var v = +n.dataset.nav; if (!v) cur = new Date(); else if (view === 'month') cur = new Date(cur.getFullYear(), cur.getMonth() + v, 1); else cur.setDate(cur.getDate() + v * 7); draw(); return; }
      var vb = e.target.closest('[data-view]'); if (vb) { view = vb.dataset.view; draw(); return; }
      var ev = e.target.closest('[data-ev]'); if (ev) { e.stopPropagation(); emit(host, 'st:cal-event', { event: evs.filter(function (x) { return String(x.id) === ev.dataset.ev; })[0] }); return; }
      var cell = e.target.closest('[data-d]'); if (cell) { var t = ''; if (cell.classList.contains('st-fcal-col')) { var r = cell.getBoundingClientRect(), h = Math.floor((e.clientY - r.top) / 48) + 7; t = ('0' + h).slice(-2) + ':00'; } emit(host, 'st:cal-day', { date: cell.dataset.d, time: t }); }
    });
    host.stAdd = function (ev) { ev.id = ev.id || 'e' + (++uid); evs.push(ev); draw(); return ev; };
    host.stRemove = function (id) { evs = evs.filter(function (x) { return String(x.id) !== String(id); }); draw(); };
    host.stEvents = function () { return evs.slice(); };
    host.stGo = function (d) { cur = pd(d); draw(); };
    draw();
  }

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

  /* ---------- charts ---------- */
  function donut(el, o) {
    var total = o.items.reduce(function (a, i) { return a + i.value; }, 0), r = 56, C = 2 * Math.PI * r, off = 0;
    var segs = o.items.map(function (it, i) { var l = it.value / total * C, s = '<circle cx="80" cy="80" r="' + r + '" fill="none" stroke="' + (it.color || HUE[i % 6]) + '" stroke-width="22" stroke-dasharray="' + Math.max(0, l - 1.5) + ' ' + C + '" stroke-dashoffset="' + -off + '"><title>' + esc(it.name) + ': ' + it.value + '</title></circle>'; off += l; return s; }).join('');
    el.innerHTML = '<div class="st-donut"><div class="st-donut-c"><svg viewBox="0 0 160 160" role="img" aria-label="' + esc(o.title || 'Breakdown') + '"><circle cx="80" cy="80" r="' + r + '" fill="none" stroke="var(--surface-sunken)" stroke-width="22"/>' + segs + '</svg><div><b>' + (o.center || total.toLocaleString('en-US')) + '</b><small>' + esc(o.label || 'Total') + '</small></div></div><ul class="st-donut-leg">' + o.items.map(function (it, i) { return '<li><i data-st-style="--c:' + (it.color || HUE[i % 6]) + '"></i>' + esc(it.name) + '<b>' + (o.pct === false ? it.value : Math.round(it.value / total * 100) + '%') + '</b></li>'; }).join('') + '</ul></div>';
  }
  function gauge(el, o) { var p = Math.max(0, Math.min(1, o.value / (o.max || 100))), L = Math.PI * 80; el.innerHTML = '<div class="st-gauge"><svg viewBox="0 0 200 110" role="img" aria-label="' + esc(o.label || 'Gauge') + ' ' + o.value + '"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--surface-sunken)" stroke-width="16" stroke-linecap="round"/><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="' + (o.color || 'var(--accent)') + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + L * p + ' ' + L + '"/></svg><b>' + (o.display || o.value) + '</b><small>' + esc(o.label || '') + '</small></div>'; }
  function funnel(el, o) { var mx = o.steps[0].value; el.innerHTML = '<div class="st-funnel" role="list">' + o.steps.map(function (s, i) { return '<div role="listitem" data-st-style="--w:' + Math.max(28, s.value / mx * 100) + '%;--k:' + i + '">' + esc(s.name) + '<span>' + s.value.toLocaleString('en-US') + '</span></div>'; }).join('') + '</div>'; }
  function hbar(el, o) { var mx = Math.max.apply(0, o.items.map(function (i) { return i.value; })); el.innerHTML = '<div class="st-hbar">' + o.items.map(function (it, i) { return '<div><span class="st-clip">' + esc(it.name) + '</span><i data-st-style="--w:' + it.value / mx * 100 + '%;--c:' + (it.color || (o.mono ? 'var(--accent)' : HUE[i % 6])) + '"></i><b>' + (o.fmt ? o.fmt(it.value) : it.value.toLocaleString('en-US')) + '</b></div>'; }).join('') + '</div>'; }
  function heatmap(el, o) { var cols = o.cols.length, mx = Math.max.apply(0, [].concat.apply([], o.values)); el.innerHTML = '<div class="st-heat" data-st-style="--cols:' + cols + '" role="img" aria-label="' + esc(o.title || 'Heatmap') + '"><span></span>' + o.cols.map(function (c) { return '<span data-st-style="text-align:center">' + c + '</span>'; }).join('') + o.rows.map(function (r, i) { return '<span>' + r + '</span>' + o.values[i].map(function (v, j) { return '<i data-st-style="--v:' + v / mx + '" title="' + r + ' ' + o.cols[j] + ': ' + v + '"></i>'; }).join(''); }).join('') + '</div>'; }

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
    $$('.st-kanban', root).forEach(function (k) { S.guard(k, 'Board', function () { kanban(k); }); });
    $$('.st-checklist', root).forEach(function (cl) { if (cl.__c) return; cl.__c = 1; var all = $$('input[type=checkbox]', cl); if (all.length) { var n = all.filter(function (i) { return i.checked; }).length, bar = $('[data-st-progress]', cl.parentNode); if (bar) { bar.style.width = n / all.length * 100 + '%'; var lab = $('[data-st-progress-label]', cl.parentNode); if (lab) lab.textContent = n + ' of ' + all.length + ' done'; } } });
    $$('.st-file', root).forEach(function (f) { f.tabIndex = 0; });
    try { var k = JSON.parse(localStorage.getItem('st-widgets') || '{}'); Object.keys(k).forEach(function (id) { var el = D.querySelector('[data-w="' + id + '"]'), cb = D.querySelector('[data-st-wtoggle="' + id + '"]'); if (el) el.hidden = !k[id]; if (cb) cb.checked = k[id]; }); } catch (x) { }
  }
  function g(what, fn) { return function (el) { var a = arguments; return S.guard(el, what, function () { return fn.apply(null, a); }); }; }
  S.kanban = g('Board', kanban); S.fullCal = g('Calendar', fullCal); S.messenger = g('Messages', messenger); S.mail = g('Mail', mail); S.donut = g('Chart', donut); S.gauge = g('Chart', gauge); S.funnel = g('Chart', funnel); S.hbar = g('Chart', hbar); S.heatmap = g('Chart', heatmap); S.initExt2 = init;
  var b2 = S.init; S.init = function (r) { b2(r); init(r); };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { init(); }); else init();
})();
