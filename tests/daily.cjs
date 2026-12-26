const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,timezoneId:'America/New_York'})
  await p.context().setOffline(true)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.clock.setFixedTime(new Date('2026-12-30T23:59:59Z'))
  await p.goto(pathToFileURL(__dirname+'/../Moonwake.html').href+'?capture')
  await p.tap('#sound')
  await p.clock.setFixedTime(new Date('2026-12-31T23:59:59Z'))
  await p.tap('#mode')
  const preview=await p.textContent('#story')
  await p.evaluate(()=>{
   for(const [day,score] of [['2026-12-30',11111],['2026-12-31',22222],['2027-01-01',33333]]){
    localStorage.setItem('wake3-Daily'+day,JSON.stringify({score,track:[]}))
   }
  })
  const run=n=>p.evaluate(n=>{let result;while(n--)result=tick(1/15);return result.state},n)
  await p.tap('#start')
  assert.equal(await run(15),'run')
  await p.keyboard.press('p')
  await p.clock.setFixedTime(new Date('2027-01-01T00:00:01Z'))
  await p.tap('#start')
  assert.equal(await run(1000),'end')
  const first=await p.textContent('#story')
  await p.tap('#start')
  assert.equal(await run(1000),'end')
  const replay=await p.textContent('#story')
  console.log({preview,first,replay})
  assert.match(preview,/2026-12-31 UTC/)
  assert.match(first,/Best 22222/)
  assert.match(replay,/Best 33333/)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
