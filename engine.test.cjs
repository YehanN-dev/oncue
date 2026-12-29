const {test}=require('node:test'),assert=require('node:assert/strict')
const {example,recover,schedule,elapsed}=require('./engine')
test('17 minute simulation leaves keynote intact',()=>{
 const s=example(),a=recover(s,1020)
 assert.deepEqual(a,{cuts:[{j:5,cut:720},{j:4,cut:300}],left:0})
 assert.equal(schedule(s).diff,0)
})
test('partial recovery respects all floors',()=>{
 const s=example()
 s.rows[4].floor=s.rows[4].len
 const a=recover(s,3600)
 assert.ok(a.left>0)
 for(const {j,cut} of a.cuts){
 assert.ok(j>s.i&&j!==4)
 assert.ok(s.rows[j].len-cut>=s.rows[j].floor)
 }
 assert.equal(a.left+a.cuts.reduce((v,c)=>v+c.cut,0),3600)
})
test('overruns move later cues, paused timer stays put',()=>{
 const s=example(),t=s.since+800000
 assert.equal(schedule(s,0,t).diff,37)
 s.since=null
 assert.equal(elapsed(s,t),437)
 s.rows[0].actual-=60
 assert.equal(schedule(s).diff,-60)
 assert.deepEqual(recover(s,60).cuts,[])
})
test('applied cuts are not counted twice',()=>{
 const s=example()
 s.rows[s.i].gap=1020
 for(const {j,cut} of recover(s).cuts)s.rows[j].len-=cut
 assert.equal(schedule(s).diff,0)
 assert.deepEqual(recover(s).cuts,[])
})
