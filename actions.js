function dialog(title,html,submit,fn){
 modal.innerHTML='<form id="form"><div class="sectionhead"><h2>'+title+'</h2>'+btn('close','X','','plain push','Close')+'</div>'+html+(submit?'<button class="primary submit">'+submit+'</button>':'')+'</form>'
 $('form').onsubmit=e=>{e.preventDefault();if(fn)fn(Object.fromEntries(new FormData(e.target)))}
 modal.showModal()
}
function field(label,name,v,type='text',attrs='required maxlength="90"'){
 return '<label>'+label+'<input name="'+name+'" id="'+name+'" type="'+type+'" value="'+esc(v)+'" '+attrs+'></label>'
}
function edit(j){
 const r=s.rows[j]||cue('','',5,0,'',2),past=j<s.i,add=j===s.rows.length
 dialog(add?'Add cue':'Edit cue',field('Cue title','title',r.title)+field('Speaker or team','owner',r.owner,'text','maxlength="80"')+
 '<label>Category<select name="kind">'+names.map((n,k)=>'<option value="'+k+'" '+(r.kind===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
 (past?'<p>Completed cue timing is locked.</p>':'<div class="pair">'+field('Duration (min)','length',r.len/60,'number','required min="0.016666" max="720" step="any"')+field('Minimum (min)','floor',r.floor/60,'number','required min="0.016666" max="720" step="any"')+'</div><p>Set both times equal to protect this cue from automatic cuts.</p>')+
 '<label>Presenter notes<textarea name="script" rows="5">'+esc(r.script)+'</textarea></label><div class="actions">'+
 (!add&&j>s.i?btn('up'+j,'ArrowUp','','','Move earlier'):'')+(!add&&j>=s.i&&j<s.rows.length-1?btn('down'+j,'ArrowDown','','','Move later'):'')+
 (!add&&!past&&s.rows.length>1?btn('delete'+j,'Trash2','Remove','danger'):'')+'</div>',add?'Add cue':'Save changes',d=>{
 if(!d.title.trim())return $('title').focus()
 const len=past?r.len:Math.round(d.length*60),floor=past?r.floor:Math.round(d.floor*60)
 if(floor>len)return alert('Minimum exceeds duration.')
 commit(()=>{s.rows[j]={...r,title:d.title.trim(),owner:d.owner,kind:+d.kind,script:d.script,len,floor,base:len===r.len?r.base:len}
 if(add&&s.i===j){s.elapsed=0;s.since=null}})
 })
}
function delay(){
 dialog('Simulate delay',field('Additional delay (minutes)','extra',schedule(s).diff>0?0:17,'number','required min="0" max="1440"')+'<div id="plan"></div>'+btn('record','Clock3','Record without cuts'),'Apply recovery',()=>applyDelay(true))
 $('extra').oninput=preview;preview()
}
function preview(){
 const n=+$('extra').value*60,p=schedule(s,n),a=recover(s,n)
 $('plan').innerHTML='<p>Delay before the current cue moves the projected finish to <b>'+time(p.end)+'</b> ('+status(p.diff)+').</p><h3>Suggested cuts</h3>'+a.cuts.map(({j,cut})=>'<div class="cut">'+esc(s.rows[j].title)+'<b>'+mins(s.rows[j].len)+' → '+mins(s.rows[j].len-cut)+'</b></div>').join('')+
 (!a.cuts.length?'<p>No eligible cuts needed or available.</p>':'')+'<p>After recovery <b>'+time(p.end-Math.max(0,p.diff)+a.left)+'</b> · '+status(Math.min(0,p.diff)+a.left)+'</p><small>Only upcoming cues can be shortened. Breaks go first. The live clock keeps running.</small>'
}
function applyDelay(cut){
 if(!$('form').reportValidity())return
 commit(()=>{s.rows[s.i].gap+=+$('extra').value*60
 if(cut)recover(s).cuts.forEach(({j,cut})=>s.rows[j].len-=cut)})
}
function exportFile(name,content){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function importFile(file){
 if(!file)return
 file.text().then(raw=>{
 const v=JSON.parse(raw),num=n=>Number.isSafeInteger(n)&&n>=0&&n<1e10,str=x=>typeof x==='string'
 if(!(str(v.name)&&num(v.start)&&v.start<86400&&num(v.elapsed)&&num(v.i)&&Array.isArray(v.rows)&&v.rows.length&&v.rows.length>=v.i&&v.rows.every((r,j)=>[r.title,r.owner,r.script].every(str)&&[r.len,r.base,r.floor,r.gap,r.kind].every(num)&&r.kind<4&&r.base>=r.len&&r.len>=r.floor&&r.floor>0&&(j<v.i?num(r.actual):r.actual===null))))throw Error()
 commit(()=>{s=v;s.since=null;view=0})
 }).catch(()=>alert('Select a valid OnCue event backup.'))
}
function action(cmd){
 const j=Number(cmd.match(/\d+$/)?.[0]),r=s.rows[s.i]
 if(cmd.startsWith('view')){view=j;render();window.scrollTo(0,0);return}
 if(cmd.startsWith('edit'))return edit(j)
 if(cmd.startsWith('delete'))return commit(()=>{const gap=s.rows[j].gap;s.rows.splice(j,1);if(s.rows[j])s.rows[j].gap+=gap;if(j===s.i){s.elapsed=0;s.since=null}})
 if(/^up\d|^down\d/.test(cmd)){
 const k=j+(cmd.startsWith('up')?-1:1)
 if(Math.min(j,k)===s.i&&(s.since||elapsed(s)||r.gap))return alert('Pause and restart the event before moving a cue that has already started.')
 return commit(()=>{[s.rows[k],s.rows[j]]=[s.rows[j],s.rows[k]]})
 }
 switch(cmd){
 case 'close':modal.close();break
 case 'add':edit(s.rows.length);break
 case 'delay':delay();break
 case 'record':applyDelay(false);break
 case 'undo':if(undo){s=undo;undo=null;save();render()}break
 case 'toggle':if(r){s.elapsed=elapsed(s);s.since=s.since?null:Date.now();save();render()}break
 case 'next':if(r)commit(()=>{r.actual=elapsed(s);s.i++;s.elapsed=0;s.since=s.rows[s.i]?Date.now():null;if(!s.since)view=2});break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.();break
 case 'smaller':case 'bigger':zoom=Math.min(2.4,Math.max(.7,zoom+(cmd==='bigger'?.15:-.15)));render();break
 case 'menu':dialog('Event options','<div class="menu">'+btn('new','FilePlus2','New event')+btn('settings','Settings','Edit event')+btn('reset','RotateCcw','Restart from first cue')+btn('demo','AudioLines','Load sample event')+btn('export','Download','Export event backup')+btn('import','Upload','Import backup')+'<input hidden id="file" type="file" accept=".json"></div><p>Saved in this browser. Export before replacing an event. Imported events open paused.</p><small>Space toggles the timer. Press N for the next cue.</small>');$('file').onchange=e=>importFile(e.target.files[0]);break
 case 'import':$('file').click();break
 case 'export':exportFile('OnCue.json',JSON.stringify({...s,elapsed:elapsed(s),since:null},null,2));break
 case 'csv':exportFile('OnCue.csv','Cue,Original seconds,Adjusted seconds,Delay seconds,Actual seconds,Variance seconds\r\n'+s.rows.map((v,i)=>{
 const t=v.actual??(i===s.i?elapsed(s):null)
 return ['"'+(/^[=+@\-\s]/.test(v.title)?"'":'')+v.title.replaceAll('"','""')+'"',v.base,v.len,v.gap,t,t===null?'':t-v.len].join(',')
 }).join('\r\n'));break
 case 'settings':case 'new':{
 const fresh=cmd==='new'
 dialog(fresh?'New event':'Edit event',field('Event name','title',fresh?'':s.name)+field('Scheduled start','start',fresh?'09:00':time(s.start),'time','required')+'<p>Times follow the event clock. Pausing freezes the show. Record any real delay separately.</p>',fresh?'Replace current event':'Save changes',d=>{
 if(!d.title.trim())return
 commit(()=>{if(fresh){view=0;s={rows:[cue('Welcome address','Host',5,0,'',3)],i:0,elapsed:0,since:null}}
 s.name=d.title.trim();s.demo=false;s.start=d.start.split(':').reduce((n,x)=>60*n+Number(x),0)*60})
 });break}
 case 'demo':case 'reset':dialog(cmd==='demo'?'Load sample event?':'Restart event?','<p>'+(cmd==='demo'?'Replace your current event with Signal Summit 2026.':'Clear actual timings, delays and cuts. Keep your cue list and notes.')+'</p>','Continue',()=>commit(()=>{view=0;if(cmd==='demo')s=example();else{s.i=0;s.elapsed=0;s.since=null;s.rows.forEach(v=>{v.actual=null;v.len=v.base;v.gap=0})}}));break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)action(b.dataset.do)})
document.addEventListener('keydown',e=>{if(modal.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();action('toggle')}
 if(e.key.toLowerCase()==='n')action('next')
})
save();render();setInterval(()=>{tick();if($('extra')&&modal.open)preview()},500)


