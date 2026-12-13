import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '.'))
from paths import ROOT
import json
L,D='light','dark'
def c(n,l,d,u): return {"name":n,"value":{L:l,D:d},"usage":u}
colors=[
 c("canvas","#ffffff","#09090b","Page background. Body text `ink` and `ink-muted` read on it."),
 c("canvas-subtle","#fafafa","#101013","App shell and alternating bands behind `surface` cards. `ink`, `ink-muted` read on it."),
 c("surface","#ffffff","#141417","Cards, tables, inputs, panels. `ink`, `ink-muted`, `ink-subtle` read on it."),
 c("surface-sunken","#f4f4f5","#0c0c0e","Wells, code blocks, segmented-control tracks, skeletons. `ink`, `ink-muted` read on it."),
 c("surface-raised","#ffffff","#1c1c21","Menus, popovers, modals, toasts, command palette. Pair with `shadow-lg` and `line`."),
 c("inverse","#0a0a0b","#fafafa","Solid dark button, tooltips, inverse bands. Text on it is `ink-inverse`."),
 c("ink","#18181b","#f4f4f5","Primary text and icons on `canvas`, `canvas-subtle`, `surface`, `surface-sunken`, `surface-raised`."),
 c("ink-muted","#52525b","#a1a1aa","Secondary text on every surface token."),
 c("ink-subtle","#6b6b75","#8d8d97","Placeholders, captions, disabled-looking meta on `canvas` and `surface`."),
 c("ink-inverse","#fafafa","#09090b","Text on `inverse`."),
 c("line","#e4e4e7","#27272a","Decorative hairlines: card edges, table rows, dividers. Not for control edges."),
 c("line-strong","#d4d4d8","#3f3f46","Hover state of a hairline, separators between dense panels. Decorative."),
 c("line-control","#878791","#71717a","Edges of inputs, checkboxes, switches, radios. 3:1 or better against `canvas`, `surface`, `surface-sunken`."),
 c("accent","#d92d1a","#ff5a4a","The one loud color. Primary buttons, active indicators, chart emphasis. Text on it is `on-accent`."),
 c("accent-hover","#b82010","#ff7366","Hover and pressed state of `accent` fills."),
 c("accent-soft","#fdecea","#2a1311","Tinted background for accent badges, selected rows, callouts. `accent-ink` and `ink` read on it."),
 c("accent-ink","#c4261a","#ff7a6b","Accent-colored text and links on `canvas`, `surface`, `accent-soft`."),
 c("on-accent","#ffffff","#1a0402","Text and icons on `accent` and `accent-hover`."),
 c("success","#166534","#5ee09a","Success text and icons on `success-soft` and `surface`. Always paired with a word or check icon."),
 c("success-soft","#e6f6ec","#0f2a1b","Success background."),
 c("warning","#92400e","#fbbf24","Warning text and icons on `warning-soft` and `surface`. Always paired with a word or triangle icon."),
 c("warning-soft","#fef3c7","#2b2008","Warning background."),
 c("danger","#b42318","#ff8a80","Destructive text, errors, invalid borders on `danger-soft` and `surface`. Always paired with a word or icon."),
 c("danger-soft","#feeceb","#2d1412","Error background."),
 c("info","#1d4ed8","#8fb0ff","Informational text and icons on `info-soft` and `surface`."),
 c("info-soft","#e8efff","#14213f","Info background."),
 c("focus","#1d4ed8","#8fb0ff","Keyboard focus ring: a 2px gap in `canvas`, then a solid 2px `focus` ring. Visible on every surface and on `accent`."),
 c("hue-1","#2563eb","#6ea0ff","Chart series 1, tag dot, collaborator cursor. Non-text, 3:1 on `canvas` and `surface`."),
 c("hue-2","#7c3aed","#a78bfa","Chart series 2, tag dot, collaborator cursor."),
 c("hue-3","#0b7a52","#34d399","Chart series 3, tag dot, collaborator cursor."),
 c("hue-4","#b45309","#fbbf24","Chart series 4, tag dot, collaborator cursor."),
 c("hue-5","#db2777","#f472b6","Chart series 5, tag dot, collaborator cursor."),
 c("hue-6","#0b7a96","#22d3ee","Chart series 6, tag dot, collaborator cursor."),
 c("scrim","#09090b73","#000000b3","Backdrop behind modals and flyouts."),
]
shadows=[
 {"name":"shadow-xs","value":{L:"0 1px 2px 0 #0000000d",D:"0 1px 2px 0 #00000066"},"usage":"Inputs, buttons, segmented thumb."},
 {"name":"shadow-sm","value":{L:"0 1px 3px 0 #0000001a, 0 1px 2px -1px #0000001a",D:"0 1px 3px 0 #00000080"},"usage":"Cards on hover, sticky headers."},
 {"name":"shadow-md","value":{L:"0 6px 16px -4px #00000024, 0 2px 6px -2px #0000001a",D:"0 6px 16px -4px #00000099"},"usage":"Dropdown menus, popovers, tooltips."},
 {"name":"shadow-lg","value":{L:"0 20px 40px -12px #00000040, 0 8px 16px -8px #0000001f",D:"0 20px 40px -12px #000000cc"},"usage":"Modals, flyouts, command palette, toasts."},
 {"name":"glow-accent","value":{L:"0 0 0 4px #d92d1a26",D:"0 0 0 4px #ff5a4a33"},"usage":"Halo on the focused primary marketing CTA and on selected layer cards."},
]
space=[("space-0-5","2px","Icon-to-label nudges."),("space-1","4px","Tight gaps inside badges and kbd."),("space-2","8px","Gap between icon and label; control inner padding."),("space-3","12px","Control horizontal padding; stack gap in forms."),("space-4","16px","Card padding in dense UI; grid gutter."),("space-5","20px","Section gap inside a card."),("space-6","24px","Card padding in marketing; page gutter on mobile."),("space-8","32px","Gap between cards and between form groups."),("space-10","40px","Section padding inside a page."),("space-12","48px","Gap between page sections in product UI."),("space-16","64px","Gap between marketing sections."),("space-24","96px","Hero vertical padding.")]
radius=[("radius-xs","4px","Kbd, checkbox, table badges."),("radius-sm","6px","Small buttons, tags, menu items."),("radius-md","8px","Buttons, inputs, selects - the default control radius."),("radius-lg","12px","Cards, tables, popovers."),("radius-xl","16px","Modals, flyouts, marketing tiles."),("radius-2xl","24px","Hero panels and pricing cards."),("radius-pill","9999px","Marketing CTAs, avatars, switches, badge pills.")]
T={
"name":"Strand UI","version":1,
"color":{"themes":[{"id":"light","name":"Light"},{"id":"dark","name":"Dark"}],"tokens":colors},
"type":{"fonts":[],
 "families":{"sans":"\"Instrument Sans\", \"Instrument Sans Fallback\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif",
             "serif":"\"Instrument Serif\", \"Instrument Serif Fallback\", ui-serif, Georgia, serif",
             "heading":"var(--font-sans)",
             "mono":"\"JetBrains Mono\", \"JetBrains Mono Fallback\", ui-monospace, SFMono-Regular, Menlo, monospace"},
 "groups":[
  {"name":"Display","family":"sans","styles":[
   {"name":"display-xl","fontSize":"72px","lineHeight":"72px","fontWeight":600,"letterSpacing":"-0.04em","sample":"Interfaces, quietly made","usage":"Marketing hero headline only. One per page."},
   {"name":"display-lg","fontSize":"56px","lineHeight":"58px","fontWeight":600,"letterSpacing":"-0.035em","sample":"A web of small habits","usage":"Section hero headlines."},
   {"name":"display-serif","fontSize":"48px","lineHeight":"50px","fontWeight":400,"fontStyle":"italic","family":"serif","letterSpacing":"-0.01em","sample":"quietly rigorous","usage":"One italic word or phrase inside a display headline; never a full sentence."}]},
  {"name":"Headings","family":"sans","styles":[
   {"name":"h1","fontSize":"36px","lineHeight":"40px","fontWeight":600,"letterSpacing":"-0.03em","sample":"Projects","usage":"Page title in product UI."},
   {"name":"h2","fontSize":"28px","lineHeight":"34px","fontWeight":600,"letterSpacing":"-0.025em","sample":"Layer breakdown","usage":"Section title."},
   {"name":"h3","fontSize":"20px","lineHeight":"28px","fontWeight":600,"letterSpacing":"-0.015em","sample":"Recent activity","usage":"Card and modal title."},
   {"name":"h4","fontSize":"16px","lineHeight":"24px","fontWeight":600,"letterSpacing":"-0.01em","sample":"Account hygiene","usage":"Sub-section and list-group title."}]},
  {"name":"Text","family":"sans","styles":[
   {"name":"body-lg","fontSize":"18px","lineHeight":"28px","fontWeight":400,"sample":"Score your setup in five minutes.","usage":"Marketing lead paragraph."},
   {"name":"body-md","fontSize":"16px","lineHeight":"24px","fontWeight":400,"sample":"Score your setup in five minutes.","usage":"Marketing and long-form body."},
   {"name":"body","fontSize":"14px","lineHeight":"20px","fontWeight":400,"sample":"Score your setup in five minutes.","usage":"Default product UI text, table cells, inputs."},
   {"name":"label","fontSize":"13px","lineHeight":"16px","fontWeight":500,"sample":"Email address","usage":"Field labels, menu items, button text, tabs."},
   {"name":"caption","fontSize":"12px","lineHeight":"16px","fontWeight":400,"sample":"Updated 3 minutes ago","usage":"Help text, timestamps, table meta."}]},
  {"name":"Code","family":"mono","styles":[
   {"name":"kicker","fontSize":"11px","lineHeight":"16px","fontWeight":500,"letterSpacing":"0.08em","sample":"LAYER 1 - TOKENS","usage":"Uppercase eyebrow above headlines and card titles. Set uppercase in CSS."},
   {"name":"code","fontSize":"13px","lineHeight":"20px","fontWeight":400,"sample":"composer require strand/project","usage":"Code blocks, inline code, kbd, numeric tables."}]}]},
"spacing":{"tokens":[{"name":n,"value":v,"usage":u} for n,v,u in space]},
"radius":{"tokens":[{"name":n,"value":v,"usage":u} for n,v,u in radius]},
"control":{"note":"Density. A theme sets compact (32/24/40px) or comfortable (40/32/48px).","tokens":[{"name":"control-h","value":"36px","usage":"Buttons, inputs and selects."},{"name":"control-h-sm","value":"28px","usage":"Small buttons and icon buttons."},{"name":"control-h-lg","value":"44px","usage":"Large buttons."}]},
"shadow":{"note":"Shadows are soft and low. Dark theme leans on `line` and `surface-raised` rather than blur.","tokens":shadows},
}
json.dump(T,open(f'{ROOT}/tokens.json','w'),indent=1)

# ---- contrast check
def lum(h):
    h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    f=lambda v: v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    return .2126*f(r)+.7152*f(g)+.0722*f(b)
def cr(a,b):
    x,y=lum(a),lum(b); x,y=max(x,y),min(x,y); return (x+.05)/(y+.05)
tok={t["name"]:t["value"] for t in colors}
checks=[]
for th in (L,D):
    v=lambda n: tok[n][th][:7]
    for t in ("ink","ink-muted"):
        for g in ("canvas","canvas-subtle","surface","surface-sunken","surface-raised"): checks.append((th,t,g,4.5))
    for g in ("canvas","surface","surface-raised"): checks.append((th,"ink-subtle",g,4.5))
    for g in ("canvas","surface","surface-sunken"): checks.append((th,"line-control",g,3))
    checks+= [(th,"on-accent","accent",4.5),(th,"on-accent","accent-hover",4.5),(th,"ink-inverse","inverse",4.5)]
    for g in ("canvas","surface","accent-soft"): checks.append((th,"accent-ink",g,4.5))
    checks.append((th,"ink","accent-soft",4.5))
    for s in ("success","warning","danger","info"):
        checks += [(th,s,s+"-soft",4.5),(th,s,"surface",4.5),(th,s,"canvas",4.5)]
    for g in ("canvas","surface","surface-sunken","surface-raised"): checks.append((th,"focus",g,3))
    for i in range(1,7):
        for g in ("canvas","surface"): checks.append((th,f"hue-{i}",g,3))
    checks += [(th,"accent","canvas",3),(th,"accent","surface",3)]
bad=0
for th,a,b,m in checks:
    r=cr(tok[a][th][:7],tok[b][th][:7])
    if r<m: bad+=1; print("FAIL",th,a,"on",b,round(r,2),"need",m)
print("checked",len(checks),"fails",bad)
