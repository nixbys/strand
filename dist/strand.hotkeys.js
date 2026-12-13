
/* ===== Strand v3b behaviours: media player, hotkeys, OTP, strength, lightbox ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function ic(n) { return S.icon(n); }
  function fmt(t) { if (!isFinite(t)) return '0:00'; t = Math.floor(t); var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  /* ---------- hotkeys ---------- */
  var HK = { list: [], seq: '', seqT: 0, enabled: true };
  try { HK.enabled = localStorage.getItem('st-hotkeys') !== 'off'; } catch (e) { }
  function norm(k) { return k.toLowerCase().replace(/\s+/g, ' ').replace('ctrl', 'mod').replace('cmd', 'mod').replace('meta', 'mod'); }
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !/^(checkbox|radio|button|range)$/.test(t.type || '')); }
  function pretty(k) { var mac = /Mac|iPhone|iPad/.test(navigator.platform); return k.split(' ').map(function (c) { return c.split('+').map(function (p) { return p === 'mod' ? (mac ? '⌘' : 'Ctrl') : p === 'shift' ? 'Shift' : p === 'alt' ? (mac ? '⌥' : 'Alt') : p === 'esc' ? 'Esc' : p.length === 1 ? p.toUpperCase() : p[0].toUpperCase() + p.slice(1); }); }); }
  function kbd(k) { return '<span class="st-keys">' + pretty(k).map(function (c, i) { return (i ? '<span>then</span>' : '') + c.map(function (p) { return '<kbd class="st-kbd">' + esc(p) + '</kbd>'; }).join('<span>+</span>'); }).join('') + '</span>'; }
  function combo(e) { var k = e.key; if (k === ' ') k = 'space'; k = k.length === 1 ? k.toLowerCase() : k.toLowerCase().replace('arrow', '').replace('escape', 'esc'); var p = []; if (e.ctrlKey || e.metaKey) p.push('mod'); if (e.altKey) p.push('alt'); if (e.shiftKey && (k.length > 1 || p.length || /[a-z]/.test(k))) p.push('shift'); p.push(k); return p.join('+'); }
  function hint(t) { var h = D.createElement('div'); h.className = 'st-hk-hint'; h.setAttribute('role', 'status'); h.textContent = t; D.body.appendChild(h); setTimeout(function () { h.remove(); }, 1400); }
  var hotkeys = {
    register: function (o) { o.keys = norm(o.keys); HK.list.push(o); return function () { HK.list = HK.list.filter(function (x) { return x !== o; }); }; },
    enabled: function (v) { if (v === undefined) return HK.enabled; HK.enabled = !!v; try { localStorage.setItem('st-hotkeys', v ? 'on' : 'off'); } catch (e) { } emit(D, 'st:hotkeys', { enabled: HK.enabled }); },
    list: function () { return HK.list.slice(); },
    sheet: function () {
      var g = {}; HK.list.forEach(function (h) { if (h.desc) (g[h.group || 'General'] = g[h.group || 'General'] || []).push(h); });
      var html = '<div class="st-hk-sheet">' + Object.keys(g).map(function (k) { return '<div><h4>' + esc(k) + '</h4>' + g[k].map(function (h) { return '<div class="st-hk-row"><span>' + esc(h.desc) + '</span>' + kbd(h.keys) + '</div>'; }).join('') + '</div>'; }).join('') + '</div><label class="st-switch-row" style="display:flex;gap:10px;align-items:center;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)"><input type="checkbox" class="st-switch" data-st-hk-toggle ' + (HK.enabled ? 'checked' : '') + '><span>Enable single-key shortcuts<br><small class="st-muted">Modifier shortcuts such as Ctrl+K stay on.</small></span></label>';
      var dlg = $('#st-hk-dialog'); if (!dlg) { dlg = D.createElement('dialog'); dlg.id = 'st-hk-dialog'; dlg.className = 'st-modal'; dlg.setAttribute('aria-label', 'Keyboard shortcuts'); D.body.appendChild(dlg); }
      dlg.innerHTML = '<div class="st-modal-head"><h2 class="st-h3" style="margin:0">Keyboard shortcuts</h2><button class="st-btn st-btn--icon st-btn--ghost" data-st-close aria-label="Close">' + ic('x') + '</button></div><div class="st-modal-body"><label class="st-switch" style="margin-bottom:16px"><input type="checkbox" role="switch" data-st-hk-toggle' + (HK.enabled ? ' checked' : '') + '><span>Single-key shortcuts</span></label>' + html + '</div>'; if (!dlg.open) dlg.showModal();
    }
  };
  D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-st-hk-toggle]')) hotkeys.enabled(e.target.checked); });
  function syncHk() { D.querySelectorAll('[data-st-hk-toggle]').forEach(function (i) { i.checked = HK.enabled; }); }
  D.addEventListener('st:hotkeys', syncHk); if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', syncHk); else syncHk();
  D.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.isComposing) return; var c = combo(e), t = e.target, single = !/mod|alt/.test(c);
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
    if (typing(t) && (single || c === 'mod+k' && false) && c !== 'esc') return;
    if (single && !HK.enabled) return;
    if (t.closest && t.closest('[data-st-player]') && single && /^(space|k|j|l|m|f|c|t|i|left|right|up|down|[0-9]|<|>|,|\.)$/.test(c)) return;
    var now = Date.now(), seq = HK.seq && now - HK.seqT < 1200 ? HK.seq + ' ' + c : c;
    var hit = HK.list.filter(function (h) { return h.keys === seq && (!h.when || h.when()); })[0], pre = !hit && HK.list.some(function (h) { return h.keys.indexOf(seq + ' ') === 0; });
    if (!hit && seq !== c) { seq = c; hit = HK.list.filter(function (h) { return h.keys === c && (!h.when || h.when()); })[0]; pre = !hit && HK.list.some(function (h) { return h.keys.indexOf(c + ' ') === 0; }); }
    if (hit) { HK.seq = ''; if (hit.prevent !== false) e.preventDefault(); hit.run(e); if (hit.toast) hint(hit.toast); return; }
    if (pre) { HK.seq = seq; HK.seqT = now; hint(pretty(seq)[0].join('+') + ' ...'); e.preventDefault(); } else HK.seq = '';
  });
  D.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-st-hk-toggle]')) hotkeys.enabled(e.target.checked); });
  function declarative(root) {
    $$('[data-st-hotkey]', root || D).forEach(function (el) {
      if (el.__hk) return; el.__hk = 1; var k = el.dataset.stHotkey; el.setAttribute('aria-keyshortcuts', k.replace(/mod/i, 'Control'));
      hotkeys.register({ keys: k, desc: el.dataset.stHotkeyLabel || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 40), group: el.dataset.stHotkeyGroup || 'Navigate', run: function () { if (el.matches('input,textarea')) el.focus(); else if (el.tagName === 'A' || el.tagName === 'BUTTON') el.click(); else el.focus(); } });
    });
  }
  /* default global set; pages can add more */
  var defaults = [
    { keys: '?', desc: 'Show keyboard shortcuts', group: 'General', run: function () { hotkeys.sheet(); } },
    { keys: 'mod+k', desc: 'Open command palette', group: 'General', run: function () { var d = $('dialog.st-cmd'); if (d && d.stOpen) d.stOpen(); } },
    { keys: '/', desc: 'Focus search', group: 'General', run: function () { var s = $('[data-st-search],input[type=search]'); if (s) s.focus(); } },
    { keys: 'shift+d', desc: 'Toggle dark theme', group: 'General', toast: 'Theme toggled', run: function () { var b = $('[data-st-theme-toggle]'); if (b) b.click(); } },
    { keys: 'esc', desc: 'Close dialog or menu', group: 'General', prevent: false, run: function () { } }
  ];
  defaults.forEach(hotkeys.register);

  S.hotkeys = hotkeys; hook(declarative);
})();
