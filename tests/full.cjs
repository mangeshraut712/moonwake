const {chromium}=require('playwright-core')
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{let p=await b.newPage({viewport:{width:1280,height:720}})
await p.addInitScript(()=>{
window.longs=[];new PerformanceObserver(l=>{for(let e of l.getEntries())longs.push([e.startTime,e.duration])}).observe({type:'longtask'});let native=window.requestAnimationFrame.bind(window),gl,draws=0,tri=0;window.raw=native;window.times=[];window.gtimes=[];let ext,queue=[]
let proto=WebGL2RenderingContext.prototype
for(let k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){let f=proto[k];proto[k]=function(...a){gl=this;draws++;if(a[0]===4)tri+=(k.includes('Elements')?a[1]:a[2])*(k.includes('Instanced')?a.at(-1):1)/3;return f.apply(this,a)}}
window.requestAnimationFrame=cb=>native(t=>{if(gl&&!ext)ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
let q
if(ext){
 if(gl.getParameter(ext.GPU_DISJOINT_EXT)){queue=[];gtimes.length=0}
 while(queue.length&&gl.getQueryParameter(queue[0],gl.QUERY_RESULT_AVAILABLE)){
 let old=queue.shift();gtimes.push(gl.getQueryParameter(old,gl.QUERY_RESULT)/1e6);gl.deleteQuery(old)}
 q=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
}
let s=performance.now();draws=tri=0;cb(t);let cpu=performance.now()-s;if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);queue.push(q)}if(draws)times.push([t,cpu,draws,tri])})
})
await p.goto('file://'+(process.argv[2]||__dirname+'/../Moonwake.html'))
await p.waitForSelector('#start:enabled');await p.evaluate(()=>{
let old=-1,rang=-1
window.drive=()=>{
const d=parseFloat(document.querySelector('#bar').style.width)*6.96
const i=Math.floor((d+19.5-64)/84)+1
const dist=64+i*84-d
window.dispatchEvent(new KeyboardEvent((d>57&&d<75)||(d>224&&d<241)?'keydown':'keyup',{code:'KeyV'}))
let goal=(dist>=52&&i>0&&i<8?[4,-4,-5,4,-4,5,4][i-1]:[-7,8,5,-9,7,-6,9,-7][i])||0
window.dispatchEvent(new PointerEvent('pointermove',{clientX:(goal/25+.5)*innerWidth}))
const fire=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
if(i>old){if(i>0)fire();old=i}
if(dist<61&&dist>52&&i>0&&i<8&&rang!==i){fire();rang=i}
}
})
await p.click('#start')
console.log(await p.evaluate(async()=>{let gl=document.querySelector('canvas').getContext('webgl2');let canvas=document.querySelector('canvas')
canvas.dispatchEvent(new PointerEvent('pointerdown',{clientX:120,bubbles:true}))
times.length=0;gtimes.length=0
await new Promise(resolve=>{const go=()=>{if(!document.querySelector('main').hidden||times.length>5000)return resolve();drive();raw(go)};go()})
let arr=times.slice(1).map(([t,...x],i)=>[t-times[i][0],...x])
return {slowFrames:arr.flatMap((r,i)=>r[0]>25?[[i,...r,times[i][1],times[i][0]]]:[]).slice(0,8),longs:longs.slice(-8),result:document.querySelector('#kicker').innerText,frames:arr.length,over25:arr.filter(r=>r[0]>25).length,worst:Math.max(...arr.map(r=>r[0])),gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),samples:gtimes.length,gpuMs:[.5,.95].map(x=>gtimes.sort((a,b)=>a-b)[Math.floor(gtimes.length*x)]),fps:arr.length*1000/(times.at(-1)[0]-times[0][0]),stats:['interval','cpu','draws','tri'].map((k,i)=>{let a=arr.map(r=>r[i]).sort((a,b)=>a-b);return [k,a[Math.floor(a.length*.5)],a[Math.floor(a.length*.95)]]})}}))
}finally{await b.close()}})()
