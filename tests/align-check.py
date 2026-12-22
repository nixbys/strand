#!/usr/bin/env python3
"""Alignment audit. For every flex/grid row, children must share a top, centre, bottom or baseline edge.
Flags: near-miss (edges differ by 1-10px on every axis), top-mismatch (top-aligned but heights differ 2-16px,
so the smaller item looks too high) and first-line (an avatar or icon at the top of a taller text block whose
centre misses the centre of the first line of text by 3-12px) and column (a table header aligned differently from
the cells below it). Mark a deliberate case with data-st-align="top|reason". Usage: align-check.py <folder> [--widths 390,768,1280]"""
import sys, glob, os, json, argparse, collections
from playwright.sync_api import sync_playwright
JS = r"""
() => {
  const res = [];
  const ok = e => e.checkVisibility && e.checkVisibility({checkVisibilityCSS:true}) && !e.closest('svg,.st-sr,[inert]');
  const flow = e => { const p = getComputedStyle(e).position; return p !== 'absolute' && p !== 'fixed'; };
  const sig = e => e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0,2).join('.') : '');
  document.querySelectorAll('body *').forEach(el => {
    if (!ok(el) || el.closest('[data-st-align]')) return;
    const cs = getComputedStyle(el);
    if (!/flex|grid/.test(cs.display)) return;
    if (cs.display.includes('flex') && cs.flexDirection.startsWith('column')) return;
    const kids = [...el.children].filter(k => ok(k) && flow(k) && k.getBoundingClientRect().width > 0 && k.getBoundingClientRect().height > 0);
    if (kids.length < 2) return;
    const rs = kids.map(k => ({k, r: k.getBoundingClientRect()})).sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left);
    const lines = []; let cur = [rs[0]], bot = rs[0].r.bottom;
    for (const x of rs.slice(1)) { if (x.r.top < bot - 2) { cur.push(x); bot = Math.max(bot, x.r.bottom); } else { lines.push(cur); cur = [x]; bot = x.r.bottom; } }
    lines.push(cur);
    for (const ln of lines) {
      if (ln.length < 2) continue;
      const sp = f => { const v = ln.map(f); return Math.max(...v) - Math.min(...v); };
      const st = sp(x => x.r.top), sm = sp(x => x.r.top + x.r.height / 2), sb = sp(x => x.r.bottom), sh = sp(x => x.r.height);
      const best = Math.min(st, sm, sb);
      if (cs.alignItems.includes('baseline')) continue;
      let kind = null, fl = null;
      const small = ln.filter(x => x.r.height <= 48 && x.r.width <= 48 && !x.k.textContent.trim().length || x.k.matches('.st-avatar,.st-ico,img,svg,input[type=checkbox],input[type=radio]') && x.r.height <= 48);
      const text = small.length ? ln.find(x => !small.includes(x) && x.r.height >= 1.6 * Math.max(...small.map(s => s.r.height))) : null;
      if (text) { const w = document.createTreeWalker(text.k, NodeFilter.SHOW_TEXT); let n;
        while (n = w.nextNode()) { if (!n.textContent.trim() || !ok(n.parentElement)) continue; const rg = document.createRange(); rg.selectNodeContents(n); const rr = rg.getClientRects()[0]; if (rr) { fl = rr; break; } }
        if (fl && fl.top - text.r.top >= 40) fl = null; }
      const off = fl ? Math.max(...small.map(s => Math.abs((s.r.top + s.r.height / 2) - (fl.top + fl.height / 2)))) : null;
      if (off !== null && off <= 1.5) continue;
      if (best > 1 && best <= 10) kind = 'near-miss';
      else if (st <= 1 && sm > 1.5 && sm <= 10 && sh >= 2) kind = 'top-mismatch';
      const hs = ln.map(x => x.r.height), mx = Math.max(...hs), mn = Math.min(...hs);
      if (kind === 'top-mismatch' && (mx > 96 || mx / mn >= 1.6)) kind = null; // columns, or a chip beside a multi-line block
      if (!kind && off !== null && off > 3 && off <= 12 && !/center/.test(cs.alignItems)) kind = 'first-line';
      if (kind) res.push({kind, parent: sig(el), kids: ln.map(x => sig(x.k)).join(' | '), top: +st.toFixed(1), mid: +sm.toFixed(1), bot: +sb.toFixed(1), dh: +sh.toFixed(1)});
    }
  });
  // a header must line up the same way as the cells below it
  const al = c => { const cs = getComputedStyle(c), v = cs.textAlign, rtl = cs.direction === 'rtl';
    return v === 'left' ? (rtl ? 'end' : 'start') : v === 'right' ? (rtl ? 'start' : 'end') : v === 'center' ? 'center' : v.includes('end') ? 'end' : 'start'; };
  document.querySelectorAll('table').forEach(t => {
    const head = t.tHead && t.tHead.rows[0];
    if (!head || !ok(t) || t.closest('[data-st-align]')) return;
    [...head.cells].forEach((th, i) => {
      if (!ok(th) || th.colSpan > 1) return;
      const bad = [...t.tBodies].flatMap(b => [...b.rows]).map(r => r.cells[i]).filter(c => c && ok(c) && c.textContent.trim() && al(c) !== al(th));
      if (bad.length) res.push({kind: 'column', parent: sig(t), kids: th.textContent.trim().slice(0, 24) + ' ' + al(th) + ' | ' + sig(bad[0]) + ' ' + al(bad[0]), top: 0, mid: 0, bot: 0, dh: 0});
    });
  });
  return res;
}
"""
ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--widths', default='390,768,1280'); ap.add_argument('--json'); a = ap.parse_args()
agg = collections.OrderedDict()
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in sorted(glob.glob(os.path.join(a.folder, '*.html'))):
        for w in map(int, a.widths.split(',')):
            pg = b.new_page(viewport={'width': w, 'height': 900})
            pg.goto('file://' + os.path.abspath(f)); pg.wait_for_timeout(750)
            for r in pg.evaluate(JS):
                key = (r['kind'], r['parent'], r['kids'])
                e = agg.setdefault(key, {**r, 'pages': set(), 'max': 0})
                e['pages'].add(os.path.basename(f)); e['max'] = max(e['max'], min(r['top'], r['mid'], r['bot']))
            pg.close()
    b.close()
rows = sorted(agg.values(), key=lambda e: (-len(e['pages']), e['kind']))
for e in rows:
    print(f"{e['kind']:13} {e['parent']} > [{e['kids'][:90]}] top={e['top']} mid={e['mid']} bot={e['bot']} dh={e['dh']} pages={len(e['pages'])} e.g. {sorted(e['pages'])[0]}")
print(f"alignment findings: {len(rows)}")
if a.json: json.dump([{**e, 'pages': sorted(e['pages'])} for e in rows], open(a.json, 'w'), indent=1)
sys.exit(1 if rows else 0)
