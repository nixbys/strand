/* ===== Strand data module ===== */
(function () {
  'use strict';
  var D = document, W = window, S = W.Strand;
  var U = S.u;
  var $ = U.$, emit = U.emit, esc = U.esc;
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }

  /* ---------- diff view ---------- */
  function lines(A, B) {   // line diff from the longest common subsequence
    // lines that match at the start and end are kept as they are, so the table only covers the changed middle
    var p = 0, s = 0, t = [], i, j, out = [];
    while (p < A.length && p < B.length && A[p] === B[p]) { out.push([' ', A[p], p + 1, p + 1]); p++; }
    while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
    var a = A.slice(p, A.length - s), b = B.slice(p, B.length - s), n = a.length, m = b.length;
    for (i = 0; i <= n; i++) { t.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    for (i = 0, j = 0; i < n || j < m;) {
      if (i < n && j < m && a[i] === b[j]) { out.push([' ', a[i], p + i + 1, p + j + 1]); i++; j++; }
      else if (j < m && (i >= n || t[i][j + 1] >= t[i + 1][j])) { out.push(['+', b[j], '', p + j + 1]); j++; }
      else { out.push(['-', a[i], p + i + 1, '']); i++; }
    }
    for (i = s; i > 0; i--) out.push([' ', A[A.length - i], A.length - i + 1, B.length - i + 1]);
    return out;
  }
  function diff(el) {
    if (el.__st) return; el.__st = 1;
    function src(k) { var s = el.getAttribute('data-' + k), t = s ? $(s) : $('template[data-' + k + ']', el); return t ? (t.content ? t.content.textContent : t.textContent).replace(/^\n/, '').replace(/\s+$/, '') : ''; }
    var d = lines(src('before').split('\n'), src('after').split('\n')), ctx = parseInt(el.getAttribute('data-context'), 10), add = 0, del = 0, rows = '', keep = d.map(function () { return false; });
    if (!(ctx >= 0)) ctx = 3;   // missing, negative or not a number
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
    var rh = function () { return (typeof o.row === 'function' ? o.row() : o.row) || 48; }, row = rh(), inner = D.createElement('div'), a = -1, b = -1, raf = 0;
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
    if ('ResizeObserver' in W) new ResizeObserver(function () { var n = rh(); draw(n !== row && (row = n)); }).observe(el);
    draw(true);
    return { refresh: function (count) { if (count != null) o.count = count; draw(true); }, scrollTo: function (i) { el.scrollTop = i * row; draw(); } };
  }

  hook(function (r) { Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-diff]'), diff); });
  S.diff = diff; S.diff.lines = lines; S.vlist = vlist;
})();
