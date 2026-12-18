const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.context().setOffline(true)
 await p.goto('file://'+__dirname+'/../Moonwake.html?capture')
 await p.waitForSelector('#start:enabled')
 await p.click('#skin');assert.match(await p.innerText('#skin'),/5 GIFTS/)
 // Simulate a returning player with both unlocks in isolated storage.
 await p.evaluate(()=>{localStorage.winterGold='true';localStorage.winterIce='true'})
 for(let i=0;i<3;i++){
 await p.click('#skin')
 let s=await p.evaluate(()=>tick(0));assert.equal(s.skin,(i+1)%3)
 await p.screenshot({path:'preview/paint'+s.skin+'.jpg'})
 }
 assert.deepEqual(errors,[])
 console.log('Locked / gold / aurora / ruby',errors)
 }finally{await b.close()}
})()
