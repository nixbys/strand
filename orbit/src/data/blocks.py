import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', '..', 'build'))
from paths import DEMO_SRC
import sys,json
sys.path.insert(0,DEMO_SRC)
DATA=open(f'{DEMO_SRC}/data/data.js').read()
import json
D=json.load(open(f'{DEMO_SRC}/data/data.json'))
I=lambda n,c='':f'<i data-icon="{n}"{(" class=%s"%chr(34)+c+chr(34)) if c else ""}></i>'
def av(t,n=1,s='sm'): return f'<span class="st-avatar st-avatar--{s}" style="background:var(--hue-{n});color:var(--canvas)" aria-hidden="true">{t}</span>'
PRI={'high':'High','med':'Medium','low':'Low'}
def kcard(c):
    i,t,p,d,a,h=c
    return f'<div class="st-kcard" data-id="{i}"><b>{t}</b><div class="st-kcard-meta"><span class="st-pri" data-p="{p}">{PRI[p]}</span><span>{I("clock")} {d}</span>{av(a,h)}</div></div>'
def kanban(cols,cid='kb'):
    h=f'<div class="st-kanban" id="{cid}" aria-label="Task board">'
    for c in cols:
        h+=f'<section class="st-kcol" data-col="{c["col"]}"><div class="st-kcol-head"><i class="st-kcol-dot" style="--c:{c["c"]}"></i>{c["name"]}<span class="st-kcol-count">{len(c["cards"])}</span></div><div class="st-kcol-body">'+''.join(kcard(x) for x in c['cards'])+f'</div><button class="st-kadd">{I("plus")}Add card</button></section>'
    return h+'</div>'
def gantt(g):
    n=len(g['cols']); h=f'<div class="st-gantt"><div class="st-gantt-row st-gantt-head" style="--cols:{n}"><div class="st-gantt-name">Phase</div>'+''.join(f'<div>{c}</div>' for c in g['cols'])+'</div>'
    for name,s,l,p,c in g['rows']:
        h+=f'<div class="st-gantt-row" style="--cols:{n}"><div class="st-gantt-name">{name}</div><button class="st-bar" style="--s:{s};--l:{l};--p:{p}%;--c:var(--hue-{c})" aria-label="{name}, {p}% complete"><i></i><span>{p}%</span></button></div>'
    h+=f'<div class="st-today" style="--t:{g["today"]};--cols:{n}"></div></div>'
    return h
def files(fs,fid='fg'):
    ic={'file':'file','folder':'folder','video':'video','image':'image','package':'package'}
    h=f'<div class="st-fgrid" id="{fid}" data-view="grid" role="listbox" aria-label="Files" aria-multiselectable="false">'
    for n,k,s,d in fs: h+=f'<div class="st-file" role="option" data-name="{n}" aria-selected="false" tabindex="0"><div class="st-art">{I(ic[k])}</div><b>{n}</b><small>{s}</small><small>{d}</small></div>'
    return h+'</div>'
def topics(ts):
    h='<div class="st-card" style="padding:0;overflow:hidden">'
    for t in ts:
        h+=f'<div class="st-topic"><div class="st-vote"><button data-v="up" aria-label="Upvote" aria-pressed="false">{I("chevron-up")}</button><output>{t["votes"]}</output><button data-v="down" aria-label="Downvote" aria-pressed="false">{I("chevron-down")}</button></div><div><h3>{"<span class=st-badge>Pinned</span> " if t.get("pin") else ""}{t["title"]}{" <span class=st-badge style=color:var(--success)>Solved</span>" if t.get("solved") else ""}</h3><p>{t["excerpt"]}</p><div class="st-cluster" style="--gap:8px;margin-top:6px"><span class="st-badge">{t["tag"]}</span><span class="st-muted" style="font-size:12px">by {t["by"]}</span></div></div><div class="st-topic-stats"><b>{t["replies"]}</b> replies<span>{t["views"]} views</span><span>{t["last"]} ago</span></div></div>'
    return h+'</div>'
def matrix(m):
    h='<div class="st-table-wrap" style="overflow-x:auto"><table class="st-matrix"><thead><tr><th>Permission</th>'+''.join(f'<th>{r}</th>' for r in m['roles'])+'</tr></thead><tbody>'
    for g,names,vals in m['groups']:
        h+=f'<tr class="st-matrix-group"><td colspan="{len(m["roles"])+1}">{g}</td></tr>'
        for n,v in zip(names,vals):
            h+=f'<tr><td>{n}</td>'+''.join(f'<td><label class="st-check"><input type="checkbox" {"checked" if x else ""} aria-label="{n} for {r}"><span></span></label></td>' for x,r in zip(v,m['roles']))+'</tr>'
    return h+'</tbody></table></div>'
def editor(eid='ed'):
    b=lambda c,i,l: f'<button class="st-btn st-btn--icon st-btn--ghost st-btn--sm" data-st-cmd="{c}" aria-label="{l}">{I(i)}</button>'
    return f'''<div class="st-editor" id="{eid}"><div class="st-editor-bar" role="toolbar" aria-label="Formatting">{b("bold","type","Bold")}{b("italic","edit","Italic")}{b("h2","type","Heading")}{b("insertUnorderedList","menu","List")}{b("link","link","Link")}{b("undo","undo","Undo")}{b("redo","redo","Redo")}<div class="st-btn-group" role="group" aria-label="Alignment"><button class="st-btn st-btn--sm" data-st-cmd="justifyLeft">Left</button><button class="st-btn st-btn--sm" data-st-cmd="justifyCenter">Centre</button><button class="st-btn st-btn--sm" data-st-cmd="justifyRight">Right</button></div></div><div class="st-editor-body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Document" data-placeholder="Start writing..."><h2>Release notes</h2><p>Write freely. Select text and use the toolbar to format it. Changes save automatically.</p></div><div class="st-editor-foot"><span data-st-words>14 words</span><span data-st-saved>Saved</span></div></div>'''
def checklist():
    items=[('Create your workspace',1),('Invite two teammates',1),('Connect an integration',0),('Import your data',0),('Publish your first page',0)]
    return '<div class="st-card" style="padding:16px;display:grid;gap:12px"><div class="st-cluster" style="justify-content:space-between"><b>Get started</b><span class="st-muted" data-st-progress-label style="font-size:13px"></span></div><div class="st-progress"><i data-st-progress style="width:0"></i></div><div class="st-checklist" data-st-checklist style="display:grid;gap:4px">'+''.join(f'<label><input type="checkbox" class="st-checkbox" {"checked" if c else ""}><span>{t}</span></label>' for t,c in items)+'</div></div>'
def invoice():
    rows=[('Strand Team plan','12 seats',12,18),('Priority support','Annual',1,240),('Extra storage','100 GB',2,15)]
    tr=''.join(f'<tr><td><b style="font-weight:500">{a}</b><div class="st-muted" style="font-size:13px">{b}</div></td><td class="num">{q}</td><td class="num">${p:,.2f}</td><td class="num">${q*p:,.2f}</td></tr>' for a,b,q,p in rows)
    tot=sum(q*p for _,_,q,p in rows)
    return f'<article class="st-invoice"><div class="st-invoice-head"><div><span class="st-kicker">Invoice</span><h2 class="st-h2" style="margin:4px 0">INV-2041</h2><div class="st-muted">Issued Mar 1 - Due Mar 15</div></div><div class="st-stack" style="--gap:2px;text-align:right"><b>Orbit Labs (demo)</b><span class="st-muted">100 Example Street</span><span class="st-muted">billing@orbit.example</span></div></div><table><thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Unit</th><th class="num">Amount</th></tr></thead><tbody>{tr}</tbody></table><div class="st-invoice-total"><div class="st-cluster" style="justify-content:space-between"><span class="st-muted">Subtotal</span><span>${tot:,.2f}</span></div><div class="st-cluster" style="justify-content:space-between"><span class="st-muted">Tax (8%)</span><span>${tot*.08:,.2f}</span></div><div class="st-cluster" style="justify-content:space-between;border-top:1px solid var(--line-strong);padding-top:8px"><b>Total due</b><b>${tot*1.08:,.2f}</b></div></div><div class="st-signature" data-st-signature style="margin-top:24px"><b id="sig-l">Approve with your signature</b><canvas role="img" aria-labelledby="sig-l" aria-describedby="sig-h"></canvas><div class="st-signature-foot"><span id="sig-h">Draw with a mouse, finger or stylus, or type your full name below.</span><button type="button" class="st-btn st-btn--ghost st-btn--sm" data-st-sig-clear>Clear</button></div><div class="st-field"><label class="st-label" for="sig-t">Or type your full name</label><input id="sig-t" class="st-input" data-st-sig-typed autocomplete="name"></div><input type="hidden" name="signature"><span class="st-sr" aria-live="polite" data-st-sig-status></span></div></article>'
def js(extra):
    return '<script>'+DATA+'\nvar M=(function(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)})();D3.events.forEach(function(e){e.date=e.date.replace("__M__",M)});\n'+extra+'</script>'
