const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
for(const mobile of [true,false]){
 let p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.context().setOffline(true)
 await p.goto('file://'+__dirname+'/../Moonwake.html?capture')
 await p.waitForFunction(()=>typeof tick==='function')
 let click=s=>mobile?p.tap(s):p.click(s)
 await click('#sound');assert.match(await p.textContent('#sound'),/off/)
 await click('#start')
 let frames=n=>p.evaluate(n=>{let s;while(n--)s=tick(1/30);return s},n)
 await click('#drop');let early=await frames(3);assert.equal(early.hits,0);assert.equal(await p.textContent('#note'),'Wait for gold')
 await click('#pause');assert.equal((await frames(4)).d,early.d);await click('#start')
 let c=await p.context().newCDPSession(p)
 if(mobile){for(let [type,x] of [['touchStart',200],['touchMove',85]])await c.send('Input.dispatchTouchEvent',{type,touchPoints:[{x,y:400}]})}
 else await p.keyboard.down('ArrowLeft')
 await frames(16)
 if(!mobile)await p.keyboard.up('ArrowLeft')
 let lined=await frames(96)
 if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.ok(lined.lane< -5)
 await click('#drop');let shot=await frames(38);assert.equal(shot.points,150)
 if(mobile){
 for(let [type,x] of [['touchStart',195],['touchMove',257]])await c.send('Input.dispatchTouchEvent',{type,touchPoints:[{x,y:410}]})
 }else await p.keyboard.down('d')
 await frames(25)
 if(!mobile)await p.keyboard.up('d')
 await frames(45)
 if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.match(await p.innerText('#drop'),/RING BELL/)
 await click('#drop');await frames(2);await click('#drop')
 let gate=await frames(28);assert.equal(gate.points,325)
 let end=await frames(1750);assert.equal(end.hits,1);assert.equal(end.state,'end')
 await click('#start');let reset=await frames(1);assert.equal(reset.points,0);assert.equal(reset.hits,0)
 assert.deepEqual(errors,[])
 console.log(mobile?'touch':'keyboard','offline, mute, early drop, pause, resume, aim, hit, bell timing, repeated tap, miss, restart passed')
 await p.close()
}
}finally{await b.close()}
})()
