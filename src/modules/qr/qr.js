/* ===== Strand qr module ===== */
(function () {
  'use strict';
  var D = document, S = window.Strand;
  /* A QR code encoder (byte mode, versions 1-10, error correction L/M/Q/H), after the ISO/IEC 18004 steps
     as set out by Project Nayuki. Draws an SVG: dark modules on white with a 4-module quiet zone. */
  var ECC = [[0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18], [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24], [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28]];
  var BLK = [[0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4], [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5], [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8], [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8]];
  var FMT = [1, 0, 3, 2];   // format bits for L, M, Q, H
  function bit(x, i) { return ((x >>> i) & 1) !== 0; }
  function raw(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function cap(v, e) { return Math.floor(raw(v) / 8) - ECC[e][v] * BLK[e][v]; }
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; }
  function divisor(d) { var r = []; for (var i = 0; i < d - 1; i++) r.push(0); r.push(1); var root = 1; for (i = 0; i < d; i++) { for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function rem(data, div) { var r = div.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
  function utf8(s) { var u = unescape(encodeURIComponent(s)), a = []; for (var i = 0; i < u.length; i++) a.push(u.charCodeAt(i)); return a; }

  function encode(text, level) {
    var e = 'LMQH'.indexOf((level || 'M').toUpperCase()); if (e < 0) e = 1;
    var data = utf8(text), v, bits = [];
    for (v = 1; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + data.length * 8 <= cap(v, e) * 8) break;
    if (v > 10) throw new RangeError('Text too long for a QR code here (' + data.length + ' bytes)');
    function put(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(data.length, v < 10 ? 8 : 16); data.forEach(function (b) { put(b, 8); });
    var max = cap(v, e) * 8; put(0, Math.min(4, max - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (var pad = 0xEC; bits.length < max; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var cw = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
    // error correction, split into blocks and interleaved
    var nb = BLK[e][v], el = ECC[e][v], rc = Math.floor(raw(v) / 8), ns = nb - rc % nb, sl = Math.floor(rc / nb), dv = divisor(el), blocks = [], k = 0;
    for (i = 0; i < nb; i++) { var d = cw.slice(k, k + sl - el + (i < ns ? 0 : 1)); k += d.length; var c = rem(d, dv); if (i < ns) d.push(0); blocks.push(d.concat(c)); }
    var all = []; for (i = 0; i < blocks[0].length; i++) for (j = 0; j < nb; j++) if (i !== sl - el || j >= ns) all.push(blocks[j][i]);
    // the grid
    var n = v * 4 + 17, m = [], fn = [];
    for (i = 0; i < n; i++) { m.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    function set(x, y, on) { m[y][x] = on; fn[y][x] = true; }
    for (i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (p) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var q = Math.max(Math.abs(dx), Math.abs(dy)), x = p[0] + dx, y = p[1] + dy; if (x >= 0 && x < n && y >= 0 && y < n) set(x, y, q !== 2 && q !== 4); } });
    if (v > 1) {
      var na = Math.floor(v / 7) + 2, step = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
      for (var ps = n - 7; pos.length < na; ps -= step) pos.splice(1, 0, ps);
      for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
        for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) set(pos[i] + ax, pos[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
      }
    }
    function format(mask) {
      var dt = FMT[e] << 3 | mask, r = dt; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var f = (dt << 10 | r) ^ 0x5412;
      for (i = 0; i <= 5; i++) set(8, i, bit(f, i));
      set(8, 7, bit(f, 6)); set(8, 8, bit(f, 7)); set(7, 8, bit(f, 8));
      for (i = 9; i < 15; i++) set(14 - i, 8, bit(f, i));
      for (i = 0; i < 8; i++) set(n - 1 - i, 8, bit(f, i));
      for (i = 8; i < 15; i++) set(8, n - 15 + i, bit(f, i));
      set(8, n - 8, true);
    }
    format(0);
    if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); var vb = v << 12 | r; for (i = 0; i < 18; i++) { var a = n - 11 + i % 3, bb = Math.floor(i / 3); set(a, bb, bit(vb, i)); set(bb, a, bit(vb, i)); } }
    // data, in the zigzag order
    var t = 0;
    for (var right = n - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < n; vert++) for (j = 0; j < 2; j++) {
        var x = right - j, up = ((right + 1) & 2) === 0, y = up ? n - 1 - vert : vert;
        if (!fn[y][x] && t < all.length * 8) { m[y][x] = bit(all[t >>> 3], 7 - (t & 7)); t++; }
      }
    }
    function flip(mask) {
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        var inv = [(x + y) % 2, y % 2, x % 3, (x + y) % 3, (Math.floor(x / 3) + Math.floor(y / 2)) % 2, x * y % 2 + x * y % 3, (x * y % 2 + x * y % 3) % 2, ((x + y) % 2 + x * y % 3) % 2][mask] === 0;
        if (!fn[y][x] && inv) m[y][x] = !m[y][x];
      }
    }
    function penalty() {   // the four penalty rules of the standard, so the chosen mask scans easily
      var p = 0, dark = 0, x, y;
      function line(get) {
        for (var a = 0; a < n; a++) {
          var run = 1, s = '';
          for (var b = 0; b < n; b++) { var c = get(a, b); s += c ? '1' : '0'; if (b && c === get(a, b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
          s = '0000' + s + '0000'; for (var q = s.indexOf('1011101'); q >= 0; q = s.indexOf('1011101', q + 1)) { if (s.substr(q - 4, 4) === '0000' || s.substr(q + 7, 4) === '0000') p += 40; }
        }
      }
      line(function (a, b) { return m[a][b]; }); line(function (a, b) { return m[b][a]; });
      for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) dark++;
      return p + (Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10;
    }
    var best = 0, low = Infinity;
    for (var mk = 0; mk < 8; mk++) { flip(mk); format(mk); var pp = penalty(); if (pp < low) { low = pp; best = mk; } flip(mk); }
    flip(best); format(best);
    return m;
  }
  function svg(text, level, label) {
    var m = encode(text, level), n = m.length, q = 4, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
    var esc = String(label || 'QR code').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    return '<svg class="st-qr-code" viewBox="0 0 ' + (n + 2 * q) + ' ' + (n + 2 * q) + '" role="img" aria-label="' + esc + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="' + d + '"/></svg>';
  }
  // <div class="st-qr" data-st-qr="https://..." data-ecl="M" data-label="QR code for your profile link"></div>
  function draw(el) {
    if (el.__st) return; el.__st = 1;
    try { el.insertAdjacentHTML('afterbegin', svg(el.getAttribute('data-st-qr'), el.getAttribute('data-ecl'), el.getAttribute('data-label'))); }
    catch (err) { el.setAttribute('data-error', err.message); }
  }
  function hook(f) { var b = S.init; S.init = function (r) { b(r); f(r || D); }; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { f(D); }); else f(D); }
  hook(function (r) { Array.prototype.forEach.call((r || D).querySelectorAll('[data-st-qr]'), draw); });
  S.qr = { matrix: encode, svg: svg };
})();
