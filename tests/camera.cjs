const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  let errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-160))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await p.context().setOffline(true)
  await p.goto('file://'+__dirname+'/../Moonwake.html?capture')
  await p.waitForSelector('#start:enabled')
  await p.screenshot({path:'preview/phone-title.jpg'})
  await p.tap('#start')
  const run=(n=1)=>p.evaluate(n=>{let s;while(n--)s=tick(1/15);return s},n)
  await p.keyboard.down('v')
  assert.equal((await run(2)).watching,false)
  const cd=await p.context().newCDPSession(p)
  for(let [type,x] of [['touchStart',190],['touchMove',85]])await cd.send('Input.dispatchTouchEvent',{type,touchPoints:[{x,y:400}]})
  await run(56)
  await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await p.tap('#drop')
  let s=await run(25)
  assert.equal(s.watching,true);assert.equal(s.points,150)
  await p.screenshot({path:'preview/phone-neighbors.jpg'})
  await p.keyboard.up('v')
  assert.equal((await run()).watching,false)
  await p.keyboard.down('v');assert((await run()).watching)
  await p.tap('#undo');s=await run();assert(!s.watching&&s.reverse>0)
  await p.keyboard.up('v')
  await run(30)
  s=await p.evaluate(()=>{
   const canvas=document.querySelector('canvas')
   canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:1,clientY:150,bubbles:true}))
   let s=tick(0),saw=false
   for(let j=0;j<980;j++){
    const i=s.idx,dist=64+i*84-s.d
    const x=[-7,8,5,-9,7,-6,9,-7][i]||0
    window.dispatchEvent(new PointerEvent('pointermove',{clientX:(x/25+.5)*innerWidth,clientY:150}))
    if(dist<19.5&&i<8)window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
    s=tick(1/15)
    if(s.cutaway&&s.d>658)return s
   }
   return s
  })
  assert(s.cutaway);assert.equal(s.hits,8);await p.screenshot({path:'preview/phone-holly.jpg'})
  s=await run(155);assert.equal(s.state,'end')
  assert.deepEqual(errors,[])
  console.log('Portrait touch, V conditional framing and release, rewind during V, 8 homes, Holly cutaway, finale passed offline.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
