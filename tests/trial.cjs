const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict'),{spawn}=require('child_process'),{once}=require('events')
const movie=process.argv.includes('film'),fps=movie?30:12
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
 try{
 let p=await b.newPage({viewport:{width:movie?1280:896,height:movie?720:504}})
 let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-200))})
 await p.addInitScript(()=>{window.events=[];let f=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){events.push([window.frameIndex||0,Object.keys(window.files).find(n=>window.files[n]===this.src)]);return f.call(this)}})
 await p.context().setOffline(true);await p.goto('file://'+__dirname+'/../Moonwake.html?capture');await p.waitForFunction(()=>!!window.tick)
 const film=movie&&spawn('ffmpeg','-loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i pipe:0 -c:v libx264 -preset veryfast -threads 4 -crf 19 -pix_fmt yuv420p -movflags +faststart preview/visual.mp4'.split(' '),{stdio:['pipe','inherit','inherit']})
 let frames=0
 async function snap(){
 if(movie){if(!film.stdin.write(await p.screenshot({type:'jpeg',quality:92})))await once(film.stdin,'drain');frames++}
 }
 for(let i=0;movie&&i<45;i++){await p.evaluate(()=>tick(1/30));await snap()}
 await p.click('#start')
 let results=await p.evaluate(()=>{window.mark=0;window.old=-1;window.rang=-1;window.rev=false;window.was=false
 const press=(code,on=true)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
 const steer=()=>document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:1,clientY:200}))
 steer()
 window.step=(fps,frame)=>{
 window.frameIndex=frame;let {d,idx:i,reverse}=cur
 if(!reverse&&cur.state==='run'){
 if(was){steer();old=-1;was=false}
 if(!rev&&d>63){press('KeyR');rev=was=true;window.rframe=frame}
 else{
 let dist=64+i*84-d,goal=(dist>=52&&i>0&&i<8?[4,-4,-5,4,-4,5,4][i-1]:[-7,8,5,-9,7,-6,9,-7][i])||0
 if(i===0&&!rev)goal=2
 dispatchEvent(new PointerEvent('pointermove',{clientX:(goal/25+.5)*innerWidth,clientY:200}))
 press('KeyC',d<19||d>350&&d<368)
 press('KeyV',d>57&&d<75||d>224&&d<241)
 if(dist<19.6&&i<8&&i!==old&&rev){press('Space');old=i}
 if(dist<61&&dist>52&&i>0&&i<8&&rang!==i){press('Space');rang=i}
 }}
 return window.cur=tick(1/fps)
 };return window.cur=tick(0)})
 let seen=new Set()
 for(let i=0;i<fps*77;i++){
 results=await p.evaluate(([fps,n])=>step(fps,n),[fps,frames])
 if(i%(10*fps)===0)console.log(i,results.state,results.points,results.d)
 if(!movie)for(let n of [46,60,63,70,91,230,210,263,400,571,642,647,651,657,661,671,687,696])if(Math.abs(results.d-n)<.55&&!seen.has(n+(results.reverse?'r':''))){let key=n+(results.reverse?'r':'');seen.add(key);await p.screenshot({path:'preview/q'+key+'.jpg'})}
 if(!movie&&results.state==='finale'&&i%fps===0)await p.screenshot({path:'preview/end'+Math.round(i/fps)+'.jpg'})
 await snap()
 if(results.state==='end')break
 }
 console.log(results,errors.slice(0,4))
 await p.screenshot({path:'preview/result.jpg'})
 if(movie){for(let i=0;i<70;i++)await snap();film.stdin.end();await once(film,'exit');fs.writeFileSync('preview/events.json',JSON.stringify(await p.evaluate(()=>({events,rframe}))))}
 assert.equal(results.state,'end');assert.equal(results.hits,8);assert.equal(results.bells,7);assert.equal(results.points,2705);assert.equal(results.restored,8);assert.deepEqual(errors,[])
 const download=p.waitForEvent('download');await p.click('#share');await (await download).saveAs('preview/card.png')
 await p.click('#start');let ghost=await p.evaluate(()=>tick(.2));assert(ghost.ghost>0);assert.equal(ghost.points,0);assert.equal(ghost.restored,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
