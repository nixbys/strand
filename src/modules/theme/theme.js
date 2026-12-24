/* Strand theme module: accent colour from hex/RGB/HSL, image, screen or palette.
   Generates contrast-safe light and dark tokens, persists them, exports and imports. */
(function () {
  'use strict';
  var W = window, D = document, S = W.Strand = W.Strand || {};
  var KEY = 'st-theme', STYLE_ID = 'st-theme-style', sheet = null;
  var WHITE = '#ffffff', BLACK = '#0a0a0b', CANVAS = { light: '#ffffff', dark: '#09090b' };
  var DEFAULTS = { accent: '#d92d1a', radius: 8, accent2: null, tint: { color: null, amount: 50 }, density: 'default', heading: 'sans', pill: true };
  /* Control heights (default, small, large) per density, and the face and weight per heading style. */
  var DENSITY = { compact: [32, 24, 40], default: [36, 28, 44], comfortable: [40, 32, 48] };
  var HEADING = { sans: ['var(--font-sans)', 600], serif: ['var(--font-serif)', 400], system: ['ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', 650], mono: ['var(--font-mono)', 600] };
  /* Curated starting points. Each runs through the same contrast-safe derivation as a custom theme. */
  var THEMES = [
    { id: 'ember', name: 'Ember', accent: '#d92d1a', accent2: '#e8590c', tint: null, radius: 8 },
    { id: 'ocean', name: 'Ocean', accent: '#0e7490', accent2: '#2563eb', tint: '#0ea5e9', amount: 35, radius: 10 },
    { id: 'forest', name: 'Forest', accent: '#15803d', accent2: '#a16207', tint: '#16a34a', amount: 30, radius: 6 },
    { id: 'violet', name: 'Violet', accent: '#6d28d9', accent2: '#db2777', tint: '#7c3aed', amount: 35, radius: 14 },
    { id: 'slate', name: 'Slate', accent: '#334155', accent2: '#0891b2', tint: '#64748b', amount: 40, radius: 4 },
    { id: 'sand', name: 'Sand', accent: '#b45309', accent2: '#65a30d', tint: '#d97706', amount: 45, radius: 12 },
    { id: 'rose', name: 'Rose', accent: '#be185d', accent2: '#7c3aed', tint: '#f43f5e', amount: 30, radius: 16 },
    { id: 'mono', name: 'Mono', accent: '#3f3f46', accent2: '#71717a', tint: null, radius: 2 }
  ];
  /* Personalities change more than colour: corners, density and the heading face, so the same markup reads as a different brand. */
  var PERSONAS = [
    { id: 'ledger', name: 'Ledger', note: 'Dense and square, for finance and admin', accent: '#0f766e', accent2: '#1e40af', tint: '#64748b', amount: 25, radius: 3, density: 'compact', heading: 'system', pill: false },
    { id: 'gazette', name: 'Gazette', note: 'Serif headings and paper tones, for editorial', accent: '#9f1239', accent2: '#374151', tint: '#d6a756', amount: 30, radius: 0, density: 'comfortable', heading: 'serif', pill: false },
    { id: 'civic', name: 'Civic', note: 'Plain, square and roomy, for public services', accent: '#1d4ed8', accent2: '#0f766e', tint: null, radius: 0, density: 'comfortable', heading: 'system', pill: false },
    { id: 'studio', name: 'Studio', note: 'Soft and rounded, for creative products', accent: '#7c3aed', accent2: '#db2777', tint: '#a78bfa', amount: 30, radius: 16, density: 'default', heading: 'sans', pill: true }
  ];
  /* Original neutrals, and how far each moves toward the tint colour at 100%. Text is re-checked for contrast after mixing. */
  var NEUTRALS = {
    light: { '--canvas': ['#ffffff', .10], '--surface': ['#ffffff', .05], '--surface-sunken': ['#f4f4f5', .16], '--surface-raised': ['#ffffff', .05], '--ink': ['#18181b', .14], '--ink-muted': ['#52525b', .18], '--ink-subtle': ['#6b6b75', .18], '--line': ['#e4e4e7', .22], '--line-strong': ['#d4d4d8', .26], '--line-control': ['#878791', .25] },
    dark: { '--canvas': ['#09090b', .10], '--surface': ['#141417', .14], '--surface-sunken': ['#0c0c0e', .08], '--surface-raised': ['#1c1c21', .17], '--ink': ['#f4f4f5', .08], '--ink-muted': ['#a1a1aa', .12], '--ink-subtle': ['#8d8d97', .12], '--line': ['#27272a', .20], '--line-strong': ['#3f3f46', .22], '--line-control': ['#71717a', .20] }
  };
  var PRESETS = ['#d92d1a', '#e8590c', '#d97706', '#65a30d', '#0b7a52', '#0891b2', '#2563eb', '#4f46e5', '#7c3aed', '#c026d3', '#db2777', '#475569'];

  /* ---------- colour maths ---------- */
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  var hx = function (n) { return ('0' + Math.round(clamp(n, 0, 255)).toString(16)).slice(-2); };
  function toHex(c) { return '#' + hx(c[0]) + hx(c[1]) + hx(c[2]); }
  function fromHex(h) { h = h.replace('#', ''); if (h.length < 6) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function rgb2hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s * 100, l * 100];
  }
  function hsl2rgb(c) {
    var h = ((c[0] % 360) + 360) % 360, s = clamp(c[1], 0, 100) / 100, l = clamp(c[2], 0, 100) / 100, a = s * Math.min(l, 1 - l);
    var f = function (n) { var k = (n + h / 30) % 12; return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; };
    return [f(0), f(8), f(4)];
  }
  function rgb2hsv(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = rgb2hsl(c)[0]; return [h, mx ? d / mx * 100 : 0, mx * 100]; }
  function rgb2cmyk(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, k = 1 - Math.max(r, g, b); if (k === 1) return [0, 0, 0, 100]; return [(1 - r - k) / (1 - k) * 100, (1 - g - k) / (1 - k) * 100, (1 - b - k) / (1 - k) * 100, k * 100]; }
  function lum(c) { var a = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
  function contrast(a, b) { var x = lum(fromHex(a)), y = lum(fromHex(b)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function mix(a, b, t) { var x = fromHex(a), y = fromHex(b); return toHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function shift(hex, dl) { var h = rgb2hsl(fromHex(hex)); return toHex(hsl2rgb([h[0], h[1], h[2] + dl])); }
  /* move lightness away from bg until contrast reaches min; returns the colour */
  function ensure(hex, bg, min, dir) {
    var h = rgb2hsl(fromHex(hex)), out = hex, i = 0;
    while (contrast(out, bg) < min && i++ < 100) { h[2] += dir; if (h[2] < 0 || h[2] > 100) break; out = toHex(hsl2rgb(h)); }
    return out;
  }
  var probe;
  /* parse any CSS colour (hex, rgb(), hsl(), names) into #rrggbb, or null */
  function parse(str) {
    if (typeof str !== 'string') return null;
    str = str.trim();
    if (/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(str)) return '#' + str.replace('#', '').toLowerCase().replace(/^([0-9a-f])([0-9a-f])([0-9a-f])$/, '$1$1$2$2$3$3');
    if (/^#[0-9a-f]{8}$/i.test(str)) return str.slice(0, 7).toLowerCase();
    var m = str.match(/^(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})$/);
    if (m) return toHex([m[1], m[2], m[3]].map(Number));
    if (!/^[a-z]+$|^(rgb|hsl)a?\(/i.test(str)) return null;
    try {
      probe = probe || D.createElement('canvas').getContext('2d');
      probe.fillStyle = '#010203'; probe.fillStyle = str;
      var v = probe.fillStyle; if (v === '#010203' && !/^#010203$/i.test(str)) return null;
      return /^#/.test(v) ? v : (m = v.match(/(\d+),\s*(\d+),\s*(\d+)/)) ? toHex([m[1], m[2], m[3]].map(Number)) : null;
    } catch (e) { return null; }
  }
  function formats(hex) {
    var c = fromHex(hex), l = rgb2hsl(c), v = rgb2hsv(c), k = rgb2cmyk(c), r = Math.round;
    return { HEX: hex.toUpperCase(), RGB: 'rgb(' + c.join(', ') + ')', HSL: 'hsl(' + r(l[0]) + ', ' + r(l[1]) + '%, ' + r(l[2]) + '%)', HSV: 'hsv(' + r(v[0]) + ', ' + r(v[1]) + '%, ' + r(v[2]) + '%)', CMYK: 'cmyk(' + k.map(r).join('%, ') + '%)' };
  }
  var STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
  function scale(hex) {
    var t = [.9, .8, .64, .46, .24], s = [.16, .32, .5, .68, .84], out = {};
    STEPS.forEach(function (k, i) { out[k] = i < 5 ? mix(hex, WHITE, t[i]) : i === 5 ? hex : mix(hex, '#000000', s[i - 6]); });
    return out;
  }
  function harmonies(hex) {
    var h = rgb2hsl(fromHex(hex)), at = function (d) { return toHex(hsl2rgb([h[0] + d, h[1], h[2]])); };
    return { Complementary: [hex, at(180)], Analogous: [at(-30), hex, at(30)], 'Split complementary': [hex, at(150), at(210)], Triadic: [hex, at(120), at(240)], Tetradic: [hex, at(90), at(180), at(270)], Monochrome: [shift(hex, -24), hex, shift(hex, 24)] };
  }

  /* ---------- tokens from a seed ---------- */
  function onAccent(bg) { return contrast(bg, WHITE) >= contrast(bg, BLACK) ? WHITE : BLACK; }
  function neutrals(m, tint, amount) {
    var base = NEUTRALS[m], o = {}, k = clamp(amount, 0, 100) / 100, dark = m === 'dark';
    Object.keys(base).forEach(function (n) { o[n] = tint && k ? mix(base[n][0], tint, base[n][1] * k * 2) : base[n][0]; });
    if (tint && k) {                                                            /* text must stay readable on every tinted surface */
      var worst = dark ? ['--surface-raised', '--surface'] : ['--surface-sunken', '--canvas'];
      var bg = worst.map(function (w) { return o[w]; }).sort(function (x, y) { return lum(fromHex(x)) - lum(fromHex(y)); })[dark ? 1 : 0];
      o['--ink'] = ensure(o['--ink'], bg, 12, dark ? 1 : -1); o['--ink-muted'] = ensure(o['--ink-muted'], bg, 5, dark ? 1 : -1); o['--ink-subtle'] = ensure(o['--ink-subtle'], bg, 4.6, dark ? 1 : -1);
    }
    return o;
  }
  function family(seed, m, cv, p) {                                              /* accent, hover, soft, ink, on-accent for one seed in one mode */
    var dark = m === 'dark', a = seed, hsl = rgb2hsl(fromHex(seed)), notes = [];
    if (dark && hsl[2] < 58) a = toHex(hsl2rgb([hsl[0], hsl[1], 62]));
    var on = onAccent(a);
    if (contrast(a, on) < 4.5) { a = ensure(a, on, 4.5, on === WHITE ? -1 : 1); on = onAccent(a); notes.push(m + ': ' + p + ' adjusted so button text reaches 4.5:1'); }
    var ink = ensure(a, cv, 4.5, dark ? 1 : -1), h = rgb2hsl(fromHex(a)), t = {};
    t['--' + p] = a; t['--' + p + '-hover'] = shift(a, dark ? 7 : -8); t['--on-' + p] = on; t['--' + p + '-ink'] = ink;
    t['--' + p + '-soft'] = toHex(hsl2rgb([h[0], Math.min(h[1], dark ? 45 : 75), dark ? 11 : 95]));
    return { t: t, notes: notes, a: a };
  }
  function derive(o) {
    o = typeof o === 'string' ? { accent: o } : o;
    o = sanitize(o);
    var out = { notes: [] }, tint = o.tint.color, amount = o.tint.amount;
    var a2 = o.accent2 || toHex(hsl2rgb((function (h) { return [(h[0] + 32) % 360, h[1], h[2]]; })(rgb2hsl(fromHex(o.accent)))));
    ['light', 'dark'].forEach(function (m) {
      var dark = m === 'dark', n = neutrals(m, tint, amount), cv = n['--canvas'];
      var f = family(o.accent, m, cv, 'accent'), g = family(a2, m, cv, 'accent-2');
      var t = {}; Object.keys(f.t).forEach(function (k) { t[k] = f.t[k]; }); Object.keys(g.t).forEach(function (k) { t[k] = g.t[k]; });
      t['--glow-accent'] = '0 0 0 4px ' + f.a + (dark ? '33' : '26');
      t['--grad-accent'] = 'linear-gradient(135deg, ' + f.a + ', ' + g.a + ')';
      if (tint && amount) Object.keys(n).forEach(function (k) { t[k] = n[k]; });
      t.__canvas = cv; out.notes = out.notes.concat(f.notes, g.notes); out[m] = t;
    });
    return out;
  }
  /* corners, density and heading face for a state, as custom properties */
  function shape(st) {
    var r = st.radius, dn = DENSITY[st.density], hd = HEADING[st.heading];
    var o = { '--radius-xs': Math.round(r * .5) + 'px', '--radius-sm': Math.round(r * .75) + 'px', '--radius-md': r + 'px', '--radius-lg': Math.round(r * 1.5) + 'px', '--radius-xl': Math.round(r * 2) + 'px', '--radius-2xl': Math.round(r * 3) + 'px',
      '--control-h': dn[0] + 'px', '--control-h-sm': dn[1] + 'px', '--control-h-lg': dn[2] + 'px', '--font-heading': hd[0], '--heading-weight': String(hd[1]) };
    if (!st.pill) o['--radius-pill'] = Math.round(r * 1.5) + 'px';
    return o;
  }
  /* Theme one element and what is inside it, leaving the rest of the page alone. t is a preset or personality id, or a theme object. */
  function find(id) { return THEMES.concat(PERSONAS).filter(function (x) { return x.id === id; })[0]; }
  function scope(el, t) {
    var f = typeof t === 'string' ? find(t) : null, st = sanitize(f ? themeState(f) : t);
    function paint() {
      var dark = D.documentElement.getAttribute('data-theme') === 'dark' || (!D.documentElement.getAttribute('data-theme') && W.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
      var o = derive(st)[dark ? 'dark' : 'light'], s = shape(st);
      Object.keys(o).forEach(function (k) { if (k.indexOf('__') !== 0) el.style.setProperty(k, o[k]); });
      Object.keys(s).forEach(function (k) { el.style.setProperty(k, s[k]); });
    }
    paint();
    if (!el.__stScope && W.MutationObserver) { el.__stScope = 1; new MutationObserver(paint).observe(D.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }
    return st;
  }
  function css(state) {
    var d = derive(state), r = state.radius, line = function (o) { return Object.keys(o).filter(function (k) { return k.indexOf('__') !== 0; }).map(function (k) { return k + ':' + o[k] + ';'; }).join(''); };
    var rad = line(shape(state));
    return ':root,[data-theme="light"]{' + line(d.light) + rad + '}[data-theme="dark"]{' + line(d.dark) + '}';
  }

  /* ---------- state, apply, persist ---------- */
  var state = clone(DEFAULTS);
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sanitize(o) {
    o = o || state;
    var a = parse(String(o.accent || '')), a2 = o.accent2 ? parse(String(o.accent2)) : null, r = Number(o.radius), t = o.tint || {}, tc = t.color ? parse(String(t.color)) : null, am = Number(t.amount);
    return { accent: a || DEFAULTS.accent, radius: isFinite(r) ? clamp(Math.round(r), 0, 24) : state.radius, accent2: a2 || null, tint: { color: tc || null, amount: isFinite(am) ? clamp(Math.round(am), 0, 100) : 50 },
      density: DENSITY.hasOwnProperty(o.density) ? o.density : 'default', heading: HEADING.hasOwnProperty(o.heading) ? o.heading : 'sans', pill: o.pill !== false };
  }
  function apply(next, persist) {
    state = sanitize(next || state);
    var text = css(state);
    if ('adoptedStyleSheets' in D && W.CSSStyleSheet && 'replaceSync' in W.CSSStyleSheet.prototype) {
      // a constructed stylesheet works under a strict Content Security Policy; an injected <style> does not
      if (!sheet) { sheet = new W.CSSStyleSheet(); D.adoptedStyleSheets = D.adoptedStyleSheets.concat([sheet]); }
      sheet.replaceSync(text);
    } else {
      var el = D.getElementById(STYLE_ID);
      if (!el) { el = D.createElement('style'); el.id = STYLE_ID; D.head.appendChild(el); }
      el.textContent = text;
    }
    D.dispatchEvent(new CustomEvent('st:accent', { detail: get() }));
    // like the colour scheme: with the consent module, remembered only once the visitor allows preferences
    if (persist !== false && (!S.consent || S.consent.allowed('preferences'))) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { }
    return get();
  }
  function get() { var o = clone(state); o.tokens = derive(state); return o; }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { } var el = D.getElementById(STYLE_ID); if (el) el.remove(); if (sheet) sheet.replaceSync(''); state = clone(DEFAULTS); D.dispatchEvent(new CustomEvent('st:accent', { detail: get() })); }
  function exportTheme(kind) {
    if (kind === 'json') return JSON.stringify({ strand: 3, accent: state.accent, accent2: state.accent2, tint: state.tint, radius: state.radius, density: state.density, heading: state.heading, pill: state.pill }, null, 2);
    return '/* Strand theme: accent ' + state.accent + (state.accent2 ? ', secondary ' + state.accent2 : '') + (state.tint.color ? ', tint ' + state.tint.color + ' ' + state.tint.amount + '%' : '') + ' */\n' + css(state).replace(/\}/g, '}\n').replace(/\{/g, ' {\n  ').replace(/;(?!\n)/g, ';\n  ').replace(/\n  \}/g, '\n}');
  }
  function importTheme(text) {
    var o; try { o = JSON.parse(text); } catch (e) { var m = /--accent:\s*(#[0-9a-f]{3,6})/i.exec(text); o = m && { accent: m[1] }; }
    if (!o || !parse(String(o.accent || ''))) return null;
    return apply(o);
  }
  function themeState(t) { return { accent: t.accent, accent2: t.accent2, radius: t.radius, tint: { color: t.tint, amount: t.amount || 0 }, density: t.density || 'default', heading: t.heading || 'sans', pill: t.pill !== false }; }
  function surprise() {
    var hue = Math.floor(Math.random() * 360), off = [30, 150, 180, 210][Math.floor(Math.random() * 4)], rr = [4, 8, 12, 16][Math.floor(Math.random() * 4)];
    var A = toHex(hsl2rgb([hue, 62 + Math.random() * 18, 40 + Math.random() * 8])), B = toHex(hsl2rgb([(hue + off) % 360, 58 + Math.random() * 20, 42 + Math.random() * 8]));
    var withTint = Math.random() > .4;
    return apply({ accent: A, accent2: B, radius: rr, tint: { color: withTint ? toHex(hsl2rgb([hue, 70, 50])) : null, amount: 20 + Math.floor(Math.random() * 30) } });
  }

  /* ---------- image tools ---------- */
  /* median cut over a downsampled copy; returns up to n hex colours, most common first */
  function extract(img, n) {
    var c = D.createElement('canvas'), w = c.width = 64, h = c.height = Math.max(1, Math.round(64 * (img.naturalHeight || img.height) / (img.naturalWidth || img.width)));
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
    var px = x.getImageData(0, 0, w, h).data, list = [];
    for (var i = 0; i < px.length; i += 4) if (px[i + 3] > 200) list.push([px[i], px[i + 1], px[i + 2]]);
    if (!list.length) return [];
    var boxes = [list];
    while (boxes.length < n) {
      boxes.sort(function (a, b) { return b.length - a.length; });
      var big = boxes.shift(); if (big.length < 2) { boxes.push(big); break; }
      var rng = [0, 1, 2].map(function (k) { var v = big.map(function (p) { return p[k]; }); return Math.max.apply(0, v) - Math.min.apply(0, v); }), ch = rng.indexOf(Math.max.apply(0, rng));
      big.sort(function (a, b) { return a[ch] - b[ch]; }); var mid = big.length >> 1; boxes.push(big.slice(0, mid), big.slice(mid));
    }
    return boxes.sort(function (a, b) { return b.length - a.length; }).filter(function (b) { return b.length; }).map(function (b) { return toHex([0, 1, 2].map(function (k) { return b.reduce(function (s, p) { return s + p[k]; }, 0) / b.length; })); });
  }
  function loadImage(src, cors) {
    return new Promise(function (ok, no) { var i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('Image could not be loaded')); }; i.src = src; });
  }
  function fromFile(file) {
    if (!file || !/^image\//.test(file.type)) return Promise.reject(new Error('That file is not an image'));
    var url = URL.createObjectURL(file);
    return loadImage(url).then(function (img) { img.__url = url; return img; });
  }

  /* ---------- UI ---------- */
  var uid = 0;
  function h(tag, attrs, kids) {
    var e = D.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? D.createTextNode(c) : c); });
    return e;
  }
  function copy(text) { try { navigator.clipboard.writeText(text); } catch (e) { var t = h('textarea', { 'aria-hidden': 'true' }); t.value = text; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); } catch (x) { } t.remove(); } if (S.toast) S.toast({ title: 'Copied', description: text }); }
  function swatch(hex, label, onpick) {
    var b = h('button', { type: 'button', class: 'st-tp-sw', style: 'background:' + hex, 'aria-label': (label ? label + ' ' : '') + hex, title: hex });
    b.addEventListener('click', function () { onpick(hex); }); return b;
  }
  function badge(r) { var t = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'Fail'; return h('span', { class: 'st-tp-badge st-tp-' + (r >= 4.5 ? 'ok' : r >= 3 ? 'mid' : 'bad'), text: t }); }

  function mount(root, opts) {
    root = typeof root === 'string' ? D.querySelector(root) : root; if (!root) return;
    opts = opts || {};
    var id = 'tp' + (++uid), live = h('p', { class: 'st-tp-live st-sr', role: 'status' });
    var hexIn = h('input', { class: 'st-input', id: id + '-hex', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': id + '-err', placeholder: '#d92d1a, rgb(217 45 26) or tomato' });
    var err = h('p', { class: 'st-tp-err', id: id + '-err', role: 'alert' });
    var native = h('input', { type: 'color', class: 'st-tp-native', 'aria-label': 'Open colour wheel' });
    var radius = h('input', { type: 'range', min: 0, max: 24, id: id + '-r', 'aria-label': 'Corner radius' });
    var radiusOut = h('output', { for: id + '-r' });
    var personaEl = h('div', { class: 'st-tp-themes st-tp-personas' });
    function choice(key, label, opts) { var s = h('select', { class: 'st-select', id: id + '-' + key }); Object.keys(opts).forEach(function (k) { s.appendChild(h('option', { value: k, text: opts[k] })); });
      s.addEventListener('change', function () { var n = clone(state); n[key] = s.value; apply(n); render(); say(label + ': ' + opts[s.value]); }); return s; }
    var densityIn = choice('density', 'Density', { compact: 'Compact', default: 'Default', comfortable: 'Comfortable' });
    var headingIn = choice('heading', 'Headings', { sans: 'Sans serif', serif: 'Serif', system: 'System', mono: 'Monospace' });
    var pillIn = h('input', { type: 'checkbox', role: 'switch', id: id + '-pill' });
    pillIn.addEventListener('change', function () { var n = clone(state); n.pill = pillIn.checked; apply(n); render(); });
    var fmt = h('dl', { class: 'st-tp-fmt' }), scaleEl = h('div', { class: 'st-tp-scale' }), harmEl = h('div', { class: 'st-tp-harm' }), conEl = h('table', { class: 'st-tp-con' }), palEl = h('div', { class: 'st-tp-pal' });
    var canvas = h('canvas', { class: 'st-tp-canvas', tabindex: 0, role: 'application', 'aria-label': 'Image. Use arrow keys to move the crosshair, Enter to pick a colour.' });
    var mag = h('canvas', { class: 'st-tp-mag', width: 90, height: 90, 'aria-hidden': 'true' });
    var imgWrap = h('div', { class: 'st-tp-img', hidden: '' }, [canvas, mag]);
    var drop = h('div', { class: 'st-tp-drop' }, [h('p', { text: 'Drop an image, paste one (Ctrl+V), or choose a file.' })]);
    var file = h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Choose an image' });
    var url = h('input', { class: 'st-input', type: 'url', placeholder: 'https://… image URL', 'aria-label': 'Image URL' });
    var io = h('textarea', { class: 'st-textarea', rows: 6, 'aria-label': 'Theme code', spellcheck: 'false' });

    var themesEl = h('div', { class: 'st-tp-themes', role: 'group', 'aria-label': 'Preset themes' });
    var acc2In = h('input', { class: 'st-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Secondary accent colour', placeholder: 'Optional, e.g. #2563eb' });
    var acc2Native = h('input', { type: 'color', class: 'st-tp-native', 'aria-label': 'Open secondary colour wheel' });
    var tintIn = h('input', { class: 'st-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Surface tint colour', placeholder: 'Optional, e.g. #0ea5e9' });
    var tintNative = h('input', { type: 'color', class: 'st-tp-native', 'aria-label': 'Open tint colour wheel' });
    var tintAmt = h('input', { type: 'range', min: 0, max: 100, id: id + '-ta', 'aria-label': 'Tint strength' }), tintOut = h('output', { for: id + '-ta' });
    function renderThemes() {
      themesEl.textContent = ''; personaEl.textContent = '';
      THEMES.concat(PERSONAS).forEach(function (t) {
        var cur = state.accent === t.accent && (state.accent2 || '') === (t.accent2 || '') && (state.tint.color || '') === (t.tint || '') && state.radius === t.radius && state.density === (t.density || 'default') && state.heading === (t.heading || 'sans');
        var b = h('button', { type: 'button', class: 'st-tp-theme', 'aria-pressed': cur ? 'true' : 'false', 'aria-label': 'Apply the ' + t.name + ' theme' }, [
          h('span', { class: 'st-tp-theme-sw', 'aria-hidden': 'true', style: 'background:' + (t.tint ? mix('#ffffff', t.tint, .09) : '#ffffff') }, [h('i', { style: 'background:' + t.accent }), h('i', { style: 'background:' + t.accent2 })]),
          h('span', { class: 'st-tp-theme-n', text: t.name })]);
        if (t.note) b.appendChild(h('span', { class: 'st-tp-theme-note', text: t.note }));
        b.addEventListener('click', function () { apply(themeState(t)); render(); say(t.name + ' theme applied'); });
        (t.note ? personaEl : themesEl).appendChild(b);
      });
    }
    function setSec(key, val) { var n = clone(state); if (key === 'accent2') n.accent2 = val; else if (key === 'tint') n.tint.color = val; else n.tint.amount = val; apply(n); render(); }
    function say(t) { live.textContent = t; }
    // draw a known pattern and read it back: privacy protections add noise or return blank pixels
    function canvasTrusted() {
      try {
        var c = document.createElement('canvas'); c.width = c.height = 4; var t = c.getContext('2d', { willReadFrequently: true });
        t.fillStyle = 'rgb(23,111,201)'; t.fillRect(0, 0, 4, 4); var d = t.getImageData(0, 0, 4, 4).data;
        for (var i = 0; i < d.length; i += 4) if (d[i] !== 23 || d[i + 1] !== 111 || d[i + 2] !== 201) return false;
        return true;
      } catch (e) { return false; }
    }
    function set(hex, persist) { var n = clone(state); n.accent = hex; apply(n, persist); render(); say('Accent set to ' + hex); }
    function render() {
      var a = state.accent, f = formats(a), d = derive(state); renderThemes(); acc2In.value = state.accent2 || ''; acc2Native.value = state.accent2 || a; tintIn.value = state.tint.color || ''; tintNative.value = state.tint.color || '#808080'; tintAmt.value = state.tint.amount; tintOut.textContent = state.tint.color ? state.tint.amount + '%' : 'off';
      if (D.activeElement !== hexIn) hexIn.value = a;
      native.value = a; radius.value = state.radius; radiusOut.textContent = state.radius + 'px'; err.textContent = '';
      densityIn.value = state.density; headingIn.value = state.heading; pillIn.checked = state.pill;
      fmt.textContent = ''; Object.keys(f).forEach(function (k) { var b = h('button', { type: 'button', class: 'st-tp-copy', 'aria-label': 'Copy ' + k + ' ' + f[k] , text: f[k] }); b.addEventListener('click', function () { copy(f[k]); }); fmt.appendChild(h('div', {}, [h('dt', { text: k }), h('dd', {}, [b])])); });
      scaleEl.textContent = ''; var sc = scale(a); STEPS.forEach(function (k) { var s = swatch(sc[k], k, set); s.appendChild(h('span', { text: String(k), style: 'color:' + onAccent(sc[k]) })); scaleEl.appendChild(s); });
      harmEl.textContent = ''; var hm = harmonies(a); Object.keys(hm).forEach(function (k) { var row = h('div', { class: 'st-tp-row' }, [h('span', { class: 'st-tp-lab', text: k })]); hm[k].forEach(function (c) { row.appendChild(swatch(c, k, set)); }); harmEl.appendChild(row); });
      conEl.textContent = ''; conEl.appendChild(h('caption', { class: 'st-sr', text: 'Contrast of generated colours' }));
      conEl.appendChild(h('thead', {}, [h('tr', {}, ['Pair', 'Mode', 'Ratio', 'WCAG'].map(function (t) { return h('th', t === 'Ratio' ? { scope: 'col', class: 'num', text: t } : { scope: 'col', text: t }); }))]));
      var tb = h('tbody'); [['light', 'Button text on accent', d.light['--on-accent'], d.light['--accent']], ['light', 'Link text on page', d.light['--accent-ink'], d.light.__canvas], ['light', 'Button text on secondary', d.light['--on-accent-2'], d.light['--accent-2']], ['light', 'Body text on page', d.light['--ink'] || NEUTRALS.light['--ink'][0], d.light.__canvas], ['dark', 'Button text on accent', d.dark['--on-accent'], d.dark['--accent']], ['dark', 'Link text on page', d.dark['--accent-ink'], d.dark.__canvas], ['dark', 'Button text on secondary', d.dark['--on-accent-2'], d.dark['--accent-2']], ['dark', 'Body text on page', d.dark['--ink'] || NEUTRALS.dark['--ink'][0], d.dark.__canvas]].forEach(function (p) {
        var r = contrast(p[2], p[3]); tb.appendChild(h('tr', {}, [h('th', { scope: 'row', text: p[1] }), h('td', { text: p[0] }), h('td', { class: 'num', text: r.toFixed(2) + ':1' }), h('td', {}, [badge(r)])]));
      }); conEl.appendChild(tb);
      if (d.notes.length) conEl.appendChild(h('tfoot', {}, [h('tr', {}, [h('td', { colspan: 4, text: d.notes.join('. ') + '.' })])]));
      io.value = exportTheme('css');
    }
    hexIn.addEventListener('input', function () { var c = parse(hexIn.value); if (c) set(c); else err.textContent = hexIn.value ? 'Not a colour. Try #d92d1a, rgb(217 45 26) or a name like tomato.' : ''; });
    native.addEventListener('input', function () { set(native.value); });
    acc2In.addEventListener('input', function () { var c = acc2In.value ? parse(acc2In.value) : null; if (!acc2In.value) setSec('accent2', null); else if (c) setSec('accent2', c); });
    acc2Native.addEventListener('input', function () { setSec('accent2', acc2Native.value); });
    tintIn.addEventListener('input', function () { var c = tintIn.value ? parse(tintIn.value) : null; if (!tintIn.value) setSec('tint', null); else if (c) setSec('tint', c); });
    tintNative.addEventListener('input', function () { setSec('tint', tintNative.value); });
    tintAmt.addEventListener('input', function () { var n = clone(state); if (!n.tint.color) n.tint.color = tintNative.value; n.tint.amount = Number(tintAmt.value); apply(n); render(); });
    radius.addEventListener('input', function () { var n = clone(state); n.radius = radius.value; apply(n); render(); });

    /* palette from image + magnifier */
    var img, picked = [];
    function showPalette(cols) { palEl.textContent = ''; cols.concat(picked).slice(0, 12 + picked.length).forEach(function (c) { palEl.appendChild(swatch(c, 'Palette colour', set)); }); }
    function draw(i) {
      img = i; var maxW = Math.min(root.clientWidth || 480, 640), sc = Math.min(1, maxW / i.naturalWidth);
      canvas.width = Math.round(i.naturalWidth * sc); canvas.height = Math.round(i.naturalHeight * sc);
      var x = canvas.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, canvas.width, canvas.height);
      if (!canvasTrusted()) { var m = 'Your browser protects image data, so colours cannot be read from images. Pick a colour or type a hex code instead.'; say(m); err.textContent = m; imgWrap.hidden = true; return; }
      try { x.getImageData(0, 0, 1, 1); } catch (e) { say('This image host blocks pixel access. Upload the file instead.'); err.textContent = 'This image host blocks pixel access. Download it and upload the file instead.'; imgWrap.hidden = true; return; }
      imgWrap.hidden = false; showPalette(extract(i, 10)); cx = canvas.width >> 1; cy = canvas.height >> 1; say('Image loaded. ' + palEl.children.length + ' colours extracted.');
    }
    var cx = 0, cy = 0;
    function at(x, y) { var p = canvas.getContext('2d', { willReadFrequently: true }).getImageData(clamp(x, 0, canvas.width - 1), clamp(y, 0, canvas.height - 1), 1, 1).data; return toHex([p[0], p[1], p[2]]); }
    function magnify(x, y) {
      var m = mag.getContext('2d'); m.imageSmoothingEnabled = false; m.clearRect(0, 0, 90, 90); m.drawImage(canvas, x - 4, y - 4, 9, 9, 0, 0, 90, 90);
      m.strokeStyle = '#fff'; m.lineWidth = 2; m.strokeRect(40, 40, 10, 10); m.strokeStyle = '#000'; m.lineWidth = 1; m.strokeRect(39, 39, 12, 12);
      var r = canvas.getBoundingClientRect(), px = x * r.width / canvas.width; mag.style.left = clamp(px + 14, 0, r.width - 90) + 'px'; mag.style.top = clamp(y * r.height / canvas.height - 100, 0, r.height - 90) + 'px'; mag.classList.add('on');
    }
    function pick(x, y) { var c = at(x, y); picked.unshift(c); picked = picked.slice(0, 12); showPalette(extract(img, 10)); set(c); }
    function rel(e) { var r = canvas.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * canvas.width / r.width), Math.round((e.clientY - r.top) * canvas.height / r.height)]; }
    canvas.addEventListener('pointermove', function (e) { var p = rel(e); cx = p[0]; cy = p[1]; magnify(cx, cy); });
    canvas.addEventListener('pointerleave', function () { mag.classList.remove('on'); });
    canvas.addEventListener('click', function (e) { var p = rel(e); pick(p[0], p[1]); });
    canvas.addEventListener('keydown', function (e) {
      var st = e.shiftKey ? 10 : 1, k = e.key;
      if (k === 'Enter' || k === ' ') { e.preventDefault(); pick(cx, cy); return; }
      var d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[k]; if (!d) return;
      e.preventDefault(); cx = clamp(cx + d[0], 0, canvas.width - 1); cy = clamp(cy + d[1], 0, canvas.height - 1); magnify(cx, cy); say(at(cx, cy));
    });
    function useImage(p) { p.then(draw, function (e) { err.textContent = e.message; say(e.message); }); }
    file.addEventListener('change', function () { useImage(fromFile(file.files[0])); });
    url.addEventListener('change', function () { if (url.value) useImage(loadImage(url.value, true)); });
    ['dragenter', 'dragover'].forEach(function (n) { drop.addEventListener(n, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { drop.addEventListener(n, function () { drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); useImage(fromFile(e.dataTransfer.files[0])); });
    root.addEventListener('paste', function (e) { var it = [].slice.call((e.clipboardData || {}).items || []).filter(function (i) { return /^image\//.test(i.type); })[0]; if (it) { e.preventDefault(); useImage(fromFile(it.getAsFile())); } });

    var eye = W.EyeDropper ? h('button', { type: 'button', class: 'st-btn st-btn--sm', text: 'Pick from screen', onclick: function () { new W.EyeDropper().open().then(function (r) { set(r.sRGBHex); }, function () { }); } }) : null;
    var presets = h('div', { class: 'st-tp-row' }); PRESETS.forEach(function (c) { presets.appendChild(swatch(c, 'Preset', set)); });
    var btn = function (t, f, c) { return h('button', { type: 'button', class: 'st-btn st-btn--sm ' + (c || ''), text: t, onclick: f }); };
    function sec(title, body) { return h('section', { class: 'st-tp-sec' }, [h('h3', { text: title })].concat(body)); }

    root.classList.add('st-tp');
    root.textContent = '';
    [
      sec('Personalities', [h('p', { class: 'st-tp-hint', text: 'Colour, corners, density and heading type together. The same page reads as a different brand.' }), personaEl]),
      sec('Preset themes', [themesEl, h('div', { class: 'st-tp-inputs' }, [btn('Surprise me', function () { surprise(); render(); say('Random theme applied'); }), btn('Neutral surfaces', function () { setSec('tint', null); }), btn('Cool', function () { var n = clone(state); n.tint = { color: '#3b82f6', amount: 30 }; apply(n); render(); }), btn('Warm', function () { var n = clone(state); n.tint = { color: '#f59e0b', amount: 30 }; apply(n); render(); })])]),
      sec('Accent colour', [h('div', { class: 'st-tp-inputs' }, [h('label', { for: id + '-hex', class: 'st-sr', text: 'Colour value' }), hexIn, native, eye]), err, presets, fmt]),
      sec('Secondary accent', [h('p', { class: 'st-tp-hint', text: 'Used for gradients and secondary highlights. Leave empty to derive one from the main accent.' }), h('div', { class: 'st-tp-inputs' }, [acc2In, acc2Native])]),
      sec('Surface tint', [h('p', { class: 'st-tp-hint', text: 'Gives backgrounds, borders and cards a faint hint of a colour. Text is re-checked so it stays readable.' }), h('div', { class: 'st-tp-inputs' }, [tintIn, tintNative]), h('label', { for: id + '-ta', text: 'Strength ' }), tintAmt, tintOut]),
      sec('Shades and tints', [scaleEl]),
      sec('Harmonies', [harmEl]),
      sec('Pick from an image', [drop, h('div', { class: 'st-tp-inputs' }, [file, url]), imgWrap, h('p', { class: 'st-tp-hint', text: 'Images stay in your browser. Nothing is uploaded.' }), palEl]),
      sec('Shape', [h('label', { for: id + '-r', text: 'Corner radius ' }), radius, radiusOut,
        h('label', { class: 'st-switch' }, [pillIn, h('span'), document.createTextNode(' Fully round pills and tags')])]),
      sec('Density and type', [h('div', { class: 'st-tp-inputs' }, [h('label', { for: id + '-density', text: 'Density' }), densityIn, h('label', { for: id + '-heading', text: 'Headings' }), headingIn])]),
      sec('Contrast check', [conEl]),
      sec('Save and share', [io, h('div', { class: 'st-tp-inputs' }, [
        btn('Copy CSS', function () { copy(exportTheme('css')); }), btn('Copy JSON', function () { copy(exportTheme('json')); }),
        btn('Apply pasted code', function () { if (importTheme(io.value)) { render(); say('Theme applied'); } else err.textContent = 'Could not read that theme code.'; }),
        btn('Copy share link', function () { copy(location.href.split('#')[0] + '#st-theme=' + encodeURIComponent(exportTheme('json'))); }),
        btn('Reset', function () { reset(); render(); say('Theme reset'); })
      ])]), live
    ].forEach(function (n) { root.appendChild(n); });
    render();
  }

  /* ---------- boot: saved theme, or a #st-theme= share link ---------- */
  function boot() {
    var m = /[#&]st-theme=([^&]+)/.exec(location.hash), saved = null;
    try { if (m) saved = JSON.parse(decodeURIComponent(m[1])); } catch (e) { }
    if (!saved) try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (saved && parse(String(saved.accent || ''))) apply(saved, !!m);
  }
  // Strand.theme() still returns the colour scheme in use; the theme API hangs off the same function
  S.theme = Object.assign(function () { return D.documentElement.getAttribute('data-theme') || 'light'; }, { get: get, set: function (o) { return apply(o); }, personalities: PERSONAS, reset: reset, parse: parse, formats: formats, scale: scale, harmonies: harmonies, contrast: contrast, derive: derive, extract: extract, export: exportTheme, import: importTheme, mount: mount, presets: PRESETS, themes: THEMES, surprise: surprise, applyTheme: function (id) { var t = find(id); return t ? apply(themeState(t)) : null; }, scope: scope });
  boot();
  var hook = function () {
    Array.prototype.forEach.call(D.querySelectorAll('[data-st-theme-panel]'), function (el) { if (!el.__tp) { el.__tp = 1; mount(el); } });
    Array.prototype.forEach.call(D.querySelectorAll('[data-st-theme-scope]'), function (el) { scope(el, el.getAttribute('data-st-theme-scope')); });
  };
  /* data-st-apply-theme="id" applies a preset or personality to the whole site; an empty value resets to the default */
  D.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-st-apply-theme]'); if (!b) return;
    var id = b.getAttribute('data-st-apply-theme');
    if (id) S.theme.applyTheme(id); else reset();
    Array.prototype.forEach.call(D.querySelectorAll('[data-st-apply-theme]'), function (x) { x.setAttribute('aria-pressed', String(x === b && !!id)); });
  });
  // Light, dark or system buttons: data-st-theme-set="light|dark|system"; aria-pressed shows the choice
  function sets(m) { Array.prototype.forEach.call(D.querySelectorAll('[data-st-theme-set]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-st-theme-set') === m)); }); }
  D.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-st-theme-set]'); if (b && S.setTheme) S.setTheme(b.getAttribute('data-st-theme-set')); });
  D.addEventListener('st:theme', function (e) { sets(e.detail && e.detail.mode); });
  function initSets() { if (S.themeMode) sets(S.themeMode()); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { hook(); initSets(); }); else { hook(); initSets(); }
  var b0 = S.init; S.init = function (r) { b0(r); hook(); initSets(); };
})();
