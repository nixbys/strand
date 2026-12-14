import os as _os, sys as _sys; _sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..', 'build'))
from paths import BUILD, DEMO_SRC
import sys; sys.path.insert(0,f'{DEMO_SRC}/data')
from pages_suite import *
def kpi(l,v,p,d,dd,s): return f'<div class="st-kpi" data-w="k-{l.split()[0].lower()}"'+(' data-st-tour="2" data-st-tour-title="Key numbers" data-st-tour-text="Each number shows the last 7 days and the change from the week before."' if l=='Members' else '')+f'><span class="st-kpi-label">{l}</span><b data-st-count-to="{v}" data-prefix="{p}">0</b><span class="st-delta st-delta--{d}">{dd} vs last week</span><div data-st-spark="{s}"></div></div>'
def tile(id,title,body,span=6): return f'<section class="st-panel" data-w="{id}" style="--span:{span}"><div class="st-panel-head"><h2>{title}</h2></div><div class="st-panel-body">{body}</div></section>'
def dash():
    ks=''.join(kpi(*k) for k in [('Members',2418902,'','up','+4.2%','3,4,4,5,6,6,8,9'),('Daily active',812400,'','up','+2.8%','5,5,6,6,7,6,8,8'),('Revenue',184200,'$','up','+6.1%','2,3,4,4,6,7,7,9'),('Open tickets',37,'','down','-12%','9,8,8,7,6,6,5,4')])
    over=f'<div class="st-stack" style="--gap:16px"><div class="st-kpis">{ks}</div><div class="st-widgets">{tile("w-growth","Growth","<div id=gr></div>",8)}{tile("w-src","Traffic sources","<div id=dn></div>",4)}{tile("w-act","Activity by hour","<div id=hm></div>",6)}{tile("w-pages","Top pages","<div id=hb></div>",6)}</div></div>'
    sales=f'<div class="st-widgets">{tile("s-fun","Sales funnel","<div id=fn></div>",6)}{tile("s-rev","Revenue by month","<div id=rv></div>",6)}{tile("s-tar","Quarterly target","<div id=gt></div>",4)}{tile("s-top","Top products","<div id=tp></div>",8)}</div>'
    ops=f'<div class="st-widgets">{tile("o-gan","Delivery timeline",gantt(D["gantt"]),12)}{tile("o-up","Service health","<div id=up></div>",6)}{tile("o-tk","Work by status","<div id=ts></div>",6)}</div>'
    fin=f'<div class="st-widgets">{tile("f-exp","Spend by category","<div id=ex></div>",5)}{tile("f-bud","Budget used","<div id=bg></div>",7)}</div>'
    sup=f'<div class="st-widgets">{tile("p-cs","Satisfaction","<div id=cs></div>",4)}{tile("p-ch","Tickets by channel","<div id=ch></div>",8)}</div>'
    tabs=[('Overview',over),('Sales',sales),('Operations',ops),('Finance',fin),('Support',sup)]
    th=''.join(f'<button role="tab" id="dt{i}" aria-selected="{str(i==0).lower()}" aria-controls="dp{i}" {"" if i==0 else "tabindex=-1"}>{n}</button>' for i,(n,_) in enumerate(tabs))
    tp=''.join(f'<div role="tabpanel" id="dp{i}" aria-labelledby="dt{i}" {"" if i==0 else "hidden"} style="padding-top:16px">{b}</div>' for i,(n,b) in enumerate(tabs))
    allw=[('w-growth','Growth chart'),('w-src','Traffic sources'),('w-act','Activity heatmap'),('w-pages','Top pages'),('k-members','Members KPI'),('k-daily','Daily active KPI'),('k-revenue','Revenue KPI'),('k-open','Open tickets KPI')]
    pop='<div class="st-pop" id="cz" popover data-align="end" style="padding:12px;min-width:240px"><b>Show on Overview</b>'+''.join(f'<label class="st-choice" style="display:flex;padding:6px 0"><input type="checkbox" data-st-wtoggle="{i}" checked><span>{n}</span></label>' for i,n in allw)+'</div>'
    body=f'<div class="st-tabs" data-st-tabs><div role="tablist" aria-label="Dashboard views" data-st-tour="1" data-st-tour-title="Views" data-st-tour-text="Switch between overview, sales, operations, finance and support.">{th}</div>{tp}</div>{pop}'
    act=f'<button class="st-btn st-btn--ghost" data-st-tour-start>{I("info")}Take the tour</button><button class="st-btn" popovertarget="cz" data-st-tour="3" data-st-tour-title="Customize" data-st-tour-text="Choose which charts and numbers appear on the overview.">{I("settings")}Customize</button><button class="st-btn" data-st-toast="success|Report exported|Saved as orbit-report.csv">{I("download")}Export</button>'
    return shell('admin.html','Dashboard','One workspace for every kind of business',act,body,js('''
Strand.line(document.getElementById("gr"),{title:"Members (hundred thousands)",labels:["Jul","Aug","Sep","Oct","Nov","Dec"],max:30,series:[{name:"Members",values:[14,17,19,21,23,24]},{name:"Daily active",values:[6,7,7,8,8,9]}]});
Strand.donut(document.getElementById("dn"),{label:"Visits",items:[{name:"Direct",value:420},{name:"Search",value:310},{name:"Social",value:180},{name:"Email",value:90}]});
Strand.heatmap(document.getElementById("hm"),{title:"Activity by day and hour",cols:["9","12","15","18","21"],rows:["Mon","Tue","Wed","Thu","Fri"],values:[[2,6,8,3,1],[3,7,9,4,2],[5,9,10,5,3],[4,8,9,6,3],[2,5,6,2,1]]});
Strand.hbar(document.getElementById("hb"),{items:[{name:"Home",value:5400},{name:"Pricing",value:3900},{name:"Journal",value:2100},{name:"Help",value:900}]});
Strand.funnel(document.getElementById("fn"),{steps:[{name:"Visitors",value:12400},{name:"Sign-ups",value:4100},{name:"Trials",value:1800},{name:"Paid",value:620}]});
Strand.bar(document.getElementById("rv"),{title:"Revenue ($ thousands)",labels:["Jul","Aug","Sep","Oct","Nov","Dec"],series:[{name:"Revenue",values:[96,112,120,138,161,184]}]});
Strand.gauge(document.getElementById("gt"),{value:78,display:"78%",label:"of Q4 target",color:"var(--hue-3)"});
Strand.hbar(document.getElementById("tp"),{items:[{name:"Team plan",value:620},{name:"Tee",value:340},{name:"Tote",value:210},{name:"Pins",value:120}]});
Strand.hbar(document.getElementById("up"),{items:[{name:"Web app",value:100},{name:"API",value:100},{name:"Messaging",value:99.9},{name:"Uploads",value:99.99}],fmt:function(v){return v+"%"}});
Strand.donut(document.getElementById("ts"),{label:"Tasks",items:[{name:"To do",value:3},{name:"In progress",value:2},{name:"In review",value:1},{name:"Done",value:2}],pct:false});
Strand.donut(document.getElementById("ex"),{label:"Spend",center:"$61k",items:[{name:"People",value:34},{name:"Software",value:12},{name:"Marketing",value:9},{name:"Other",value:6}]});
Strand.hbar(document.getElementById("bg"),{mono:true,items:[{name:"People",value:92},{name:"Software",value:61},{name:"Marketing",value:78},{name:"Travel",value:35}],fmt:function(v){return v+"%"}});
Strand.gauge(document.getElementById("cs"),{value:92,display:"92%",label:"CSAT",color:"var(--success)"});
Strand.hbar(document.getElementById("ch"),{items:[{name:"Email",value:420},{name:"Chat",value:310},{name:"Phone",value:90},{name:"Social",value:60}]});'''))
page('admin.html',dash()); print('dash ok')
