#!/usr/bin/env python3
"""Box audit. Two kinds of finding:
corner: a child paints over a rounded corner of its parent (the parent does not clip, and the child is not
rounded to match), so the corner looks square or cut. border: a picture or artwork (img, video, canvas, iframe or
an svg that is not an icon) is drawn over its parent's border, so the edge looks broken. empty-col: a visible table column with no content in any row.
Every tab of every tab list is opened in turn. Usage: box-check.py <folder> [--widths 390,1280]"""
import sys, glob, os, argparse, collections
from playwright.sync_api import sync_playwright
JS = r"""
() => {
  const res = [];
  const vis = e => e.checkVisibility && e.checkVisibility({checkVisibilityCSS: true}) && !(e.parentElement && e.parentElement.closest('svg')) && !e.closest('.st-sr,[inert]');
  const art = e => /^(img|video|canvas|iframe|picture)$/i.test(e.tagName) || (e.tagName.toLowerCase() === 'svg' && !e.matches('.st-ico') && e.getBoundingClientRect().width >= 24);
  const sig = e => e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const px = v => parseFloat(v) || 0;
  // paints at the given corner: a background, a picture, or a border on one of the two sides that meet there
  const paints = (e, cs, sides) => art(e) || cs.backgroundImage !== 'none'
    || !/rgba\(.*, 0\)|transparent/.test(cs.backgroundColor)
    || sides.some(s => px(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none');
  const clipped = (d, el) => { for (let a = d.parentElement; a && a !== el; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return true; } return false; };
  const CORNERS = [['TopLeft', 1, 1], ['TopRight', -1, 1], ['BottomRight', -1, -1], ['BottomLeft', 1, -1]];
  document.querySelectorAll('body *').forEach(el => {
    if (!vis(el)) return;
    const cs = getComputedStyle(el);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return;
    const r = el.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return;
    for (const [c, sx, sy] of CORNERS) {
      const rad = Math.min(px(cs['border' + c + 'Radius']), r.width / 2, r.height / 2);
      if (rad < 4) continue;
      const bx = px(cs[sx > 0 ? 'borderLeftWidth' : 'borderRightWidth']), by = px(cs[sy > 0 ? 'borderTopWidth' : 'borderBottomWidth']);
      // a point inside the border box but outside the rounded corner
      const x = (sx > 0 ? r.left + bx : r.right - bx) + sx * rad * 0.15, y = (sy > 0 ? r.top + by : r.bottom - by) + sy * rad * 0.15;
      for (const d of el.querySelectorAll('*')) {
        if (!vis(d)) continue;
        const dr = d.getBoundingClientRect();
        if (x < dr.left || x > dr.right || y < dr.top || y > dr.bottom) continue;
        const ds = getComputedStyle(d);
        if (clipped(d, el) || !paints(d, ds, [sy > 0 ? 'Top' : 'Bottom', sx > 0 ? 'Left' : 'Right'])) continue;
        if (px(ds['border' + c + 'Radius']) >= rad * 0.6) continue;
        res.push({kind: 'corner', parent: sig(el), child: sig(d), corner: c, radius: +rad.toFixed(1)});
        break;
      }
    }
  });
  // artwork drawn over its parent's border: the parent shows a border and does not clip
  document.querySelectorAll('body *').forEach(el => {
    if (!vis(el)) return; const cs = getComputedStyle(el);
    if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') return;
    const S = ['Top', 'Right', 'Bottom', 'Left'], bw = S.map(s => cs['border' + s + 'Style'] !== 'none' && !/rgba\(.*, 0\)|transparent/.test(cs['border' + s + 'Color']) ? px(cs['border' + s + 'Width']) : 0);
    if (!bw.some(w => w > 0)) return;
    const r = el.getBoundingClientRect(), inner = {t: r.top + bw[0], r: r.right - bw[1], b: r.bottom - bw[2], l: r.left + bw[3]};
    for (const d of el.querySelectorAll('img,video,canvas,iframe,picture,svg')) {
      if (!vis(d) || !art(d) || clipped(d, el)) continue; const dr = d.getBoundingClientRect();
      const over = (bw[0] && dr.top < inner.t - .5 && dr.bottom > r.top) || (bw[1] && dr.right > inner.r + .5 && dr.left < r.right) || (bw[2] && dr.bottom > inner.b + .5 && dr.top < r.bottom) || (bw[3] && dr.left < inner.l - .5 && dr.right > r.left);
      if (over) { res.push({kind: 'border', parent: sig(el), child: sig(d), corner: '-', radius: 0}); break; }
    }
  });
  document.querySelectorAll('table').forEach(t => {
    if (!vis(t)) return;
    const rows = [...t.querySelectorAll('tbody tr')].filter(vis); if (!rows.length) return;
    const n = Math.max(...rows.map(r => r.cells.length));
    for (let i = 0; i < n; i++) {
      const empty = rows.every(r => { const c = r.cells[i]; return !c || (!c.textContent.trim() && !c.querySelector('input,select,textarea,button') && ![...c.querySelectorAll('*')].some(k => k.getBoundingClientRect().width > 0)); });
      if (empty) res.push({kind: 'empty-col', parent: sig(t), child: 'column ' + (i + 1), corner: '', radius: 0});
    }
  });
  return res;
}
"""
ap = argparse.ArgumentParser(); ap.add_argument('folder'); ap.add_argument('--widths', default='390,1280'); a = ap.parse_args()
agg = collections.OrderedDict()
def collect(pg, name):
    for r in pg.evaluate(JS):
        key = (r['kind'], r['parent'], r['child'], r['corner'])
        agg.setdefault(key, {**r, 'pages': set()})['pages'].add(name)
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in sorted(glob.glob(os.path.join(a.folder, '*.html'))):
        name = os.path.basename(f)
        for w in map(int, a.widths.split(',')):
            pg = b.new_page(viewport={'width': w, 'height': 900})
            pg.goto('file://' + os.path.abspath(f)); pg.wait_for_timeout(500)
            collect(pg, name)
            tabs = pg.locator('[role=tablist] [role=tab][aria-selected=false]')
            for i in range(tabs.count()):
                t = tabs.nth(i)
                if t.is_visible():
                    t.click(); pg.wait_for_timeout(150); collect(pg, name)
            pg.close()
    b.close()
rows = sorted(agg.values(), key=lambda e: (e['kind'], -len(e['pages'])))
for e in rows:
    print(f"{e['kind']:9} {e['parent']} > {e['child']} {e['corner']} r={e['radius']} pages={len(e['pages'])} e.g. {sorted(e['pages'])[0]}")
print(f"box findings: {len(rows)}")
sys.exit(1 if rows else 0)
