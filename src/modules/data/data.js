/* ===== Strand data module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  function $(s, r) { return (r || D).querySelector(s); }
  function emit(el, n, d) { el.dispatchEvent(new CustomEvent(n, { bubbles: true, detail: d })); }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- diff view ---------- */
  function lines(a, b) {   // line diff from the longest common subsequence
    var n = a.length, m = b.length, t = [], i, j, out = [];
    for (i = 0; i <= n; i++) { t.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    for (i = 0, j = 0; i < n || j < m;) {
      if (i < n && j < m && a[i] === b[j]) { out.push([' ', a[i], i + 1, j + 1]); i++; j++; }
      else if (j < m && (i >= n || t[i][j + 1] >= t[i + 1][j])) { out.push(['+', b[j], '', j + 1]); j++; }
      else { out.push(['-', a[i], i + 1, '']); i++; }
    }
    return out;
  }
  function diff(el) {
    if (el.__st) return; el.__st = 1;
    function src(k) { var s = el.getAttribute('data-' + k), t = s ? $(s) : $('template[data-' + k + ']', el); return t ? (t.content ? t.content.textContent : t.textContent).replace(/^\n/, '').replace(/\s+$/, '') : ''; }
    var d = lines(src('before').split('\n'), src('after').split('\n')), ctx = +(el.getAttribute('data-context') || 3), add = 0, del = 0, rows = '', keep = d.map(function () { return false; });
    d.forEach(function (r, i) { if (r[0] !== ' ') { if (r[0] === '+') add++; else del++; for (var k = Math.max(0, i - ctx); k <= Math.min(d.length - 1, i + ctx); k++) keep[k] = true; } });
    for (var i = 0; i < d.length; i++) {
      if (!keep[i]) { var s = i; while (i < d.length && !keep[i]) i++; rows += '<tr class="st-diff-skip"><td colspan="4">' + (i - s) + ' unchanged line' + (i - s === 1 ? '' : 's') + '</td></tr>'; i--; continue; }
      var r = d[i], k = r[0] === '+' ? 'add' : r[0] === '-' ? 'del' : '', tag = k === 'add' ? 'ins' : k === 'del' ? 'del' : '';
      rows += '<tr' + (k ? ' class="st-diff-' + k + '"' : '') + '><td class="st-diff-n">' + r[2] + '</td><td class="st-diff-n">' + r[3] + '</td><td class="st-diff-s">' +
        (k ? '<span aria-hidden="true">' + r[0] + '</span><span class="st-sr">' + (k === 'add' ? 'Added' : 'Removed') + '</span>' : '') + '</td><td>' + (tag ? '<' + tag + '>' + esc(r[1]) + '</' + tag + '>' : esc(r[1])) + '</td></tr>';
    }
    var cap = add + ' line' + (add === 1 ? '' : 's') + ' added, ' + del + ' removed';
    el.innerHTML = '<table><caption>' + esc(el.getAttribute('data-title') ? el.getAttribute('data-title') + ': ' : '') + cap + '</caption><thead class="st-sr"><tr><th>Old line</th><th>New line</th><th>Change</th><th>Text</th></tr></thead><tbody>' + rows + '</tbody></table>';
    emit(el, 'st:diff', { added: add, removed: del });
  }

  /* ---------- virtual list: Strand.vlist(el, { count, row, render(i) }) ---------- */
  function vlist(el, o) {
    var row = o.row || 48, inner = D.createElement('div'), a = -1, b = -1, raf = 0;
    inner.className = 'st-vlist-inner'; inner.setAttribute('role', 'none'); el.replaceChildren(inner);
    if (!el.hasAttribute('role')) el.setAttribute('role', 'list');
    if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
    function draw(force) {
      raf = 0; inner.style.blockSize = o.count * row + 'px';
      var top = el.scrollTop, h = el.clientHeight || 480, na = Math.max(0, Math.floor(top / row) - 5), nb = Math.min(o.count, Math.ceil((top + h) / row) + 5);
      if (!force && na === a && nb === b) return; a = na; b = nb;
      var f = D.createDocumentFragment();   // styles go through the DOM, not style attributes, so a strict CSP allows them
      for (var i = a; i < b; i++) {
        var r = D.createElement('div'); r.className = 'st-vlist-row'; r.setAttribute('role', 'listitem'); r.setAttribute('aria-setsize', o.count); r.setAttribute('aria-posinset', i + 1);
        r.style.top = i * row + 'px'; r.style.blockSize = row + 'px'; r.innerHTML = o.render(i); f.appendChild(r);
      }
      inner.replaceChildren(f); emit(el, 'st:range', { first: a, last: b - 1, count: o.count });
    }
    el.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { draw(); }); }, { passive: true });
    if ('ResizeObserver' in W) new ResizeObserver(function () { draw(); }).observe(el);
    draw(true);
    return { refresh: function (count) { if (count != null) o.count = count; draw(true); }, scrollTo: function (i) { el.scrollTop = i * row; draw(); } };
  }

  hook(function (r) { Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-diff]'), diff); });
  S.diff = diff; S.diff.lines = lines; S.vlist = vlist;
})();
