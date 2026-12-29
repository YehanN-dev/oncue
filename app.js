const $=id=>document.getElementById(id), esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;')
const icon=(k,z=17)=>'<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
const btn=(cmd,k,label='',cls='',tip=label)=>'<button type="button" data-do="'+cmd+'" class="'+cls+'" title="'+esc(tip)+'" aria-label="'+esc(tip)+'">'+(k?icon(k):'')+label+'</button>'
const pad=n=>String(n).padStart(2,'0'),dur=n=>(n<0?'−':'')+pad(Math.floor(Math.abs(n)/60))+':'+pad(Math.abs(n)%60)
const time=n=>pad(Math.floor(n/3600)%24)+':'+pad(Math.floor(n/60)%60)+(n>=86400?' +'+Math.floor(n/86400):'')
const mins=n=>n%60?dur(n):n/60+' min'
const status=d=>d===0?'On time':mins(Math.abs(d))+(d>0?' late':' early')
const names=['Speech','Media','Discussion','Break'],types=['Mic','Video','Users','Coffee']
let s=example(),view=0,undo=null,saved=true,zoom=1
const key='oncue.v1',modal=$('modal')
try{const prior=JSON.parse(localStorage.getItem(key));if(prior)s=prior}catch{saved=false}
function save(){try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}}
function commit(fn){undo=structuredClone(s);fn();save();modal.close();render()}
function tag(d){return '<span class="tag '+(d>0?'late':'')+'"><i></i>'+status(d)+'</span>'}
function render(){
 const a=s.rows,r=a[s.i],next=a[s.i+1],p=schedule(s),done=!r
 $('app').innerHTML=`<header><div class="wrap bar">
 <div class="brand"><b></b>OnCue</div>
 <nav>${['Rundown','Presenter','Analytics'].map((t,j)=>btn('view'+j,['ListMusic','Monitor','ChartNoAxesColumn'][j],t,j===view?'active':'')).join('')}</nav>
 <div class="tools"><span id="clock"></span>${btn('menu','Ellipsis','','','Event options')}</div></div></header>
 <main class="wrap">${saved?'':'<p>Browser storage unavailable. Export a backup before closing.</p>'}
 <div class="heading"><div><div class="eyebrow">${s.demo?'Sample event':'Event'} <span> / </span> ${done?'Complete':s.since?'In progress':s.elapsed||s.i?'Paused':'Ready'}</div>
 <h1>${esc(s.name)} ${btn('settings','Pencil','','plain','Edit event')}</h1></div>
 <div class="actions">${undo?btn('undo','Undo2','','','Undo last change'):''}${done?btn('reset','RotateCcw','Restart'):btn('delay','Timer','Simulate delay')}${btn('add','Plus','Add cue','primary')}</div></div>
 ${view===2?analytics():`<div class="layout ${view?'stage':''}">
 ${view?'':`<section class="list"><div class="sectionhead"><h2>Run of show</h2><small>${a.length} cues</small><span class="push" id="status"></span></div>
 <div class="columns"><span>Start</span><span>Cue</span><span>Duration</span></div>
 ${a.map((v,j)=>`<button class="row ${j<s.i?'past':j===s.i?'current':''}" data-do="edit${j}" title="Edit ${esc(v.title)}">
 <span id="slot${j}">${time(p.slots[j])}</span><div class="identity"><div class="tile t${v.kind}">${icon(types[v.kind],19)}</div><div><strong>${esc(v.title)}</strong><small>${esc(v.owner)}</small></div></div>
 <span>${mins(v.len)}</span>${j<s.i?icon('Check'):j===s.i?icon('AudioLines',20):icon('ChevronRight',15)}</button>`).join('')}
 <div class="foot">Scheduled end <b>${time(p.planned)}</b><span class="push">Projected end <b id="end"></b></span></div></section>`}
 <div class="right">${r?`<section class="hero"><canvas id="wave"></canvas><div class="herohead"><label class="lit"><i></i>${s.since?'Live':s.elapsed||s.i?'Paused':'Ready'}</label> Cue ${pad(s.i+1)} of ${pad(a.length)} ${btn(view?'full':'view1','Maximize','','plain push',view?'Toggle fullscreen':'Open presenter')}</div>
 <h2>${esc(r.title)}</h2><div class="owner">${esc(r.owner)}</div>
 <div id="timer"></div><div id="remaining" class="eyebrow"></div>
 <div class="progress"><div id="fill"></div></div>
 <div class="labels"><span id="used"></span><span>${dur(r.len)}</span></div>
 <div class="controls">${btn('toggle',s.since?'Pause':'Play',s.since?'Pause':s.elapsed||s.i?'Resume':'Start')}${btn('next',next?'SkipForward':'Flag',next?'Next cue':'Finish','primary')}</div></section>
 <section class="script"><div class="sectionhead">${icon('ScrollText',20)}<h2>Presenter notes</h2>${view?btn('smaller','','A−','plain push','Smaller text')+btn('bigger','','A+','plain','Larger text'):''}${btn('edit'+s.i,'SquarePen','','plain '+(view?'':'push'),'Edit notes')}</div><p style="font-size:${view?zoom*25:16}px">${esc(r.script||'Add presenter notes for this cue.')}</p>
 ${next?`<button class="up" data-do="edit${s.i+1}"><span class="eyebrow">Up next</span><strong>${esc(next.title)}</strong><small class="push">${mins(next.len)}</small>${icon('ChevronRight')}</button>`:''}</section>`:`<section class="script"><h2>Event complete</h2><p>${status(p.diff)} · Finished at ${time(p.end)}</p>${btn('view2','Activity','View analytics','primary')}</section>`}</div></div>`}
 </main>`
 tick();wave()
}
function tick(){
 $('clock').innerHTML=icon('Clock3',16)+new Date().toLocaleTimeString('en-GB')
 const p=schedule(s)
 if($('status')){
 $('status').innerHTML=tag(p.diff);$('end').textContent=time(p.end)
 p.slots.forEach((n,j)=>$('slot'+j).textContent=time(n))
 }
 if($('timer')){
 const t=elapsed(s),r=s.rows[s.i],left=r.len-t
 $('timer').textContent=dur(Math.abs(left));$('timer').style.color=left<0?'#ff785d':''
 $('remaining').textContent=left<0?'Overtime':'Remaining'
 $('used').textContent=dur(t);$('fill').style.width=Math.min(100,t/r.len*100)+'%'
 }
 if($('stats'))$('stats').innerHTML=stats()
}
function wave(){
 const c=$('wave');if(!c)return
 const ctx=c.getContext('2d'),w=c.width=1300,h=c.height=480
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<66;j++){
 ctx.beginPath()
 for(let x=0;x<=w;x+=4){
 let t=x/w,f=j/65,y=245+Math.sin(7*t+f*2.4)*88+Math.sin(12*t+f*3)*44+Math.cos(t*6+f)*f*85+f*53
 ctx.lineTo(x,y)
 }
 ctx.strokeStyle='rgba(255,'+(85+j)+',24,'+(.08+.28*Math.pow(Math.sin(j*.12),8))+')';ctx.lineWidth=1.45;ctx.stroke()
 }
}
function stats(){
 const p=schedule(s)
 return '<div class="cards">'+[['Scheduled end',time(p.planned)],[s.i===s.rows.length?'Actual finish':'Projected finish',time(p.end)],['Schedule',status(p.diff)],['Time recovered',mins(s.rows.reduce((n,r)=>n+r.base-r.len,0))]].map(([a,b])=>'<section><small>'+a+'</small><h2>'+b+'</h2></section>').join('')+'</div><section class="report"><h2>Cue timings</h2><p>Actual times exclude delays. Variance compares each cue with its adjusted duration.</p><div class="table"><table><thead><tr>'+['Cue','Original','Adjusted','Delay','Actual','Variance'].map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+s.rows.map((r,j)=>{
 const t=r.actual??(s.i===j?elapsed(s):null)
 return '<tr><td>'+esc(r.title)+(j===s.i?' • Current':'')+'</td><td>'+dur(r.base)+'</td><td>'+dur(r.len)+'</td><td>'+dur(r.gap)+'</td><td>'+(t===null?'':dur(t))+'</td><td>'+(t===null?'':status(t-r.len))+'</td></tr>'
 }).join('')+'</tbody></table></div></section>'
}
function analytics(){return '<div id="stats">'+stats()+'</div>'+btn('csv','Download','Export CSV')}



