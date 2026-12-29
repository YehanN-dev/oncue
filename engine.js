function cue(title,owner,min,kind,script,floor=min){
 return {title,owner,base:min*60,len:min*60,floor:floor*60,kind,script,gap:0,actual:null}
}
function example(){
 const rows=[
 cue('Doors open & registration','Front of house',15,3,'Open the doors. Direct guests to the registration desks and make sure the centre aisle stays clear.',5),
 cue('Opening film','AV team',5,1,'House lights down. Roll the opening film. Hold the final frame.'),
 cue('Welcome address','Yehan Namarathna',10,0,'Good morning, everyone, and welcome to Signal Summit 2026. Take a moment to look around. Somewhere in this room is a person who sees your biggest challenge from a completely different angle.',5),
 cue('Opening keynote','Dr. Maya Silva',20,0,'What happens when the tools we build start making decisions for us?\n\nTo open that conversation, please join me in welcoming Dr. Maya Silva to the stage.','20'),
 cue('The future of AI','Panel discussion',30,2,'Invite our panellists to take their seats. Start with one question. Where would you draw the line between advice and a decision?',20),
 cue('Coffee break','Guest services',20,3,'Coffee is served in the foyer. Please keep your badges with you. We will see you back here shortly.',8),
 cue('Product showcase','Arjun Perera',15,1,'Switch to the demo laptop. Invite Arjun on stage and confirm the confidence monitor is live.',10),
 cue('Audience Q&A','Yehan Namarathna',15,2,'Please raise your hand and wait for a microphone. Let us start with the front row.',5),
 cue('Closing remarks','Yehan Namarathna',5,0,'Thank you for bringing your questions, your curiosity and your time. Have a safe journey home.',3)]
 rows.slice(0,3).forEach(r=>r.actual=r.len)
 return {name:'Signal Summit 2026',start:9*3600,rows,i:3,elapsed:437,since:Date.now(),demo:true}
}
function elapsed(s,now=Date.now()){return s.elapsed+(s.since?Math.max(0,Math.floor((now-s.since)/1000)):0)}
function schedule(s,extra=0,now=Date.now()){
 let planned=s.start,end=s.start
 const slots=s.rows.map((r,j)=>{
  planned+=r.base
  end+=r.gap+(j===s.i?extra:0)
  const start=end
  end+=r.actual??(j===s.i?Math.max(r.len,elapsed(s,now)):r.len)
  return start
 })
 return {slots,end,planned,diff:end-planned}
}
// Preserve protected cues and favour cuts to breaks, then discussion, then other cues.
function recover(s,extra=0){
 let left=Math.max(0,schedule(s,extra).diff)
 const cuts=[]
 for(const k of [3,2,1,0])s.rows.forEach((r,j)=>{
  if(j>s.i&&r.kind===k&&left>0){
   const cut=Math.min(left,r.len-r.floor)
   if(cut>0){cuts.push({j,cut});left-=cut}
  }
 })
 return {cuts,left}
}
if(typeof module!=='undefined')module.exports={cue,example,elapsed,schedule,recover}
