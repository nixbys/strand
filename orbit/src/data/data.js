var D3={
 kanban:[
  {col:'todo',name:'To do',c:'var(--ink-subtle)',cards:[['t1','Draft onboarding emails','high','Mar 14','AO',3],['t2','Audit dependency licences','low','Mar 18','MK',2],['t3','Design empty states','med','Mar 20','DL',4]]},
  {col:'doing',name:'In progress',c:'var(--hue-2)',cards:[['t4','Migrate billing webhooks','high','Mar 12','JR',5],['t5','Accessibility pass on checkout','med','Mar 15','PN',1]]},
  {col:'review',name:'In review',c:'var(--hue-4)',cards:[['t6','Search relevance tuning','med','Mar 11','SA',6]]},
  {col:'done',name:'Done',c:'var(--success)',cards:[['t7','Ship dark theme','low','Mar 6','AO',3],['t8','Rotate API keys','high','Mar 5','LB',2]]}
 ],
 events:[
  {id:'e1',title:'Sprint planning',date:'__M__-03',start:'10:00',end:'11:00',color:1},
  {id:'e2',title:'Design review',date:'__M__-05',start:'14:00',end:'15:30',color:2},
  {id:'e3',title:'Launch day',date:'__M__-12',start:'09:00',end:'10:00',color:5},
  {id:'e4',title:'1:1 with Ada',date:'__M__-12',start:'13:00',end:'13:30',color:3},
  {id:'e5',title:'Customer call',date:'__M__-12',start:'15:00',end:'16:00',color:4},
  {id:'e6',title:'Retro',date:'__M__-14',start:'11:00',end:'12:00',color:6},
  {id:'e7',title:'Payroll run',date:'__M__-15',start:'09:00',end:'09:30',color:2},
  {id:'e8',title:'Team lunch',date:'__M__-18',start:'12:00',end:'13:00',color:3},
  {id:'e9',title:'Quarterly review',date:'__M__-21',start:'10:00',end:'12:00',color:1},
  {id:'e10',title:'Release freeze',date:'__M__-24',start:'08:00',end:'17:00',color:5},
  {id:'e11',title:'Webinar',date:'__M__-27',start:'16:00',end:'17:00',color:4}
 ],
 channels:[
  {id:'general',name:'general',topic:'Company-wide announcements and chatter',unread:2,autoreply:1,members:[['Ada Okafor',3],['Mika Kato',2],['Dee Marlowe',4]],msgs:[
   {who:'Ada Okafor',hue:3,t:'9:02',day:'Today',text:'Morning all. Release candidate is tagged, QA starts at 11.',rx:{smile:2}},
   {who:'Mika Kato',hue:2,t:'9:05',day:'Today',text:'Nice. I will pair with Dee on the rollout checklist.'},
   {who:'Dee Marlowe',hue:4,t:'9:11',day:'Today',text:'Checklist is in the Docs module. Please tick items as you go.',rx:{'thumb-up':3}}]},
  {id:'design',name:'design',topic:'Critique, assets, and brand questions',unread:0,members:[['Dee Marlowe',4],['Priya Nair',1]],msgs:[
   {who:'Priya Nair',hue:1,t:'Tue',day:'Yesterday',text:'Updated the empty states. Feedback welcome.'}]},
  {id:'support',name:'support',topic:'Escalations and ticket triage',unread:5,members:[['Sam Alvarez',6],['Leo Berg',2]],msgs:[
   {who:'Sam Alvarez',hue:6,t:'8:40',day:'Today',text:'Three tickets about the same checkout error. Linking them now.'}]},
  {id:'dm1',kind:'dm',name:'Mika Kato',hue:2,topic:'Direct message',unread:1,members:[['Mika Kato',2]],msgs:[
   {who:'Mika Kato',hue:2,t:'8:15',day:'Today',text:'Can you review my PR before lunch?'}]},
  {id:'dm2',kind:'dm',name:'Jordan Reyes',hue:5,topic:'Direct message',unread:0,members:[['Jordan Reyes',5]],msgs:[
   {who:'Jordan Reyes',hue:5,t:'Mon',day:'Monday',text:'Webhook migration is behind a flag now.'}]}
 ],
 mail:{folders:[{id:'inbox',name:'Inbox',icon:'mail'},{id:'sent',name:'Sent',icon:'send'},{id:'archive',name:'Archive',icon:'package'},{id:'trash',name:'Trash',icon:'trash'}],
  messages:[
   {id:'m1',folder:'inbox',from:'Ada Okafor',hue:3,subject:'Q2 roadmap draft',time:'9:14',unread:true,star:true,body:['Hi team, the Q2 roadmap draft is ready for comments. The main themes are reliability, onboarding and the new reporting module.','Please add your notes before Thursday so we can lock scope in the planning meeting.','Thanks, Ada']},
   {id:'m2',folder:'inbox',from:'Billing',hue:4,subject:'Invoice 2041 is ready',time:'8:02',unread:true,body:['Your invoice for March is ready to view. The total due is $1,240.00 and payment is due in 14 days.']},
   {id:'m3',folder:'inbox',from:'Mika Kato',hue:2,subject:'Re: Pairing session',time:'Mon',unread:false,body:['Tuesday works for me. I will book the room for 2pm and bring the prototype.']},
   {id:'m4',folder:'inbox',from:'Orbit Status',hue:5,subject:'Scheduled maintenance Saturday',time:'Sun',unread:false,body:['We will perform database maintenance on Saturday from 02:00 to 03:00 UTC. Expect brief read-only periods.']},
   {id:'m5',folder:'sent',from:'Me',hue:1,subject:'Meeting notes',time:'Fri',unread:false,body:['Sharing the notes from today. Action items are at the bottom.']}
  ]},
 topics:[
  {id:'f1',pin:true,title:'Welcome and community guidelines',by:'Ada Okafor',tag:'Announcements',votes:42,replies:12,views:'3.1k',last:'2h',hue:3,excerpt:'Please read before posting. Be kind, stay on topic, and search before asking.'},
  {id:'f2',title:'How do you structure large Kanban boards?',by:'Mika Kato',tag:'Workflow',votes:18,replies:9,views:'820',last:'35m',hue:2,excerpt:'Swimlanes versus labels: what has worked for teams over twenty people?',solved:true},
  {id:'f3',title:'Feature request: recurring calendar events',by:'Jordan Reyes',tag:'Ideas',votes:27,replies:4,views:'610',last:'1d',hue:5,excerpt:'Weekly and monthly repeats with exceptions would save a lot of clicking.'},
  {id:'f4',title:'Keyboard shortcuts cheat sheet',by:'Priya Nair',tag:'Tips',votes:9,replies:2,views:'240',last:'3d',hue:1,excerpt:'Collecting every shortcut I could find. Add yours below.'}
 ],
 gantt:{cols:['W1','W2','W3','W4','W5','W6','W7','W8','W9','W10','W11','W12'],rows:[['Discovery',0,2,100,1],['Design system',1,3,80,2],['Backend API',2,5,55,3],['Front end',3,5,35,4],['QA and hardening',7,3,10,5],['Launch',10,2,0,6]],today:4.4},
 files:[['Brand guidelines.pdf','file','2.4 MB','Today'],['Q1 report.xlsx','file','880 KB','Yesterday'],['Screenshots','folder','14 items','Mon'],['Launch video.mp4','video','48 MB','Mar 2'],['Hero photo.png','image','3.1 MB','Mar 1'],['Contracts','folder','6 items','Feb 27'],['Notes.md','file','4 KB','Feb 20'],['Logo pack.zip','package','12 MB','Feb 14']],
 matrix:{roles:['Owner','Admin','Editor','Viewer'],groups:[['Content',['Create posts','Edit any post','Delete posts'],[[1,1,1,0],[1,1,1,0],[1,1,0,0]]],['People',['Invite users','Change roles','Suspend accounts'],[[1,1,0,0],[1,1,0,0],[1,0,0,0]]],['Billing',['View invoices','Change plan'],[[1,1,0,0],[1,0,0,0]]]]}
};
