#!/usr/bin/env python3
"""Alignment audit. For every flex/grid row, children must share a top, centre, bottom or baseline edge.
Flags: near-miss (edges differ by 1-10px on every axis), top-mismatch (top-aligned but heights differ 2-16px,
so the smaller item looks too high) and first-line (an avatar or icon at the top of a taller text block whose
centre misses the centre of the first line of text by 3-12px) and column (a table header aligned differently from
the cells below it).
Edges shared by things that are not in one row: list-edge (labels in a list start at different places because their
leading icons, avatars or signs differ in width), pane-head (titles of panes that touch, or of footer columns, are not
level), label-edge (a section label
and the rows below it start at different places), panel-edge (a panel's title and its content start at different places), bar-edge (the top bar and the page
below it have different side edges) and lone-icon (an icon alone in a box is not centred in it).
Mark a deliberate case with data-st-align="top|reason". Usage: align-check.py <folder> [--widths 390,768,1280,1600] [--jobs N]"""
import sys, glob, os, json, argparse, collections
from concurrent.futures import ProcessPoolExecutor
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
  // ---- edges shared across rows and panes
  const skip = e => e.closest('[data-st-align]');
  const shown = e => e.matches('svg') ? e.checkVisibility({checkVisibilityCSS: true}) && !e.closest('.st-sr,[inert]') : ok(e); // ok() leaves out svg
  const add = (kind, parent, kids, d) => res.push({kind, parent: sig(parent), kids, top: +d.toFixed(1), mid: +d.toFixed(1), bot: +d.toFixed(1), dh: 0});
  const media = '.st-ico,.st-avatar,img,svg';
  const textOf = (e, from = -1e9) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
    while (n = w.nextNode()) { const q = n.parentElement; if (!n.textContent.trim() || !ok(q) || q.closest('.st-avatar,.st-badge') || getComputedStyle(q).position === 'absolute') continue;
      const g = document.createRange(); g.selectNodeContents(n); const b = g.getClientRects()[0]; if (b && b.width > 1 && b.left >= from - 1) return {b, q}; } return null; };
  const rtl = getComputedStyle(document.body).direction === 'rtl';
  document.querySelectorAll('body *').forEach(el => {
    if (!ok(el) || skip(el)) return;
    const kids = [...el.children].filter(shown), cs = getComputedStyle(el);
    // rows that open with an icon, avatar or sign: labels on one edge
    const rows = kids.filter(k => k.matches('a,button,li,label,[role=menuitem],[role=option]') && k.getBoundingClientRect().height <= 96 && getComputedStyle(k).justifyContent !== 'center').map(k => {
      const l = k.firstElementChild, r = k.getBoundingClientRect(); if (!l || !shown(l)) return null; const lr = l.getBoundingClientRect();
      if (lr.width > 48 || lr.width < 8 || !(l.matches(media) || l.textContent.trim().length <= 2)) return null;
      const t = rtl ? null : textOf(k, lr.right); return t ? {k, r, x: t.b.left - r.left} : null; }).filter(Boolean);
    const list = rows.filter(x => Math.abs(x.r.left - rows[0].r.left) < 1.5 && Math.abs(x.r.width - rows[0].r.width) < 1.5);
    if (list.length > 1 && list.every((x, i) => !i || x.r.top >= list[i - 1].r.bottom - 2)) {
      const xs = list.map(x => x.x), d = Math.max(...xs) - Math.min(...xs); if (d > 1.5 && d <= 32) add('list-edge', el, sig(list[0].k), d); }
    // panes that touch, and footer columns: titles level
    if (/grid|flex/.test(cs.display) && !cs.flexDirection.startsWith('column') || cs.display.includes('grid')) {
      const ps = kids.map(k => ({k, r: k.getBoundingClientRect(), t: textOf(k)})).filter(x => x.t && x.r.width >= 120 && x.r.height >= (el.closest('footer') ? 60 : 200) && x.t.q.closest('h1,h2,h3,h4,h5,h6,b,strong,header,.st-brand')).sort((a, b) => a.r.left - b.r.left);
      for (let i = 1; i < ps.length; i++) { const a = ps[i - 1], b = ps[i];
        if (Math.abs(a.r.top - b.r.top) > 1.5 || !(el.closest('footer') || Math.abs(b.r.left - a.r.right) <= 1.5)) continue;
        const d = Math.abs((a.t.b.top + a.t.b.bottom) / 2 - (b.t.b.top + b.t.b.bottom) / 2); if (d > 1.5 && d <= 24) add('pane-head', el, sig(a.k) + ' | ' + sig(b.k), d); } }
    // an icon alone in a larger box
    if (kids.length === 1 && kids[0].matches('svg.st-ico') && !el.textContent.trim()) {
      const a = el.getBoundingClientRect(), b = kids[0].getBoundingClientRect();
      if (a.width >= b.width * 1.25 && a.height >= b.height * 1.25 && a.width <= 480) { const d = Math.max(Math.abs(a.left + a.right - b.left - b.right), Math.abs(a.top + a.bottom - b.top - b.bottom)) / 2; if (d > 1.5) add('lone-icon', el, sig(el.parentElement), d); } }
  });
  // a section label starts where the rows below it start
  if (!rtl) document.querySelectorAll('h2,h3,h4,h5,h6,.st-list-label,.st-side-label').forEach(h => {
    const n = h.nextElementSibling; if (!n || !ok(h) || !ok(n) || skip(h)) return;
    const row = n.matches('a,button') ? n : n.querySelector(':scope > a, :scope > button, :scope > li > a'), c = row && [...row.children].find(shown), t = textOf(h);
    if (!c || !t || !/flex/.test(getComputedStyle(row).display) || getComputedStyle(row).justifyContent === 'center') return;
    const d = Math.abs(t.b.left - c.getBoundingClientRect().left); if (d > 3 && d <= 16) add('label-edge', h, sig(row), d);
  });
  if (!rtl) document.querySelectorAll('.st-panel').forEach(el => {
    const h = el.querySelector(':scope > .st-panel-head'), b = el.querySelector(':scope > .st-panel-body'); if (!h || !b || !ok(h) || !ok(b) || skip(el)) return;
    const a = textOf(h), c = textOf(b); if (!a || !c) return;
    const m = [...b.querySelectorAll(media + ',input,select,textarea,button,a,.st-card')].filter(shown).map(e => e.getBoundingClientRect()).filter(q => q.width > 1).map(q => q.left);
    const x = Math.min(c.b.left, ...m), d = Math.abs(a.b.left - x); if (d > 1.5 && d <= 8 && !/center/.test(getComputedStyle(c.q).textAlign)) add('panel-edge', el, 'head | body', d);
  });
  const bar = document.querySelector('.st-topbar,.st-sitehead');
  if (bar && ok(bar) && !skip(bar)) {
    const edge = e => { const q = e.getBoundingClientRect(), c = getComputedStyle(e); return q.left + parseFloat(c.paddingLeft); };
    // a narrow reading column is centred inside the page on purpose
    const pages = [...document.querySelectorAll('main.st-page, main.st-container, main .st-container')].filter(e => ok(e) && !skip(e) && !e.matches('.st-container--narrow') && !e.parentElement.closest('.st-container') && parseFloat(getComputedStyle(e).paddingLeft) > 0).map(edge);
    const a = edge(bar.querySelector(':scope > .st-container') || bar), d = pages.length ? Math.min(...pages.map(x => Math.abs(x - a))) : 0;
    if (d > 1.5) add('bar-edge', bar, 'page content', d);
  }
  return res;
}
"""
def audit(job):
    files, widths = job
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for f in files:
            for w in widths:
                pg = b.new_page(viewport={'width': w, 'height': 900})
                pg.goto('file://' + os.path.abspath(f)); pg.wait_for_timeout(750)
                out += [(os.path.basename(f), r) for r in pg.evaluate(JS)]
                pg.close()
        b.close()
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--widths', default='390,768,1280,1600'); ap.add_argument('--json')
    ap.add_argument('--jobs', type=int, default=min(6, os.cpu_count() or 1)); a = ap.parse_args()
    files = sorted(glob.glob(os.path.join(a.folder, '*.html'))); widths = list(map(int, a.widths.split(',')))
    agg = collections.OrderedDict()
    with ProcessPoolExecutor(a.jobs) as ex:
        found = [x for part in ex.map(audit, [(files[i::a.jobs], widths) for i in range(a.jobs)]) for x in part]
    for page, r in sorted(found, key=lambda x: x[0]):
        e = agg.setdefault((r['kind'], r['parent'], r['kids']), {**r, 'pages': set(), 'max': 0})
        e['pages'].add(page); e['max'] = max(e['max'], min(r['top'], r['mid'], r['bot']))
    rows = sorted(agg.values(), key=lambda e: (-len(e['pages']), e['kind']))
    for e in rows:
        print(f"{e['kind']:13} {e['parent']} > [{e['kids'][:90]}] top={e['top']} mid={e['mid']} bot={e['bot']} dh={e['dh']} pages={len(e['pages'])} e.g. {sorted(e['pages'])[0]}")
    print(f"alignment findings: {len(rows)}")
    if a.json: json.dump([{**e, 'pages': sorted(e['pages'])} for e in rows], open(a.json, 'w'), indent=1)
    sys.exit(1 if rows else 0)

if __name__ == '__main__':
    main()
