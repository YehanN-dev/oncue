const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const page=await b.newPage({viewport:{width:1366,height:900},deviceScaleFactor:.75})
page.on('pageerror',console.error);page.setDefaultTimeout(12000)
await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
await page.screenshot({path:'screen.png'})
const click=k=>page.click('[data-do="'+k+'"]'),submit=()=>page.click('.submit'),get=e=>page.evaluate(e)
await click('toggle');await click('delay');await submit()
assert.equal(await get('schedule(s).diff'),0)
await click('next');await click('undo');await click('view1');await click('bigger');await click('view2');await click('view0')
await click('add');await page.fill('#title','Test');await submit()
await page.reload();assert.equal(await get('s.rows.length'),10)
await click('menu');await click('new');await page.fill('#title','Rehearsal');await submit()
await click('toggle');await click('next');assert.equal(await get('view'),2)
await click('menu');await click('demo');await submit()
for(const width of [320,390,768,840,1024,1440]){
 await page.setViewportSize({width,height:840})
 for(const j of [0,1,2]){await click('view'+j);assert.ok(await get('document.body.scrollWidth<=innerWidth'),width+' view '+j)}
}
console.log('OK')
}finally{await b.close()}
})()

