import {populate,animateNeighbors,reflections} from './neighbors.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),{sin,cos,PI,abs,min,max,exp}=Math,V=T.Vector3,C=T.Color,group=()=>new T.Group(),clamp=T.MathUtils.clamp
let seed=2317
const rnd=()=>((seed=seed*16807%2147483647)/2147483647),rand=(a,b)=>a+rnd()*(b-a),pick=a=>a[Math.floor(rnd()*a.length)]
const scene=new T.Scene,cam=new T.PerspectiveCamera(57,1,.15,900),canvas=document.querySelector('canvas'),small=matchMedia('(pointer:coarse)').matches
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14
function size(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?76:54;cam.updateProjectionMatrix()
 renderer.setPixelRatio(min(devicePixelRatio,Math.sqrt((small?950000:2150000)/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
}
size();onresize=size
scene.fog=new T.FogExp2(0x384e7b,.00965)
scene.background=new C(0x7387af)
function light(c,p,x,y,z){let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l);return l}
scene.add(new T.HemisphereLight(0x9fc6ff,0x7b6385,1.08));const moon=light(0xb6dbff,2.14,28,39,-38);light(0xffac70,.68,-12,8,9)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
moon.castShadow=true;moon.shadow.mapSize.setScalar(small?1024:2048)
Object.assign(moon.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:153})
moon.shadow.camera.updateProjectionMatrix();moon.shadow.bias=-.00032;moon.shadow.normalBias=.052;moon.shadow.radius=2
scene.add(moon.target)
const sky=new T.Mesh(new T.SphereGeometry(655,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{lightLevel:{value:1},clock:{value:0}},vertexShader:`
varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 v;uniform float clock,lightLevel;
float hash(vec2 p){return fract(sin(dot(p,vec2(17.27,81.19)))*2979.21);}
void main(){
 vec3 d=normalize(v);float h=max(d.y,0.);vec2 uv=d.xy/(.3+abs(d.z));
 vec3 c=mix(vec3(.112,.122,.29),vec3(.006,.014,.066),1.-exp(-h*7.));
 float a=atan(d.x,d.z),t=clock*.08;
 float wave=.20+.095*sin(a*5.+t)+.047*sin(a*13.+t*.81);
 float f=h-wave;
 c+=lightLevel*mix(vec3(.015,.49,.39),vec3(.22,.04,.39),smoothstep(0.,.3,f))*smoothstep(-.05,.06,f)*exp(-abs(f)*7.)*(.65+.16*sin(a*72.+t)+.08*cos(a*148.-t));
 vec2 g=uv*105.;float s=hash(floor(g));c+=step(.953,s)*smoothstep(.106,.001,length(fract(g)-.5))*h*(1.6+sin(clock+s*227.));
 float m=length(d-normalize(vec3(.32,.235,-1.)));
 c+=vec3(.88,.79,.6)*(.022/(.025+m*m*8.)+3.*smoothstep(.055,.053,m));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}))
scene.add(sky);sky.renderOrder=100
const path=d=>16*sin(d/60)+9*sin(d/36),slope=d=>(path(d+.1)-path(d-.1))*5,level=d=>{let base=13.6+1.25*sin(d*.042),q=homes.findIndex(h=>d>=h.d+8&&d<h.d+56);return q<0||q===7?base:base+([7.4,5.2,10,5.4,8,5.2,7.8][q]-base)*sin(PI*(d-homes[q].d-8)/48)**2}
const homes=[-7,8,5,-9,7,-6,9,-7].map((offset,i)=>{let d=64+84*i;return {d,x:path(d)+offset,y:9.55,offset,name:['The Toymaker','Juniper Inn','The Post Office','Winter Bakery','The Bell Keeper','The Observatory','Evergreen Lodge','Holly’s House'][i]}})
const asset=n=>window.files?.[n]||'assets/'+n,loader=new T.TextureLoader(),gltf=new GLTFLoader()
const mats={},geom={cube:new T.BoxGeometry(),dot:new T.SphereGeometry(.5,6,4),pole:new T.CylinderGeometry(.5,.5,1,8),tip:new T.ConeGeometry(.5,1,9),spire:new T.ConeGeometry(.5,1,4,1,false,PI/4),round:new RoundedBoxGeometry(1,1,1,1,.075)}
function surface(n,c,lit=false){mats[n]=lit?new T.MeshBasicMaterial({color:new C(c).multiplyScalar(lit)}):new T.MeshStandardMaterial({color:c})}
for(let [n,c] of Object.entries({ink:0x18132a,timber:0x572825,gold:0xe19130,spruce:0x0a373e,needle:0x145452,red:0xbc1124,ice:0xbaddff,snow:0xf8fbff}))surface(n,c)
surface('lamp',0xff7718,4);surface('star',0xffc051,4);surface('berry',0xff1d0c,3);surface('jade',0x18ffbd,2)
const radial=document.createElement('canvas');radial.width=radial.height=128
const ctx=radial.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
for(let [p,a] of [[0,1],[.09,.56],[.24,.25],[.52,.085],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const bloom=new T.CanvasTexture(radial)
for(let [n,c,a] of [['halo',0xff6d12,.98],['mist',0xd2dbff,.25],['shine',0xffb347,.9]])mats[n]=new T.MeshBasicMaterial({map:bloom,color:c,transparent:true,depthWrite:false,opacity:a,blending:T.AdditiveBlending,side:T.DoubleSide})
geom.halo=new T.PlaneGeometry()
const chunks=[]
geom.bulb=new T.IcosahedronGeometry(.5,0)
geom.farFir=new T.ConeGeometry(.54,1,12)
const paint={}
for(let key of ['opaque','emissive'])paint[key]=key==='opaque'?new T.MeshLambertMaterial():new T.MeshBasicMaterial()

// Keep the rewind ledger separate from the reversible world, so a perfect
// delivery can fund one extra rewind but can never farm itself.
const districts=['Lantern Harbor','Gingerbread Market','Polar Railway','Clocktower Square','Crystal Forest','Star Observatory','Aurora Bridge','The Last House']
const modes=['Classic','Daily','Storm']
const utcDay=()=>new Date().toISOString().slice(0,10)
let day
let mode=0,skin=0,ghostOn=true,alt=0,climb=false,dive=false,touchY=null,tilt=0,surge=0,skim=0
let history=[],reverse=0,charges=1,earned=0,track=[],bestTrack=[],medals=[],finalTime=0,finishScore='',restored=0
let soundCtx,backward,backSource,backGain
const clockKey=()=> 'wake3-'+modes[mode]+(mode===1?day:'')
const readSave=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
const writeSave=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const wakeTime={value:0}, waves={value:new Float32Array(8)}
const field=(k)=>clamp(Math.floor((k-22)/84),0,7)
function warmth(k){
 let i=field(k),h=homes[i]
 return state==='title'?1:clamp((time-h.litAt)*2.5-abs(h.d-k)*.031,0,1)
}
function magicMaterial(mat){
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{waves,wakeTime})
  s.vertexShader='uniform float waves[8]; uniform float wakeTime; varying float heat;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  float z=-instanceMatrix[3].z;
  int j=int(clamp(floor((z-22.)/84.),0.,7.));
  float travel=length(vec2(instanceMatrix[3].x, z-64.-84.*float(j)));
  heat=smoothstep(0.,.42,wakeTime-waves[j]-travel*.023);`)
  s.fragmentShader='varying float heat;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  outgoingLight=mix(vec3(.012,.024,.057),outgoingLight,heat);
  diffuseColor.a*=mix(.08,1.,heat);
  #include <opaque_fragment>`)
 }
}
const pulse=new T.Mesh(new T.RingGeometry(.965,1,96),new T.MeshBasicMaterial({color:0xffde86,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
pulse.rotation.x=-PI/2;scene.add(pulse)
const echo=new T.InstancedMesh(geom.bulb,new T.MeshBasicMaterial({color:0x7efaff,transparent:true,opacity:.74,blending:T.AdditiveBlending,depthWrite:false}),72)
echo.frustumCulled=false;scene.add(echo)
function illuminate(){
 let latest
 restored=0;wakeTime.value=time
 for(let [i,h] of homes.entries()){
  waves.value[i]=state==='title'?-100:h.litAt
  if(h.light.visible){restored++;latest=h}
 }
 let age=latest?time-latest.litAt:99
 pulse.visible=age>=0&&age<1.6
 if(pulse.visible){pulse.position.set(latest.x,6+age*3,-latest.d);pulse.scale.setScalar(.3+age*28);pulse.material.opacity=(1-age/1.6)**2}
 let bright=state==='title'?1:restored/8
 renderer.toneMappingExposure=1.01+.13*bright
 sky.material.uniforms.lightLevel.value=.24+.85*bright+min(1,finalTime*.38)
 scene.fog.density=(mode===2?.014:.0104)-bright*.0014
 echo.count=0
 if(state==='run'&&(reverse||ghostOn&&bestTrack.length)){
  for(let i=0;i<72;i++){
   let k=d+i*.55,a=reverse?future[Math.round(k*2)]:bestTrack[Math.round(k*2)]
   if(!a)continue
   temp.position.set(path(k)+a[0],level(k)+a[1]+1.8,-k)
   temp.rotation.set(0,0,0);temp.scale.setScalar((reverse?.42:.115)*(1-i/100))
   temp.updateMatrix();echo.setMatrixAt(echo.count++,temp.matrix)
  }
  echo.instanceMatrix.needsUpdate=true
 }
}
const fireGeo=new T.BufferGeometry(),fireCoords=new Float32Array(2*72*3)
fireGeo.setAttribute('position',new T.BufferAttribute(fireCoords,3))
const fireworks=new T.Points(fireGeo,new T.PointsMaterial({color:0xffcb75,map:bloom,size:.82,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
fireworks.frustumCulled=false;scene.add(fireworks)
function replayFirework(k,t){
 let center=path(708)+(k%2?14:-14),base=(k%2)*216
 for(let j=0;j<72;j++){
  let a=2.39996*j,y=1-j/36,r=Math.sqrt(1-y*y),i=base+j*3
  fireCoords[i]=center+10*t*cos(a)*r
  fireCoords[i+1]=28+10*t*y-3*t*t
  fireCoords[i+2]=-706+10*t*sin(a)*r
 }
 fireworks.visible=true;fireGeo.attributes.position.needsUpdate=true
}
let future=[],baseOffsets
function newFlight(){
 // Keep the route, best score and share card on the same UTC day through pauses.
 day=utcDay()
 alt=tilt=surge=skim=reverse=earned=finalTime=0;climb=dive=false;touchY=null
 charges=1;track=[];history=[];medals=Array(8).fill(0)
 bestTrack=readSave(clockKey(),{}).track||[]
 baseOffsets??=tokens.map(t=>t.offset)
 let n=Number(day.replaceAll('-',''))
 tokens.forEach((t,i)=>{
  n=n*16807%2147483647
  t.offset=mode===1?Math.round((n/2147483647-.5)*12):baseOffsets[i]
  t.o.position.x=path(t.dist)+t.offset
 })
 for(let h of homes)h.litAt=1e6
 $('letter').hidden=true;$('veil').hidden=true
 if(!soundCtx&&window.AudioContext){
  soundCtx=new AudioContext()
  fetch(asset('midnight.mp3')).then(r=>r.arrayBuffer()).then(b=>soundCtx.decodeAudioData(b)).then(b=>{
   for(let i=0;i<b.numberOfChannels;i++)b.getChannelData(i).reverse()
   backward=b
  }).catch(()=>{})
 }
 soundCtx?.resume()
}
function remember(){
 while(track.length<=Math.round(d*2))track.push([+lane.toFixed(2),+alt.toFixed(2)])
 history.push({time,d,lane,v,idx,hits,points,combo,bells,alt,tilt,surge,skim,cast,side,phase,medals:medals.slice(),
  lit:homes.map(h=>h.litAt),coins:tokens.map(t=>t.o.visible?+t.rung:2),
  shot:shots.map(a=>({...a,from:a.from.clone(),position:a.p.position.clone(),scale:a.p.scale.x,rotation:a.p.rotation.clone()}))})
 while(history.length>2&&history[1].time<time-3)history.shift()
}
function rewind(){
 if(state!=='run'||cutaway||reverse||!charges||history.length<2||d<6)return
 previousReverse=time;charges--;future=track.slice();reverse=min(3,time-history[0].time)
 music.pause();stars.length=0;message=0
 for(let a of Object.values(fx))a.pause()
 if(backward&&!muted){
  backSource=soundCtx.createBufferSource();backSource.buffer=backward;backSource.playbackRate.value=1.65
  backGain=soundCtx.createGain();backGain.gain.value=.45;backSource.connect(backGain).connect(soundCtx.destination)
  backSource.start(0,max(0,backward.duration-d/11.6),reverse)
 }
 $('veil').hidden=false
}
function restore(dt){
 let goal=previousReverse=max(time-reverse,previousReverse-dt*1.65)
 while(history.length>1&&history.at(-1).time>goal+.00001)history.pop()
 let a=history.at(-1)
 reverse=max(0,reverse-(time-a.time));if(history.length===1||reverse<.001)reverse=0
 ;({time,d,lane,v,idx,hits,points,combo,bells,alt,tilt,surge,skim,cast,side,phase}=a)
 medals=a.medals.slice()
 homes.forEach((h,i)=>{h.litAt=a.lit[i];h.light.visible=h.litAt<=time})
 tokens.forEach((t,i)=>{t.o.visible=a.coins[i]!==2;t.rung=a.coins[i]===1;t.o.children[0].material=t.rung?mats.jade:mats.lamp})
 shots.forEach(s=>scene.remove(s.p));shots.length=0
 for(let b of a.shot){scene.add(b.p);b.p.position.copy(b.position);b.p.scale.setScalar(b.scale);b.p.rotation.copy(b.rotation);shots.push({...b,from:b.from.clone()})}
 track.length=Math.round(d*2)+1
 if(!reverse){
  backSource?.stop();backSource=null;$('veil').hidden=true
  left=right=climb=dive=false;drag=down=touchY=null
  music.currentTime=d/11.6;if(!muted)music.play().catch(()=>{})
  announce('A second chance')
 }
}
function fly(dt){
 // A high, narrower shortcut over a bridge bypasses the wide S turn.
 // Enter it before the hoop and level out for the next delivery.
 for(let t of tokens)if(t.o.visible&&t.dist>d&&t.dist-d<12&&alt>2.7&&abs(lane)<1.55){
  t.o.visible=false;points+=115;surge=2.4
  emit(team.position,92,3);play('bonus');announce('High pass   +115   ·   Surge')
 }

 let targetY=touchY??(climb?3.8:dive?-2.4:0)
 tilt+=((targetY-alt)*5-tilt)*(1-exp(-dt*8))
 alt=clamp(alt+tilt*dt,max(-2.4,5.15-level(d)),4)
 surge=max(0,surge-dt)
 let gust=sin(d*.114)*sin(d*.038)*(mode===2?4.5:.55)
 lane=clamp(lane+dt*gust,-10,10)
 if(dive||touchY<0){
  if(alt< -1.2&&abs(lane)>6&&d<645&&level(d)>12){
   skim+=dt
   if(skim>.55){skim=0;points+=15;announce('Rooftop skim  +15')}
  }
 }else skim=0
}
function finish(){
 let best=readSave(clockKey(),{score:0})
 if(points>best.score){best={score:points,track};writeSave(clockKey(),best)}
 if(hits>=5)writeSave('winterGold',true)
 if(hits===8)writeSave('winterIce',true)
 finishScore=hits+' / 8 homes   ·   '+points+' pts   ·   '+bells+' bells'
 $('story').textContent=(hits===8?'You brought Christmas back.':'Light all eight streets before midnight.')+'\n'+medals.map(n=>['·','✧','✦','★'][n]).join('  ')+'   ·   Best '+best.score+'\n'+(hits===8?'Aurora sleigh unlocked':hits>=5?'Gold sleigh unlocked':'Five gifts unlock the gold sleigh')
 $('controls').hidden=true;$('rewards').hidden=false
}
$('share').onclick=()=>{
 let c=document.createElement('canvas');c.width=1200;c.height=630
 let g=c.getContext('2d');renderer.render(scene,cam);g.drawImage(canvas,0,0,1200,630)
 let wash=g.createLinearGradient(0,0,0,630);wash.addColorStop(0,'#040d2580');wash.addColorStop(1,'#040d25f0');g.fillStyle=wash;g.fillRect(0,0,1200,630)
 g.fillStyle='#ffe1a1';g.font='italic 96px Georgia';g.fillText('Moonwake',72,182)
 g.font='32px Georgia';g.fillText('The Last Christmas   /   '+modes[mode]+(mode===1?'   '+day:''),78,247)
 g.fillStyle='white';g.font='50px Georgia';g.fillText(finishScore,78,435)
 g.fillStyle='#ffe1a1';g.font='34px Georgia';g.fillText(medals.map(n=>['·','✧','✦','★'][n]).join('   '),78,521)
 let a=document.createElement('a');a.download='Moonwake.png';a.href=c.toDataURL();a.click()
}
$('back').onclick=()=>location.reload()
$('ghost').onclick=()=>{ghostOn=!ghostOn;caption('ghost','Ghost · '+(ghostOn?'On':'Off'))}
$('mode').onclick=()=>{
 mode=(mode+1)%3;caption('mode',modes[mode]+' ▸')
 $('story').textContent=['Eight dark streets. One minute until midnight.\nDeliver a gift to bring each street back to life.','Daily · '+utcDay()+' UTC\nA new line of bells for everyone each day.','Storm · Crosswinds and freezing fog.\nFly low over a rooftop for extra points.'][mode]
}
$('skin').onclick=()=>{
 if(!ready)return
 if(!readSave('winterGold',false)){caption('skin','Gold · 5 gifts');return}
 skin=(skin+1)%(readSave('winterIce',false)?3:2)
 caption('skin','Sleigh · '+['Ruby','Gold','Aurora'][skin])
 torch.color.set([0xff9836,0xffbb24,0x47efee][skin])
 sledBody.getObjectByName('Coach').traverse(o=>{
  const colors=o.geometry?.getAttribute('color')
  if(!colors)return
  o.userData.stock??=colors.array.slice()
  let raw=o.userData.stock,paint=new C(skin===1?0xec9825:0x0cb9ae)
  for(let n=0;n<raw.length;n+=3){
   if(Math.abs(raw[n]-.37365)<.005&&raw[n+1]<.004&&raw[n+2]<.01){
    if(skin)paint.toArray(colors.array,n)
    else colors.setXYZ(n/3,raw[n],raw[n+1],raw[n+2])
   }
  }
  colors.needsUpdate=true
 })
}

let sledBody,cutaway=false,previousReverse=0
const clocks=[]
function festivalLights(){
 // A necklace of amber lanterns across the last bend, and silver birches.
 for(let k of [388,397,414,423,432,441])for(let side of [-1,1]){
  let x=path(k)+side*10
  put('white',x,6,-k,.37,12,.37)
  for(let i=0;i<5;i++){
   let X=x+(i%2?1:-1)*.76,Y=6+i*1.5
   put('ice',X,Y,-k,.18,2.66,.18,0,0,(i%2?-1:1)*.63)
   put('azure',2*X-x,Y+1,-k,.46,1,.46,0,0,0,'spire')
   glow(2*X-x,Y+1,-k,4,'shine')
  }
 }
 for(let k of [591,598,605,612]){
  for(let i=0;i<31;i++){
   let a=i*PI/30,X=path(k)+11*cos(a),Y=3+15*sin(a)
   put(i%2?'jade':'azure',X,Y,-k,.32,.32,.32,0,0,0,'dot')
   if(i%2===0)glow(X,Y,-k,3.7,'shine')
  }
 }
 let h=homes[7]
 // Holly’s porch, carved door, evergreen wreath and copper carriage lanterns
 for(let j=-4;j<=4;j++)put('wood',h.x+j*.137,2.24,-h.d+3.85,.132,1.92,.09)
 for(let q of [-1,1]){
  put('timber',h.x+q*.68,2.22,-h.d+3.91,.115,2.02,.14)
  let x=h.x+q*.9
  put('gold',x,2.71,-h.d+3.96,.24,.08,.24)
  put('lamp',x,2.92,-h.d+3.96,.164,.34,.18)
  put('ink',x,3.16,-h.d+3.96,.35,.17,.35,0,0,0,'spire')
  glow(x,2.91,-h.d+4.05,2.1)
 }
 put('gold',h.x+.42,2.12,-h.d+3.99,.11,.11,.11,0,0,0,'dot')
 for(let i=0;i<32;i++){
  let a=i*PI/16,x=h.x+.313*cos(a),y=2.57+.313*sin(a)
  put(i%2?'needle':'spruce',x,y,-h.d+4,.155,.227,.156,0,0,a+.42,'dot')
  if(i%3===0)put('red',x,y,-h.d+4.08,.064,.064,.064,0,0,0,'dot')
 }
 for(let q of [-1,1])put('red',h.x+.085*q,2.86,-h.d+4.12,.21,.15,.11,0,0,q*.32,'dot')
 tree(h.x-2.35,-h.d+5,3.6,true,1.29)
 for(let i=0;i<18;i++){
  let a=i*2.4
  put('lamp',h.x-2.35+(.96-i*.045)*cos(a),2+i*.13,-h.d+5+(.96-i*.045)*sin(a),.13,.13,.13,0,0,0,'dot')
 }
 for(let k of [678,701,726,744])for(let side of [-1,1]){
  lodge(path(k)+side*35,-k,10,8,'wood')
  lodge(path(k)+side*47,-k-5,9,10,'brick')
 }
 for(let k=660;k<736;k+=4)for(let side of [-1,1]){
  let x=path(k)+side*(25+4*sin(k/17))
  put('lamp',x,6,-k,.48,.62,.5);glow(x,6,-k,8)
 }
}
function sparkFlower(center,spread,id){
 let palette=[new C(6,1,.12),new C(.14,5,3),new C(4,1,5),new C(6,4,.5)]
 for(let i=0;i<112;i++){
  let a=2.39996*i,y=1-i/56,r=Math.sqrt(1-y*y),speed=spread*(1+.13*sin(31*i))
  stars.push({v:center.clone(),u:new V(r*cos(a),y,r*sin(a)).multiplyScalar(speed),t:1.5,c:palette[id%4]})
 }
}

magicMaterial(paint.emissive)
for(let name of ['halo','shine']){
 paint[name]=mats[name].clone()
 magicMaterial(paint[name])
}
const temp=new T.Object3D(),batches=new Map()
function put(m,x,y,z,w,h,l,rx=0,ry=0,rz=0,g='cube'){
 if(g==='dot'&&w<.45)g='bulb'
 if(g==='branch'){
 let r=abs(x-path(-z))
 if(r>30)g='farFir'
 else if(r<25&&h>.88)g=m==='snow'?'powder':'needles'
 }
 let id=(mats[m].transparent||mats[m].map?m:mats[m].isMeshBasicMaterial?'emissive':'opaque')+' '+g+' '+Math.floor(-z/47)
 if(!batches.has(id))batches.set(id,[])
 temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');temp.scale.set(w,h,l);temp.updateMatrix()
 batches.get(id).push([temp.matrix.clone(),mats[m].color])
}
const glow=(x,y,z,s,m='halo',r=0)=>put(m,x,y,z,s,s,1,r,0,0,'halo')
function flush(){
 for(let [id,list] of batches){
 let [m,g]=id.split(' '),mesh=new T.InstancedMesh(geom[g],paint[m]||mats[m],list.length)
 list.forEach(([v,c],i)=>{mesh.setMatrixAt(i,v);if(m==="opaque"||m==="emissive")mesh.setColorAt(i,c)})
 mesh.receiveShadow=!(g==="halo"||g==="bulb"||m==="emissive")
 mesh.matrixAutoUpdate=false;scene.add(mesh);chunks.push([mesh,Number(id.split(" ")[2])*47,g])
 }batches.clear()
}
function branch(){
 const g=new T.BufferGeometry,verts=[],faces=[]
 for(let j=0;j<=3;j++)for(let i=0;i<36;i++){
 let a=PI*i/18,k=cos(a*9),r=[.47,.36,.153,.002][j]*(1+.127*k+.066*sin(a*7))
 verts.push(r*sin(a),[-.425,-.196,.083,.5][j]-(3-j)*(.028*k+.017*sin(5*a)),r*cos(a))
 if(j){let p=j*36+i,q=j*36+(i+1)%36;faces.push(p-36,q-36,p,q-36,q,p)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals();return g
}
geom.branch=branch()
function conifer(snowy){
 const g=new T.BufferGeometry,verts=[],faces=[]
 for(let j=0;j<11;j++){
 let a=j*2*PI/11,l=.47+.051*sin(j*17.38),v=.077*cos(j*6.9),base=verts.length/3
 for(let k=0;k<5;k++)for(let i=-2;i<=2;i++){
 let u=k/4,s=i*.5
 let r=.012+u*l*(1-.179*abs(s)+.09*sin(7*i+4*j+3*k)*abs(s))*(snowy?.936:1)
 let width=(.017+.127*sin(u*2.41))*s*(snowy?.93:1)
 let y=.38-.96*u+.19*u*u+v*u-.135*s*s+.042*cos(4*k+3*j)*s+.038*sin(4*j+5*k)
 verts.push(r*sin(a)+width*cos(a),y,r*cos(a)-width*sin(a))
 if(i<2&&k<4){let f=base+k*5+i+2;faces.push(f,f+5,f+1,f+1,f+5,f+6)}
 }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals()
 return g
}
geom.needles=conifer(false);geom.powder=conifer(true)
function banks(){
 const keep=seed
 for(let k=-35;k<755;k+=6)for(let side of [-1,1]){
 let x=path(k),A=side*rand(36,57),y=rand(6,17)
 put('rock',x+A,.2,-k,23,y,23,0,k,0,'crag')
 put('snow',x+A,y*.212,-k,22.3,y*.76,21,0,k,0,'crag')
 for(let j=0;j<5;j++){
 let r=rand(1.2,3.75),D=k+j*1.24,X=path(D)
 put('snow',X+side*9.23,.37,-D,r*.67,rand(.85,1.46),r*1.34,0,k,0,'dot')
 put('snow',X+side*rand(17,24),.69,-D,r*3,rand(1,3),r*2,0,k,0,'dot')
 put('shadow',X+side*rand(17,21),.85,-D,11,7,1,-PI/2,0,0,'halo')
 if(r>2.8)put('ice',X+side*rand(7.75,8.5),.02,-D,.9,.18,1.64,0,k,0,'crag')
 }
 }
 seed=keep
}
geom.crag=new T.IcosahedronGeometry(.5,1)

function mountains(){
 let saved=seed;let g=new T.PlaneGeometry(1100,1600,147,214);g.rotateX(-PI/2)
 let pos=g.attributes.position
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i)-344
 let r=max(abs(x-path(-z)),abs(z+344)-363),y=-2+clamp((r-47)/136,0,1)*(67+23*sin(x*.051+z*.04)+13*sin(x*.09-z*.132)+rand(-6,6)+22*cos(z*.057))
 pos.setXYZ(i,x,y,z)
 }
 g.computeVertexNormals();let m=mats.rock.clone();m.map.repeat.set(62,91);m.normalMap.repeat.set(62,91);m.color.setRGB(.81,1.02,1.31)
 m.onBeforeCompile=s=>{
 s.vertexShader='varying float drift;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ndrift=smoothstep(.27,.87,normal.y+position.y*.004);')
 s.fragmentShader='varying float drift;\n'+s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*.36,vec3(.68,.79,1.),drift);')
 }
 scene.add(new T.Mesh(g,m));seed=saved
}
function festoon(d){
 let x=path(d)
 for(let s of [-1,1]){
 put('timber',x+s*11,4.3,-d,.26,9,.26);put('gold',x+s*11,8.95,-d,.51,.51,.51,0,0,0,'dot')
 }
 for(let i=-25;i<=25;i++){
 let u=i*.44,y=5.81+u*u*.024
 put('spruce',x+u,y,-d,.59,.16,.18,0,0,u*.048)
 put(i%4?'lamp':'berry',x+u,y-.16,-d,.16,.24,.16,0,0,0,'dot')
 if(i%2===0)glow(x+u,y-.18,-d+.15,2.34)
 }
}
function tree(x,z,h,festive=false,y=0){
 put('timber',x,y+h*.23,z,h*.062,h*.46,h*.062)
 for(let j=0;j<6;j++){
 if(abs(x-path(-z))>30&&j%2===0)continue
 let w=h*(.54-.071*j)*(.99+.069*sin(x+17*j)),b=y+h*(.29+j*.111),a=rand(0,6)
 put(j%2?'spruce':'needle',x,b,z,w,h*.317,w,0,a,0,h>8?'branch':'tip')
 put('snow',x,b+.044*h,z,w*.947,h*.295,w*.947,0,a,0,h>8?'branch':'tip')
 if(festive&&h<20)for(let i=0;i<9;i++){
 let t=a+i*PI*2/9,r=w*.38
 put('snow',x+cos(t)*r,b-.071*h,z+sin(t)*r,w*.28,h*.048,w*.22,0,t,0,'dot')
 }
 if(h>4&&(festive||abs(x-path(-z))<18&&h>14))for(let i=0;i<22;i++){
 let t=i*PI/11,r=w*.46,X=x+r*cos(t),Z=z+r*sin(t),Y=b-h*.122+.16*sin(3*t)
 put(pick(['berry','lamp','star','lamp','jade']),X,Y,Z,.155,.2,.155,0,0,0,'dot')
 if(i%3===0)glow(X,Y,Z,1.6)
 }
 }
}
function lodge(x,z,w,h,m,home){
 let roof=h+w*.39
 put(m,x,h/2-.1,z,w,h+.2,7)
 put('wood',x,h-.2,z,w+.42,.37,7.35)
 put('stone',x,.48,z,w+.2,.96,7.24)
 for(let j=0;j<10;j++)put(m,x,h+(j+.47)*w*.039,z,w*(1-j*.098),w*.04,7)
 for(let s of [-1,1]){
 let X=x+s*w*.258
 put('wood',X,h+w*.18,z,w*.74,.39,8.55,0,0,-s*.663)
 put('white',X,h+w*.18+.3,z,w*.74,.39,8.62,0,0,-s*.663)
 for(let i=0;i<12;i++){
 let p=i/11,u=x+s*p*w*.55,v=roof-.455*p*w
 put(i%3?'lamp':'berry',u,v,z+4.31,.103,.143,.103)
 if(!(i%3))glow(u,v,z+4.39,1.55)
 put('ice',u,v+.15,z+4.21,.083,rand(.1,.56),.083,PI,0,0,'tip')
 }
 for(let a of [-1,1])put('timber',x+s*(w/2-.07),h/2,z+a*3.47,.26,h,.26)
 }
 function windowAt(X,Y,Z,a){
 put('timber',X,Y,Z,1.66,1.99,.2,0,a)
 let dx=sin(a),dz=cos(a)
 put(home?'ink':pick(['lamp','lamp','lamp','ink','star']),X+.12*dx,Y,Z+.12*dz,1.39,1.68,.1,0,a)
 put('timber',X+.2*dx,Y,Z+.2*dz,.085,1.73,.092,0,a)
 put('timber',X+.2*dx,Y+.22,Z+.2*dz,1.41,.092,.09,0,a)
 put('snow',X+.17*dx,Y-.93,Z+.17*dz,1.86,.17,.38,0,a)
 if(!home)put('halo',X+.28*dx,Y,Z+.28*dz,5,5,1,0,a,0,'halo')
 }
 for(let j=0;j<Math.floor(h/2.9);j++){
 let b=h-1.76-j*3
 for(let s of [-1,1]){
 windowAt(x+s*w*.294,b,z+3.52,0)
 windowAt(x-Math.sign(x-path(-z))*w*.5,b,z+s*1.64,-Math.sign(x-path(-z))*PI/2)
 }
 put('timber',x,b-1.31,z+3.55,w,.19,.18)
 }
 windowAt(x,h+.71,z+3.5,0)
 put('wood',x,1.22,z+3.53,1.65,2.44,.22)
 put('gold',x+.54,1.28,z+3.71,.11,.11,.11)
 let X=home?x:x+w*.31,Y=home?home.y:roof+.64
 if(!home)chimneys.push({x:X,y:Y,z})
 glow(x,.83,z,17,'shadow',-PI/2)
 for(let s of [-1,1]){
 put('timber',x+s*w*.17,h+.12,z+3.64,.16,w*.43,.16,0,0,s*.72)
 for(let j=0;j<Math.floor(h/3);j++){
 let y=h-1.82-3*j
 for(let a of [-1,1])put('wood',x+s*w*.294+a*.998,y,z+3.71,.32,1.88,.16)
 put('spruce',x+s*w*.294,y-.92,z+3.83,2,.32,.33)
 for(let i=-2;i<=2;i++)put(i%2?'berry':'gold',x+s*w*.294+i*.39,y-.93,z+4,.17,.17,.17,0,0,0,'dot')
 }
 }
 put('brick',X,Y-1.8,z,1.26,3.6,1.29)
 put('stone',X,Y-.22,z,1.69,.4,1.69)
 put('snow',X,Y,z,1.72,.11,1.72)
 put('ink',X,Y+.065,z,1.33,.06,1.33)
 if(home){
 for(let i=0;i<16;i++)put('lamp',x+.91*cos(i*PI/8),Y-.15,z+.91*sin(i*PI/8),.15,.16,.15)
 const l=new T.Group()
 for(let [u,v] of [[0,h+.71],[-w*.294,h-1.76],[w*.294,h-1.76],[-w*.294,h-4.76],[w*.294,h-4.76]]){
 let p=new T.Mesh(geom.cube,mats.lamp);p.position.set(x+u,v,z+3.65);p.scale.set(1.38,1.68,.1);l.add(p)
 let q=new T.Sprite(new T.SpriteMaterial({map:bloom,color:0xff9734,blending:T.AdditiveBlending,depthWrite:false}));q.position.set(x+u,v,z+3.95);q.scale.setScalar(8);l.add(q)
 }
 scene.add(l);l.visible=false;home.light=l
 }
}
function tower(x,z,h){
 put('stone',x,h/2,z,6,h,6);put('timber',x,h,z,7,.9,7)
 put('spireMetal',x,h+6,z,10,12,10,0,0,0,'spire')
 for(let i=0;i<4;i++){
 let a=i*PI/2
 put('snow',x+cos(a)*2.13,h-.6,z+sin(a)*2.13,3.9,.5,3.9)
 put('lamp',x+cos(a)*3.06,h-3.4,z+sin(a)*3.06,4,.23,4,PI/2,0,PI/2-a,'pole')
 }
 for(let i=0;i<12;i++)put('ink',x+1.63*sin(i*PI/6),h-3.4+1.63*cos(i*PI/6),z+3.23,.13,.36,.1,0,0,-i*PI/6)
 clocks.push({x,y:h-3.4,z:z+3.25});glow(x,h-3,z+3.51,11)
 for(let s of [-1,1])for(let y=4;y<h-6;y+=4)put('lamp',x+s*1.12,y,z+3.1,.72,2.5,.12)
 put('gold',x,h+12,z,.18,4,.18);put('star',x,h+14,z,.72,.72,.72,0,0,0,'dot');glow(x,h+14,z,7)
}
const express=group(),steam=[],tokens=[]
function railway(){
 scene.add(express)
 function part(m,x,y,z,w,h,l,g='cube',r=0){
 let a=new T.Mesh(geom[g],mats[m]);a.position.set(x,y,z);a.scale.set(w,h,l);a.rotation.z=r;express.add(a)
 }
 for(let i=0;i<4;i++){
 let x=-i*8
 part('ink',x,.98,0,7.9,.44,2.7)
 for(let j of [-2.47,0,2.47])for(let s of [-1,1]){
 part('ink',x+j,.67,s*1.3,1.27,.25,1.27,'pole')
 part('gold',x+j,.67,s*1.43,.48,.48,.1,'dot')
 }
 if(!i){
 part('spruce',x+.96,2.08,0,2.19,5.69,2.19,'pole',PI/2)
 for(let j=0;j<3;j++)part('gold',x+.21+j*1.5,2.08,0,2.24,.14,2.24,'pole',PI/2)
 part('ink',x+2.5,3.38,0,.74,1.17,.74,'pole');part('red',x+2.5,4.06,0,1.13,.34,1.13,'pole')
 part('star',x+3.86,2.08,0,.44,.89,.89,'dot')
 part('red',x-2,2.36,0,2.86,2.44,2.77);part('ink',x-2,3.78,0,3.37,.35,3.31)
 part('lamp',x-2,2.72,0,1.73,1.1,2.79)
 }else{
 part(i===2?'spruce':'red',x,2.24,0,7.4,2.41,2.72)
 part('snow',x,3.56,0,7.58,.36,2.9,'round')
 part('gold',x,1.8,0,7.42,.12,2.81)
 for(let j=-2;j<=2;j++)part('lamp',x+1.43*j,2.64,0,1.02,1.14,2.8)
 }
 }
 express.traverse(o=>{if(o.geometry===geom.pole&&o.scale.y===.25)o.rotation.x=PI/2})
 for(let m of new Set(express.children.map(o=>o.material))){
 let cells=express.children.filter(o=>o.material===m)
 let combined=mergeGeometries(cells.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)}))
 express.remove(...cells);express.add(new T.Mesh(combined,m))
 }
 for(let i=0;i<22;i++){
 let o=sprite(3,0xcbd8ff);o.material.blending=T.NormalBlending;steam.push(o)
 }
 for(let s of [-1,1])put('ink',path(264),4.05,-264+s*.89,78,.15,.21)
 for(let i=-39;i<39;i++)put('wood',path(264)+i,4.02,-264,.33,.11,2.9)
 for(let i=0;i<7;i++){
 let dist=homes[i].d+32,offset=[4,-4,-5,4,-4,5,4][i],o=group()
 o.position.set(path(dist)+offset,level(dist)+1.42,-dist)
 let hoop=new T.Mesh(new T.TorusGeometry(2.55,.059,6,72),mats.lamp)
 o.add(hoop)
 for(let j=0;j<12;j++){
 let a=j*PI/6,q=new T.Mesh(geom.dot,mats.star)
 q.position.set(2.55*cos(a),2.55*sin(a),0);q.scale.setScalar(.22);o.add(q)
 let glow=sprite(2.4,0xff9822);glow.position.copy(q.position);o.add(glow)
 }
 scene.add(o);tokens.push({o,dist,offset})
 }
}
function crossing(){
 express.position.set(path(264)+7+(homes[2].light.visible||state==="title"?(d-241)*.72:-14),4.16,-264)
 express.visible=d>161&&d<320
 for(let [i,o] of steam.entries()){
 let a=(i/22+time*.41)%1
 o.visible=express.visible;o.material.opacity=.63*(1-a)
 o.position.copy(express.position).add(new V(2.5-17*a,4.14+7*a,1.61*sin(i)*a));o.scale.setScalar(3+a*11)
 }
 for(let coin of tokens){
 let {o,dist,offset}=coin;o.rotation.z=time;o.scale.setScalar(clamp((96-dist+d)/20,0,1));if(dist-d>96){o.children.forEach(c=>c.visible=false);continue}if(!o.children[0].visible)o.children.forEach(c=>c.visible=true)
 if(state==="run"&&!reverse&&o.visible&&d>=dist){
 o.visible=false
 if(abs(lane-offset)<=2.55&&abs(alt)<2.6){points+=coin.rung?175:75;emit(o.position,99,4);play('bonus')
 if(coin.rung){
 if(medals[tokens.indexOf(coin)]===2)medals[tokens.indexOf(coin)]=3;bells++;announce('Bell '+bells+' / 7　✦　+175')
 for(let s of [-1,1])emit(new V(path(d+13)+s*6,level(d)+1,-d-13),145,7)
 }else announce('Starlight　 +75')}
 }
 }
}

const citizens=[],chimneys=[],wheels=[],dynamic={}
const marketDays=[24,84,116,177,282,340,426,500,570,620,678]
const nearMarket=z=>marketDays.some(k=>abs(z-k)<10)
function sign(text,x,y,z,w=4){
 const c=document.createElement('canvas');c.width=512;c.height=128
 let b=c.getContext('2d')
 b.fillStyle='#421627';b.fillRect(0,0,512,128);b.strokeStyle='#ffce77';b.lineWidth=6;b.strokeRect(6,6,500,116)
 b.textAlign='center';b.fillStyle='#ffe4a7';b.font='bold 54px Georgia';b.fillText('✦ '+text+' ✦',256,83,460)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let board=new T.Mesh(geom.halo,new T.MeshBasicMaterial({map,toneMapped:false}));board.position.set(x,y,z);board.scale.set(w,w/4,1);scene.add(board);return board
}
function stall(x,z,i){
 let stripe=['red','spruce','plum'][i%3]
 put('wood',x,1.41,z,4.1,1.28,2.38)
 put('gold',x,2.06,z,4.31,.12,2.57)
 for(let s of [-1,1])for(let a of [-1,1])put('timber',x+s*1.9,2.6,z+a,.14,3.65,.14)
 for(let k=-5;k<=5;k++){
 let X=x+k*.413,m=k%2?stripe:'snow'
 for(let a of [-1,1])put(m,X,4.26,z+a*.76,.414,.18,1.85,a*.5)
 put(m,X,3.74,z+1.57,.414,.47,.13)
 put('lamp',X,3.47,z+1.67,.118,.118,.118)
 glow(X,3.46,z+1.7,1.55)
 let u=rand(.23,.54)
 put(pick(['red','jade','gold','plum','spruce']),X,2.13+u/2,z+.72,.34,u,.34)
 put('gold',X,2.15+u/2,z+.72,.053,u+.03,.36)
 }
 sign(['COCOA','NOËL','TOYS','BAKERY','CIDER'][i%5],x,3.89,z+1.71,2.8)
 glow(x,.84,z+1.75,10,'halo',-PI/2)
}
function hillside(){
 for(let k of [159,383,569]){
 let X=path(k)
 for(let s of [-1,1]){
 put('ink',X,24.5,-k+s*.85,105,.066,.065,0,0,.116)
 put('timber',X+s*35,12.5+s*2,-k,.81,24.6+s*4,.8)
 }
 }
 for(let k=0;k<700;k+=8)for(let s of [-1,1]){
 let x=path(k)+s*9.5
 if(!homes.some(h=>abs(h.d-k)<7&&s*h.offset>0)){
 for(let i=0;i<8;i++){
 let u=i*.92,t=k+u
 put(i%3?'lamp':'berry',path(t)+s*9.38,1.51-.21*sin(u*PI/4)**2,-t,.125,.164,.13)
 if(i%2)glow(path(t)+s*9.38,1.48,-t,1.29)
 }
 }
 }
 for(let k=4;k<707;k+=17){
 let s=k%2?1:-1,x=path(k)+s*11
 put('snow',x,1.22,-k,1.33,1.28,1.28,0,0,0,'dot')
 put('snow',x,2,-k,.9,.92,.92,0,0,0,'dot')
 put('red',x,1.73,-k,1,.15,.98,0,0,0,'pole')
 put('ink',x,2.42,-k,1,.13,1,0,0,0,'pole')
 put('ink',x,2.64,-k,.72,.48,.72,0,0,0,'pole')
 put('gold',x,2,-k+.48,.138,.44,.14,PI/2,0,0,'tip')
 for(let side of [-1,1])put('ink',x+side*.16,2.13,-k+.42,.092,.092,.088,0,0,0,'dot')
 }
}
function tram(){
 for(let k of [159,383,569]){
 if(k<d-10||k>d+145)continue
 for(let s of [-1,1]){
 let u=s*32*sin((d-k+39)*.032+.15),x=path(k)+u,y=21+u*.116,z=-k+s*.85
 move('ink',x,y+2.35,z,.19,2.3,.16)
 move('red',x,y-.36,z,3.8,1.34,1.65)
 move('lamp',x,y+.98,z,3.54,1.47,1.54)
 for(let j=-2;j<=2;j++)move('ink',x+j*.9,y+1,z,.119,1.51,1.61)
 move('ink',x,y+1.79,z,4,.23,1.89)
 move('shine',x,y+.94,z+1,6,6,1,0,'halo')
 }
 }
}

function festival(){
 hillside()
 surface('plum',0x843367);surface('scarf',0xffc337);surface('skin',0xfaa57b)
 surface('mint',0x118573);surface('coat',0x22417d)
 mats.shadow=new T.MeshBasicMaterial({map:bloom,color:0x010621,transparent:true,opacity:.94,depthWrite:false})
 for(let [i,k] of marketDays.entries()){
 for(let s of [-1,1]){
 let x=path(k)+s*14.5
 if(!homes.some(h=>abs(h.d-k)<9&&s*h.offset>0)){
 stall(x,-k,i+(s===1?1:0))
 for(let j=0;j<6;j++)citizens.push({k:k-4+rand(-1,1),side:s,b:rand(0,6),coat:pick(['red','mint','coat','plum']),size:rand(.73,1.18)})
 }
 }
 }
 for(let k of [102,444,604])for(let i=0;i<10;i++)citizens.push({k,bridge:true,b:i*.62,coat:pick(['red','mint','coat','plum']),size:rand(.78,1.05)})
 for(let k of [136,407,574])for(let i=0;i<6;i++)citizens.push({k,skate:true,b:i*PI/3,coat:pick(['red','scarf','mint','plum']),size:rand(.85,1.12)})
 for(let k of [136,407,574]){
 let X=path(k)
 put('ice',X,.035,-k,13,.105,16,0,0,0,'pole')
 for(let i=0;i<30;i++){
 let u=i*PI/15
 put('snow',X+6.4*cos(u),.15,-k+7.85*sin(u),.57,.32,.57,0,0,0,'dot')
 }
 }
 for(let k=2;k<702;k+=5)for(let s of [-1,1]){
 let x=path(k)+s*9.68
 put('wood',x,1.26,-k,.189,1.18,.2)
 put('snow',x,1.91,-k,.26,.17,.26)
 put('timber',x,1.59,-k,.093,.111,5.42,0,-Math.atan(slope(k)))
 put('lamp',x,1.73,-k,.24,.16,.24)
 glow(x,1.74,-k+.1,1.85)
 }
 for(let [k,s] of [[120,1],[685,1]]){
 let X=path(k)+s*20
 wheels.push({k,X})
 for(let side of [-1,1])put('red',X+side*3,8,-k,.65,17,.65,0,0,side*.39)
 for(let r of [10,9.45,1.61]){
 let rim=new T.Mesh(new T.TorusGeometry(r,.117,5,72),r===10?mats.lamp:mats.red)
 rim.position.set(X,15,-k);scene.add(rim)
 }
 }
 for(let h of homes){
 h.board=sign(h.name,h.x,h===homes[7]?3.55:2.97,-h.d+3.81,h===homes[7]?3.46:4.25)
 for(let s of [-1,1])citizens.push({k:h.d-4,home:h,b:rand(0,6),side:s,coat:s===1?'red':'mint',size:h===homes[7]?.79:1})
 }
 for(let [m,g] of [['snow','cube'],['red','cube'],['mint','dot'],['coat','dot'],['scarf','dot'],['plum','dot'],['snow','dot'],['ink','cube'],['skin','dot'],['red','dot'],['mint','cube'],['coat','cube'],['plum','cube'],['scarf','cube'],['gold','cube'],['lamp','cube'],['star','dot'],['shine','halo'],['mist','halo'],['shadow','halo']]){
 let mesh=new T.InstancedMesh(geom[g],mats[m],600)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);dynamic[m+g]=mesh
 }
}
function move(m,x,y,z,w,h,l,r=0,g='cube',a=0){
 const o=dynamic[m+g];temp.position.set(x,y,z);temp.rotation.set(a,0,r);temp.scale.set(w,h,l);temp.updateMatrix();o.setMatrixAt(o.count++,temp.matrix)
}
function life(){
 for(let mesh of Object.values(dynamic))mesh.count=0
 tram()
 for(let {x,y,z} of clocks)if(abs(-z-d)<105){
  let a=d*2*PI/696
  move('ink',x+.74*sin(a),y+.74*cos(a),z,.14,1.55,.15,-a)
  move('ink',x-.18,y+.46,z,.19,1,.17,.4)
 }
 for(let k of [80,171,258,324,405,493,572,676])if(warmth(k)>.4&&abs(k-d)<55){
  let x=path(k)-10.3
  move('snow',x,1.4,-k,1.46,1.5,1.4,0,'dot')
  move('snow',x,2.4,-k,1.1,1.1,1.1,0,'dot')
  move('red',x,1.98,-k,1,.18,1)
  move('ink',x,3.07,-k,.85,.52,.85)
  for(let s of [-1,1])move('ink',x+s*.17,2.49,-k+.48,.09,.1,.1)
  move('gold',x,2.37,-k+.57,.15,.15,.42)
 }
 // A flock lifts out of the grove when the bakery wakes up.
 if(d>300&&d<469&&homes[3].light.visible)for(let j=0;j<9;j++){
  let q=time-homes[3].litAt,x=path(396)+18-3*q+j*.94,y=9+q*.94+sin(j*9.4),z=-382-q*4+abs(j-4)*1.13
  for(let wing of [-1,1]){
   let a=.72*sin(time*9+j)
   move('ink',x+.32*wing*cos(a),y+.32*sin(a),z,.71,.057,.29,wing*a)
  }
 }
 for(let {X,k} of wheels){
 if(k<d-18||k>d+190)continue
 for(let j=0;j<14;j++){
 let a=j*PI/7+time*.19,x=X+10*sin(a),y=15+10*cos(a)
 move('gold',X+5*sin(a),15+5*cos(a),-k,.145,10,.14,-a)
 move('red',x,y-.81,-k,2.35,1.03,1.52)
 move('gold',x,y-.56,-k+.79,2.36,.11,.11)
 for(let q of [-1,0,1])move('ink',x+q*1.04,y+.12,-k+.746,.093,1.12,.104)
 move('star',x,y-.91,-k+.83,.24,.24,.24,.78,'dot')
 move('lamp',x,y+.12,-k,2.12,1,1.43)
 move('ink',x,y+.75,-k,2.41,.22,1.64)
 move('star',x,y+.88,-k+1,.35,.35,.35,0,'dot')
 move('shine',x,y,-k+1,5,5,1,0,'halo')
 }
 }
 for(let {x,y,z} of chimneys)if(-z>d-14&&-z<d+108)for(let j=0;j<9;j++){
 let f=(time*.212+j/9)%1,u=1.87+3.2*f
 move('mist',x+f*f*4+.28*sin(f*11+z),y+f*6,z,u,u,1,0,'halo')
 }
 animateNeighbors({citizens,homes,time,d,path,team,warmth,move,cutaway,observer})
 // Steam follows each muzzle briefly before trailing behind the team.
 for(let i=0;i<2;i++){
 const o=deer[i],age=(time*.86+i*.47)%1
 if(age<.72){
 let p=teams[i].head.localToWorld(new V(0,.102,-.676))
 for(let j=0;j<4;j++){
 let f=age+j*.064,r=.28+f*.61
 move('mist',p.x+sin(time*4+j)*f*.18,p.y+.24*f,p.z-.28+f*f*1.44,r,r*.83,1,0,'halo')
 }
 }
 }
 for(let i=0;i<80;i++){
 let k=(i*77)%804-26,a=time*.44+i,x=path(k)+(i%2?-1:1)*(16+i%15)+2*cos(a),y=12+i%12+3*sin(a)
 if(k<d-12||k>d+155||k<12||warmth(k)<.3)continue
 move('lamp',x,y,-k,.67,1,.67)
 move('red',x,y+.54,-k,.72,.115,.72)
 move('shine',x,y,-k+.53,5,5,1,0,'halo')
 }
 for(let mesh of Object.values(dynamic)){
 mesh.instanceMatrix.clearUpdateRanges()
 if(mesh.count){mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);mesh.instanceMatrix.needsUpdate=true}
 }
}

const turning=[]
function landmarks(){
 surface('azure',0x267fff,2.35);surface('pink',0xff4787,2);surface('copper',0x236069)
 function wheel(x,y,z,r,m,th=.084){
 let o=new T.Mesh(new T.TorusGeometry(r,th,6,48),mats[m])
 o.position.set(x,y,z);scene.add(o);return o
 }
 // Docked wooden cutters with quilted canvas and illuminated stays
 for(let [k,s] of [[36,-1],[54,1],[167,1],[207,-1]]){
 let x=path(k)+s*6.6
 put('wood',x,.47,-k,3.42,2.22,10,0,0,0,'dot')
 put('red',x,.89,-k,3.59,.64,9.6,0,0,0,'dot')
 put('timber',x,4.72,-k,.19,8.22,.19)
 put('gold',x,7.34,-k,4.64,.142,.15)
 put('lamp',x,8.77,-k,.36,.42,.36)
 for(let i=0;i<15;i++){
 let v=i/15,w=4.19-v*1.18
 put(i===0||i===14?'red':'snow',x,7.16-v*4.15,-k+.55*sin(v*PI),w,.31,.078)
 for(let a of [-1,1])put('lamp',x+a*(2.36-v*.59),7.2-v*4.15,-k+.1+.55*sin(v*PI),.108,.108,.114)
 }
 put('red',x,5.14,-k+.68,.88,.88,.072,0,0,.785)
 glow(x,8.77,-k,4)
 }
 // Bellwater nave and the illuminated rose window
 for(let [k,s] of [[218,-1],[339,1]]){
 const x=path(k)+s*19,z=-k
 put('stone',x,10,z,16,20,12)
 for(let side of [-1,1]){
 let X=x+side*7.86
 put('brick',X,12,z+5,4.58,24,5.7)
 put('copper',X,30,z+5,8,13,8,0,0,0,'spire')
 put('star',X,36.4,z+5,.46,.46,.5);glow(X,36.4,z+5,6)
 for(let i=0;i<3;i++){
 put('white',X,8+i*7.5,z+5,5,.46,6)
 for(let a of [-1,1])put('lamp',X+a*.82,5+i*7.43,z+7.88,.75,4.15,.135)
 }
 for(let j=0;j<11;j++)put('stone',x,20+.45*j,z,13-j*1.18,.54,12)
 put('white',x+side*3.6,22.46,z,9.32,.49,13,0,0,-side*.613)
 }
 put('ink',x,14.3,z+6.05,10,.31,10,PI/2,0,0,'pole')
 for(let j=0;j<18;j++){
 let a=j*PI/9
 for(let l=1;l<5;l++){
 let X=x+l*sin(a),Y=14.3+l*cos(a)
 put(['star','berry','pink','azure','lamp'][(j%2+l)%5],X,Y,z+6.27,l*.3,.93,.21,0,0,-a,'dot')
 }
 }
 for(let r of [1,2.5,4.64])wheel(x,14.3,z+6.47,r,'gold')
 put('star',x,14.3,z+6.43,1.22,1.22,.42,0,0,.785);glow(x,14.3,z+6.5,14)
 for(let j=-2;j<=2;j++)put('lamp',x+j*1.99,5,z+6.2,.91,5,.18)
 }
 // Alpine mills and rotating sail lattice
 for(let [k,s] of [[306,-1],[427,1],[550,-1],[642,1]]){
 let x=path(k)+s*17,z=-k
 put('wall',x,8,z,8,16,8,0,0,0,'pole')
 put('red',x,19,z,10,7,10,0,0,0,'tip')
 put('white',x,19.6,z,9.38,6.57,9.38,0,0,0,'tip')
 for(let j=1;j<4;j++)put('lamp',x,j*4,z+4,1.26,2.41,.2)
 let o=group();o.position.set(x,14,z+4.8);scene.add(o);turning.push([o,k])
 for(let i=0;i<4;i++){
 let a=i*PI*.5
 for(let [w,h,r,m] of [[.31,17.5,0,'timber'],[1.72,6,5.22,'snow'],[1.78,.5,7.63,'red']]){
 let blade=new T.Mesh(geom.cube,mats[m]);blade.position.set(sin(a)*r,cos(a)*r,m==='red'?.3:0);blade.scale.set(w,h,.22);blade.rotation.z=-a;o.add(blade)
 }
 }
 put('gold',x,14,z+5.12,1.6,1.6,.7,0,0,0,'dot')
 }
 // The astronomer's island
 const K=486,X=path(K)+18
 put('stone',X,8,-K,16,16,16,0,0,0,'pole')
 put('copper',X,16,-K,16,15,16,0,0,0,'dot')
 for(let i=0;i<14;i++){
 let a=i*PI/7
 put('lamp',X+7.65*sin(a),10,-K+7.65*cos(a),.95,6,.77,0,a)
 }
 for(let i=0;i<3;i++){
 let band=wheel(X,26,-K,6.8,'gold',.18);band.rotation.x=.32+i*.77;band.rotation.z=i
 turning.push([band,K,true])
 }
 put('star',X,26,-K,4,4,4,0,0,0,'dot');glow(X,26,-K+2,17)
}

function village(){
 mats.shadow=new T.MeshBasicMaterial({map:bloom,color:0x010621,transparent:true,opacity:.93,depthWrite:false});surface('spireMetal',0x164158)
 let water=new Reflector(new T.PlaneGeometry(190,940),{textureWidth:small?320:640,textureHeight:small?180:360,color:0x536586,clipBias:.002,multisample:0})
 water.material.fragmentShader=water.material.fragmentShader.replace('texture2DProj( tDiffuse, vUv )','texture2DProj( tDiffuse, vUv + vec4(sin(gl_FragCoord.y*2.3+sin(gl_FragCoord.x*.07))*.003, sin(gl_FragCoord.y*3.3)*.004,0.,0.)*vUv.w )')
 water.material.fragmentShader=water.material.fragmentShader.replace('blendOverlay( base.rgb, color )','mix(blendOverlay(base.rgb,color),vec3(.037,.073,.191),smoothstep(43.,122.,1./gl_FragCoord.w))')
 water.material.uniforms.tide={value:0}
 water.material.fragmentShader='uniform float tide;\n'+water.material.fragmentShader.replace('gl_FragCoord.y*2.3','gl_FragCoord.y*2.3+tide').replace('gl_FragCoord.y*3.3','gl_FragCoord.y*3.3-tide*.64')
 const reflect=water.onBeforeRender
 water.onBeforeRender=function(...args){
 water.material.uniforms.thaw.value=state==="title"?1:.06+.94*warmth(d+18);water.material.uniforms.tide.value=time*1.43;let skipped=[]
 for(let [o,z,g] of chunks)if(o.visible&&(z>d+93||g==="dot"||g==="bulb"||g==="halo"||g==="branch"||g==="farFir"||g==="needles"||g==="powder")){skipped.push(o);o.visible=false}
 torch.intensity=0;team.visible=false;snow.visible=false;wake.visible=false
 reflections(false);reflect.apply(this,args);reflections(true)
 torch.intensity=cutaway?4:observer?9:19;team.visible=!cutaway;snow.visible=true;wake.visible=true
 for(let o of skipped)o.visible=true
 }
 water.material.uniforms.thaw={value:0}
 water.material.fragmentShader='uniform float thaw;\n'+water.material.fragmentShader.replace('blendOverlay(base.rgb,color)','mix(vec3(.084,.148,.23)+base.rgb*.08,blendOverlay(base.rgb,color),thaw)')
 water.rotation.x=-PI/2;water.position.set(0,0,-350);scene.add(water)
 for(let d=-100;d<850;d+=4)for(let s of [-1,1]){
 let x=path(d)+s*41
 put('stone',x,-1,-d,64,3,5);put('white',x,.55,-d,64,.42,5)
 if(d%12===0){
 let X=x-31*s
 put('ink',X,2.4,-d,.14,3.82,.14);put('lamp',X,4.2,-d,.54,.8,.54);put('ink',X,4.85,-d,.98,.63,.98,0,0,0,'spire')
 glow(X,4.22,-d,7);glow(X,4.22,-d,4,'halo',.24);glow(X, .8,-d,15,'halo',-PI/2)
 }
 }
 for(let d=-48;d<808;d+=12)for(let s of [-1,1]){
 let x=path(d)
 if(!nearMarket(d)&&![120,218,306,339,427,486,550,642,685].some(k=>abs(d-k)<11)&&abs(d-264)>11&&!homes.some(h=>abs(h.d-d)<12&&s*h.offset>0)&&d!==696){
 if(rnd()<.65)lodge(x+s*rand(15,20),-d,rand(7,11),pick([6,9,9,12]),pick(['wall','brick','wood']))
 else tree(x+14*s,-d,rand(9,18),rnd()<.42)
 }
 if(![218,306,339,427,486,550,642].some(k=>abs(d-k)<12))tree(x+s*rand(21,30),-d-4,rand(9,18))
 if(rnd()<.62)tree(x+31*s,-d,rand(12,20))
 for(let j=0;j<3;j++)tree(x+s*rand(38,68),-d-rand(0,10),rand(7,16))
 }
 for(let a of homes){
 put('stone',a.x,.15,-a.d,9,2,9);put('white',a.x,1.21,-a.d,9.3,.18,9.3)
 lodge(a.x,-a.d,7.4,6,'brick',a)
 }
 for(let [d,s] of [[33,-1],[196,1],[354,-1],[529,1],[683,-1]])tower(path(d)+s*23,-d,rand(20,31))
 for(let d of [102,264,444,604]){
 let x=path(d);put('stone',x,3,-d,d===264?78:30,1.6,5);put('white',x,3.88,-d,d===264?78:30,.21,5.3)
 for(let s of [-1,1]){
 put('stone',x+s*8,1,-d,4,4,5)
 for(let j=-10;j<=10;j++)put('lamp',x+j,3.27,-d+2.58,.18,.18,.18)
 for(let j=-10;j<=10;j+=2)put('ink',x+j,4.42,-d+s*2.3,.1,1,.1)
 put('timber',x,4.93,-d+s*2.3,22,.13,.13)
 }
 }
 let X=path(708);tree(X,-708,32,true);put('stone',X,.4,-708,16,2,16,0,0,0,'pole')
 for(let i=0;i<5;i++){
 let a=2*PI*i/5
 put('star',X+1.03*sin(a),32+1.03*cos(a),-708,1.68,2.65,1,0,0,-a,'tip')
 }
 glow(X,32,-707,21)
 for(let j=0;j<5;j++)for(let i=0;i<54;i++){
 let a=i*2*PI/54,r=7.4-j*1.09,x=X+r*cos(a),z=-708+r*sin(a),y=6.14+3.76*j+.61*sin(5*a)
 put(i%3?'lamp':'berry',x,y,z,.37,.37,.37,0,0,0,'dot')
 glow(x,y,z,3)
 }
 banks();festival();landmarks();railway();mountains();for(let z of [26,210,299,380,477,559,666])festoon(z)
 festivalLights();flush()
}
const team=group(),deer=[],reins=[],stars=[],flakes=[],shots=[]
scene.add(team)
const torch=new T.PointLight(0xff9836,19,7);scene.add(torch) // Keep shader light count stable during the cutaway.
const signal=new T.PointLight(0xffb030,68,10);scene.add(signal)
function sprite(size,color){
 let o=new T.Sprite(new T.SpriteMaterial({map:bloom,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.scale.setScalar(size);scene.add(o);return o
}
const beacon=sprite(7,0xffa21d)
const target=new T.Mesh(new T.OctahedronGeometry(.76),mats.star);scene.add(target)
const ring=new T.Mesh(new T.TorusGeometry(1.36,.046,6,48),mats.lamp);ring.rotation.x=PI/2;scene.add(ring)
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
function finishModel(root){
 const parts=[]
 root.traverse(parent=>{
 if(parent.children.length>1&&parent.children.every(o=>o.isMesh))parts.push(parent)
 })
 for(let parent of parts){
 let bins=[[],[],[],[],[]]
 for(let o of [...parent.children]){
 let m=o.material
 if(m.emissiveIntensity>0&&m.emissive.getHex()!==0)continue
 let g=o.geometry.clone();o.updateMatrix();g.applyMatrix4(o.matrix)
 for(let a in g.attributes)if(!['position','normal'].includes(a))g.deleteAttribute(a)
 let c=new Float32Array(g.attributes.position.count*3);for(let j=0;j<c.length;j+=3)m.color.toArray(c,j)
 g.setAttribute('color',new T.BufferAttribute(c,3))
 bins[m.metalness>.24?1:m.roughness<.22?2:/^(scarlet|flannel|red|wine|berry|teal)$/.test(m.name)?0:/^(hide|taupe|mink|cream|umber|oat|throat|fur|linen|pearl|silver)$/.test(m.name)?3:4].push(g);parent.remove(o)
 }
 bins.forEach((list,i)=>{
 if(!list.length)return
 let material=new T.MeshStandardMaterial({vertexColors:true,roughness:[.79,.26,.17,.84,.61][i],metalness:i===1?.72:.025})
 if(i===3){
 material.customProgramCacheKey=()=> 'brush'
 material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 coatPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoatPos=position;')
 s.fragmentShader='varying vec3 coatPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 tex=vec2(coatPos.x+coatPos.y*.26,coatPos.z+coatPos.y*.19);
 float wave=sin(11.*tex.y+2.1*sin(tex.x*22.));
 float hairs=sin(tex.x*806.+wave*6.)*sin(tex.y*522.+wave*2.);
 diffuseColor.rgb*=.97+.085*hairs+.044*wave;`)
 }
 }
 if(!i)material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 woven;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwoven=position;')
 s.fragmentShader='varying vec3 woven;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float grain=sin(woven.x*205.+sin(woven.y*72.))*cos(woven.y*182.+woven.z*123.);
 diffuseColor.rgb*=1.+grain*.108;`)
 }
 parent.add(new T.Mesh(mergeGeometries(list),material))
 })
 }
}
let ribbon
function tailoring(){
 let raw=new Float32Array(128*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<128;i++){
 let up=j/64,hot=(j>23&&j<40&&i%29<4)?3.4:0,cold=up>.54?1.08:.13
 raw.set([.34*cold+hot,.52*cold+hot*.47,cold+hot*.16,1],(j*128+i)*4)
 }
 let env=new T.DataTexture(raw,128,64,T.RGBAFormat,T.FloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 let pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(env).texture;scene.environmentIntensity=.42;pm.dispose();env.dispose()
 const geom=new T.PlaneGeometry(1,1,42,8),col=[]
 for(let j=0;j<9;j++)for(let i=0;i<43;i++){
 const gold=i===38||i===40||j===0||j===8||(i%8===0&&j===4)
 col.push(...(gold?[1,.57,.089]:[.009,.226,.21]))
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
 ribbon=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.78}))
 ribbon.frustumCulled=false;team.add(ribbon)
}
function wind(){
 let a=ribbon.geometry.attributes.position
 for(let j=0;j<9;j++)for(let i=0;i<43;i++){
 const t=i/42,u=j/8-.5,phase=time*6.9-t*8
 a.setXYZ(j*43+i,-.32-.96*t+t*.23*sin(phase)+.18*u,2.09+t*.26+.24*t*cos(phase)+u*.24+.046*sin(phase*2+j*.47)-.009*v*t,-.14+t*2.39+u*.16*sin(phase))
 }
 a.needsUpdate=true;ribbon.geometry.computeVertexNormals()
}
function atmosphere(){
 const dusk=m=>{
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 street;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 #ifdef USE_INSTANCING
 street=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #else
 street=(modelMatrix*vec4(transformed,1.)).xyz;
 #endif`)
 s.fragmentShader='varying vec3 street;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 float k=-street.z;
 float edge=abs(street.x-16.*sin(k/60.)-9.*sin(k/36.));
 vec3 dist=vec3(edge-10.,street.y-3.8,mod(k+6.,12.)-6.);
 float pool=max(0.,1.-dot(dist,dist)*.022);
 float region=.5+.5*cos(k*.016);
 vec3 warmth=mix(vec3(1.35,.36,.065),vec3(1.,.56,.18),region);
 outgoingLight*=mix(vec3(.45,.41,.58),vec3(.87,.96,1.13),smoothstep(.4,12.,street.y));
 outgoingLight+=pool*pool*warmth*(.125+diffuseColor.rgb*.92);
 #include <opaque_fragment>`)
 }
 }
 for(let m of [paint.opaque,mats.wood,mats.wall,mats.white,mats.stone,mats.brick])dusk(m)
}

const hands=[],teams=[]
let torso
function eyes(root,parent){
 return ['LeftEye','RightEye'].map(n=>{let o=root.getObjectByName(n);parent.attach(o);return {o,h:o.scale.y}})
}
function blink(pair,t,period){
 let u=t%period
 let closed=1-.963*Math.max(0,1-Math.abs(u-.104)/.094)**1.2
 for(let {o,h} of pair)o.scale.y=h*closed
}
let santaEyes
let orbit=false,view=0,angleSide=1,cast=-10,side=1,phase=0
function hitch(sled,o,j){
 let name=j<0?'Port':'Starboard',arm=sled.getObjectByName(name+'Arm'),cuff=sled.getObjectByName(name+'Cuff')
 torso.attach(arm);arm.attach(cuff)
 const grip=new T.Object3D();grip.position.set(-.09*j,.10,-.52);cuff.add(grip)
 hands.push({arm,cuff,grip,j})
 let legs=[]
 for(let i=0;i<4;i++){
 let hip=o.getObjectByName('Leg'+i),shin=o.getObjectByName('Shin'+i)
 let foot=o.getObjectByName('Pastern'+i);hip.attach(shin);shin.attach(foot);legs.push({hip,shin,foot})
 }
 let head=o.getObjectByName('Crown'),neck=o.getObjectByName('Chest')
 neck.attach(head)
 const ears=['LeftEar','RightEar'].map(n=>{let ear=o.getObjectByName(n);head.attach(ear);return ear})
 teams.push({head,neck,legs,ears,eyes:eyes(o,head)})
}
function pose(dt){
 let speed=clamp(abs(v)/14,0,1),u=time-cast
 phase+=dt*(7.64+speed*1.78+.38*sin(time))
 let lift=clamp((level(d+2)-level(d-2))*.28,-.56,.56)
 let near=homes[idx],look=near?clamp((near.offset-lane)*.09,-.46,.46):0
 let throwWeight=u<0?0:Math.sin(PI*min(1,u/.88))**2
 blink(santaEyes,time+1.6,3.81)
 torso.rotation.set(.026*sin(phase)+.14*throwWeight,-side*.24*throwWeight-v*.008,.012*v+.044*sin(phase*.5))
 santa.rotation.y=-look*.64-side*.44*throwWeight+.09*sin(time*2.3)-v*.008
 santa.rotation.x=.044*cos(phase)+.11*lift-.17*throwWeight
 santa.rotation.z=.011*v
 for(let {arm,cuff,j} of hands){
 let toss=j===side?throwWeight:0
 let pull=max(0,j*v)*.019
 arm.rotation.set(.068*sin(phase+.3*j)+pull+toss*1.23,-j*(.12+toss*1.04+pull),j*(.09+toss*.65))
 cuff.rotation.set(.13+.075*cos(phase)+pull+.47*toss,-j*.09,0)
 }
 for(let i=0;i<2;i++){
 let o=deer[i],{head,legs}=teams[i],a=phase+.87*i+.2*sin(time+i)
 o.position.y=.32+.126*sin(a)+.026*sin(2*a)+lift*.19
 o.position.x=(i?1:-1)*1.14+.073*sin(a*.5)+.024*v
 o.position.z=-5.16+.098*cos(a)+.074*sin(time*1.72+i)
 o.rotation.set(.081*cos(a)+lift*.21,-.014*v+.047*sin(a*.5),-.009*v+.038*sin(a))
 let h=teams[i]
 blink(h.eyes,time+.87+i*1.01,3.02+i*.82)
 h.neck.rotation.x=.065*sin(a-.61)+lift*.098
 h.neck.rotation.y=.062*cos(time*1.51+i)
 h.ears.forEach((ear,k)=>{
 let q=time*2.83+i*2.16+k*3
 ear.rotation.x=.098*cos(a+.42*k)+.43*Math.pow(max(0,cos(q)),12)
 ear.rotation.y=(k?1:-1)*(.1+.22*Math.pow(max(0,sin(q)),6))
 })
 head.rotation.set(-.113*cos(a+.48)+.045*sin(time*3),.13*sin(time*1.83+i*3)-v*.013,.065*sin(a*.5))
 for(let k=0;k<4;k++){
 let front=k<2,r=a+(k%2)*.69+(front?0:2.89)
 legs[k].hip.rotation.x=(front?.32:-.35)+.656*sin(r)+.106*sin(2*r+.59)
 legs[k].foot.rotation.x=-.39+.316*cos(r-.36)-.14*sin(2*r)
 legs[k].hip.rotation.z=(k%2?-.044:.044)*(.72+.51*sin(r))
 legs[k].shin.rotation.x=(front?-1:1)*(.11+.98*max(0,sin(r+1.11))**1.7)
 }
 }
 team.updateMatrixWorld(true)
 for(let i=0;i<4;i++){
 let strand=reins[i],c=strand.geometry.parameters.path,hand=hands[i>>1]
 let start=hands[side>0?0:1]
 hand.grip.getWorldPosition(c.v0);team.worldToLocal(c.v0)
 if(hand.j===side&&throwWeight>0){
 let backup=start.grip.getWorldPosition(new V());team.worldToLocal(backup)
 c.v0.lerp(backup,throwWeight)
 }
 let o=deer[i>>1];c.v2.set(i%2?.35:-.35,1.32,-.32).applyMatrix4(o.matrix)
 c.v1.lerpVectors(c.v0,c.v2,.5);c.v1.y-=.41+.14*sin(phase+i*.71)
 c.v1.x+=.09*sin(time*4+i)
 let attr=strand.geometry.attributes.position
 for(let j=0;j<=18;j++){
 let center=c.getPoint(j/18)
 for(let l=0;l<=6;l++)attr.setXYZ(7*j+l,center.x+.021*cos(l*PI/3),center.y+.021*sin(l*PI/3),center.z)
 }
 attr.needsUpdate=true
 }
}

let santa,parcel
function rig(models){
 let [sled,hart,gift]=models
 sledBody=sled;parcel=gift;team.add(sled);santa=sled.getObjectByName('Santa');torso=sled.getObjectByName('Driver');torso.attach(santa);santaEyes=eyes(sled,santa)
 for(let j of [-1,1]){
 let o=hart.clone();o.position.set(j*1.12,0,-5);team.add(o);deer.push(o);hitch(sled,o,j)
 for(let k of [-1,1]){
 let c=new T.QuadraticBezierCurve3(new V(.53*j,1.75,-.6),new V(j,1.08,-2.9),new V(j*1.12+k*.35,1.42,-5.32))
 let r=new T.Mesh(new T.TubeGeometry(c,18,.026,6),mats.gold);team.add(r);reins.push(r)
 }
 }
}
const flakesGeo=new T.BufferGeometry,coords=new Float32Array(2700*3)
for(let i=0;i<coords.length;i+=3){coords[i]=rand(-35,35);coords[i+1]=rand(-23,23);coords[i+2]=rand(-55,13)}
flakesGeo.setAttribute('position',new T.BufferAttribute(coords,3))
const snow=new T.Points(flakesGeo,new T.PointsMaterial({color:0xe3faff,map:bloom,size:.44,opacity:.88,transparent:true,depthWrite:false}))
scene.add(snow)
const sparks=new T.BufferGeometry(),dust=new Float32Array(2400),colors=dust.slice()
sparks.setAttribute('position',new T.BufferAttribute(dust,3));sparks.setAttribute('color',new T.BufferAttribute(colors,3))
const wake=new T.Points(sparks,new T.PointsMaterial({size:.47,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:bloom}))
wake.frustumCulled=false;scene.add(wake)
function emit(v,n,s=1){
 for(let i=0;i<n;i++)stars.push({v:v.clone(),u:new V(rand(-s,s),rand(0,s*1.67),rand(-s,s)),t:rand(.42,1.2),c:pick([new C(5,2,.24),new C(3,3,1),new C(6,.3,.14)])})
}
function weather(dt){
 snow.position.copy(team.position)
 for(let i=0;i<coords.length;i+=3){
 coords[i]+=dt*(sin(i)+.5);coords[i+1]-=dt*(1.54+i%5*.44);coords[i+2]+=dt*(state==='run'?11.6:0)
 if(coords[i+1]>23)coords[i+1]-=46
 if(coords[i+2]<-55)coords[i+2]+=68
 if(coords[i]<-35)coords[i]+=70
 if(coords[i+1]<-23)coords[i+1]+=46
 if(coords[i+2]>13)coords[i+2]-=68
 if(coords[i]>35)coords[i]-=70
 }
 flakesGeo.attributes.position.needsUpdate=true
 for(let s of [-1,1])emit(team.localToWorld(new V(s*.77,.21,1.62)),2)
 dust.fill(0);colors.fill(0)
 while(stars.length>800)stars.shift()
 for(let i=stars.length-1;i>=0;i--){
 let a=stars[i];a.t-=dt;a.v.addScaledVector(a.u,dt);a.u.y-=dt*4
 if(a.t<=0){stars.splice(i,1);continue}
 a.v.toArray(dust,i*3);colors[i*3]=a.c.r*a.t;colors[i*3+1]=a.c.g*a.t;colors[i*3+2]=a.c.b*a.t
 }
 for(let a of Object.values(sparks.attributes))a.needsUpdate=true
}
let bells=0
function bell(){
 return abs(alt)<2.6&&tokens.find(t=>t.o.visible&&!t.rung&&t.dist-d<=12&&t.dist>d&&abs(lane-t.offset)<=2.55)
}
let state='title',time=0,d=0,lane=0,v=0,left=false,right=false,drag=null,idx=0,hits=0,points=0,combo=0,message=0,muted=false,ready=false,startTime=0
let music,fx={}
function play(n){
 if(muted)return
 let a=fx[n];a.currentTime=0;a.volume=.65;a.play().catch(()=>{})
}
let approachHint=false
function announce(txt,hint=false){approachHint=hint;$('note').textContent=txt;message=1.66}
const show=(id,b)=>$(id).hidden=!b
const main=document.querySelector('main')
function start(){
 if(!ready||state==='run'||state==='finale')return
 document.activeElement.blur()
 if(state!=='paused'){
 newFlight();d=lane=v=idx=hits=points=combo=message=0;startTime=time;cast=-10;orbit=false;view=0
 for(let h of homes)h.light.visible=false;bells=0;for(let t of tokens){t.o.visible=true;t.rung=false;t.o.children[0].material=mats.lamp}
 shots.forEach(o=>scene.remove(o.p));shots.length=0;music.currentTime=0
 }
 state='run';if(!history.length)remember();main.hidden=true;show('hud',true);show('pause',true)
 if(!muted)music.play().catch(()=>{})
 $('start').blur()
}
function menu(pause){
 if(pause&&(reverse||state!=='run'))return
 $('letter').hidden=true
 $('controls').hidden=true
 $('tip').textContent=pause?'W / S change height · R rewind · Space deliver · P resume':'✧ delivered   ✦ perfect   ★ perfect + bell   ·   final star for eight homes'
 if(!pause&&medals[7]===2&&hits===8)medals[7]=3
 watch=false;down=touchY=drag=null;dive=climb=false;orbit=false
 state=pause?'paused':'end';music.pause();left=right=false;drag=null
 main.hidden=false;show('hud',false);show('pause',false)
 $('kicker').textContent=pause?'Christmas Eve　 /　 Flight paused':'Midnight　 /　 '+hits+' of 8 letters　 /　 '+points+' pts　 /　 '+bells+' bells'
 document.querySelector('h1').textContent=pause?'Paused':hits===8?'All is bright':hits>=5?'A warm night':'Snowfall'
 document.querySelector('h2').textContent=pause?'The Last Christmas':hits===8?'The valley sings again.':'The clock strikes twelve.'
 let best=points
 try{best=max(points,Number(localStorage.mwBest||0));if(!pause)localStorage.mwBest=best}catch{}
 $('story').textContent=pause?'Steer to the diamond. Throw on gold. A perfect throw recharges rewind.\nTake the bell or climb over the center for a shortcut. Dive near rooftops for extra points.':(hits===8?'Eight homes lit. No letter left behind.':'You lit '+hits+' homes. Bring light to all eight before midnight.')+'　Best score '+best
 if(!pause)finish();$('start').textContent=pause?'Resume flight':'Fly again'
}
function perfectAim(h){return abs(lane-h.offset)<2&&abs(h.d-d-19)<7}
function can(h){return h&&h.d-d<=32&&h.d-d>=3&&abs(lane-h.offset)<4.8}
function drop(){
 if(state!=='run'||reverse)return
 let b=bell()
 if(b){
 b.rung=true;b.o.children[0].material=mats.jade;play('bell'+tokens.indexOf(b))
 emit(b.o.position,82,3);announce('Bell struck · Hold the line');return
 }
 let h=homes[idx]
 if(tokens.some(t=>t.rung&&t.o.visible))return
 if(!can(h)){announce(!h?'Follow the river':h.d-d>32?'Wait for gold':h.offset<lane?'Steer left':'Steer right',!!h);return}
 let perfect=perfectAim(h)
 medals[idx]=perfect?2:1
 if(perfect&&!(earned&(1<<idx))){charges=min(3,charges+1);earned|=1<<idx}
 if(perfect&&combo>=1)surge=2.3
 cast=time;side=Math.sign(h.offset)
 let p=parcel.clone();scene.add(p);p.scale.setScalar(.65)
 shots.push({p,h,from:team.localToWorld(new V(1.3*Math.sign(h.offset),2,-1)),t:0,duration:min(1.17,(h.d-d)/14),perfect})
 play('throw');idx++;hits++;combo++;points+=(perfect?150:100)+10*(combo-1)
}
function advance(dt){
 d+=dt*11.6;fly(dt)
 let goal=drag!==null?clamp((drag/innerWidth-.5)*25,-10,10):null
 v+=((goal===null?(surge>0?18:13)*(Number(right)-Number(left)):clamp((goal-lane)*7,-18,18))-v)*(1-exp(-dt*9))
 lane=clamp(lane+v*dt,-10,10)
 let h=homes[idx]
 if(h&&h.d-d<3){idx++;combo=0;announce(charges?'Missed · Rewind to try again':'Missed · '+h.name);play('miss')}
 for(let i=shots.length-1;i>=0;i--){
 let a=shots[i],progress=min(1,a.t+=dt/a.duration),q=a.h,windup=min(.28,.32/a.duration)
 let u=clamp((progress-windup)/(1-windup),0,1)
 if(u===0)hands[side>0?1:0].grip.getWorldPosition(a.from)
 a.p.scale.setScalar(.65+.83*sin(u*PI))
 a.p.position.lerpVectors(a.from,new V(q.x,q.y,-q.d),u);a.p.position.y+=4*sin(u*PI);a.p.position.x+=Math.sign(q.offset)*2.9*sin(u*PI);a.p.rotation.y=u*6;a.p.rotation.z=.51*sin(PI*u)*side
 emit(a.p.position,4)
 if(u>=1){
 q.light.visible=true;q.litAt=time;emit(a.p.position,144,5);scene.remove(a.p);shots.splice(i,1);play('hit');announce((a.perfect?'Perfect':'Delivered')+'　✦　'+q.name)
 }
 }
 if(d>=695.99999){d=696;v=0;state='finale';finalTime=0;show('hud',false);show('pause',false);show('letter',true);play(hits===8?'hit':'miss')}
}
function caption(id,text){
 const n=$(id)
 if(n.textContent!==text)n.textContent=text
}
function updateHud(dt){
 if(state==='run'){
 $('hud').hidden=cutaway&&!reverse
 $('letter').hidden=!cutaway||!!reverse
 if(cutaway)caption('letter','“I knew you’d find us.”')
 }
 caption('lights',homes.map(h=>h.light.visible?'✦':'·').join(' '))
 caption('undo',reverse?'↶  '+reverse.toFixed(1)+'s':'↶  Rewind  ·  '+charges)
 $('undo').disabled=!!reverse||!charges||d<6
 if(reverse){show('aim',false);caption('drop','Rewinding');$('drop').className='';caption('note','Follow your moonwake');return}
 if(surge>0&&message<=0){caption('note','Perfect streak   ·   Surge');message=.05}
 let h=homes[idx],ok=can(h),bonus=tokens.find(t=>t.o.visible&&t.dist-d<47&&(!h||t.dist<h.d))
 // An early tap must never leave a stale instruction over a valid throw.
 if(approachHint&&(ok||bell()||shots.length)){approachHint=false;message=0}
 // Keep the light count stable so the last throw doesn't invalidate every lit shader.
 signal.intensity=h?68:0
 for(let o of [target,ring,beacon])o.visible=!!h&&state!=='end'
 if(h){
 target.position.set(h.x,h.y+2.9+.35*sin(time*4),-h.d);target.rotation.y=time*2;target.scale.y=1.54
 ring.position.set(h.x,h.y+.24,-h.d);signal.position.copy(target.position);beacon.position.copy(target.position)
 }
 const aiming=!observer&&!cutaway&&view<.3&&!!h&&!shots.length&&!bonus&&h.d-d<76
 show('aim',aiming)
 if(aiming){
  const u=target.position.clone().project(cam),inset=clamp(8300/innerWidth,10,46)
  const aim=$('aim'),perfect=ok&&perfectAim(h)
  const steer=abs(h.offset-lane)>=4.8
  const cue=perfect?'✦ Perfect aim':ok?'Deliver now':steer?(h.offset<lane?'◀ Left':'Right ▶'):'Hold'
  caption('cue',cue)
  caption('address',h.name+' · '+Math.ceil(h.d-d)+'m')
  aim.className=perfect?'perfect':ok?'ready':''
  aim.style.left=clamp(50+u.x*50,inset,100-inset)+'%'
  aim.style.top=clamp(50-u.y*50-3,innerHeight>innerWidth?34:27,82)+'%'
 }
 $('drop').className=ok||bell()?'ready':''
 caption('drop',!h?'To the great tree':ok?'✦　Deliver now　✦':bell()?'✦　Ring bell now　✦':bonus&&alt>2.6?'High pass · Center':bonus?.rung?'Hold the line':bonus?(bonus.offset-lane>2.55?'Hoop right　▶':bonus.offset-lane< -2.55?'◀　Hoop left':'Bell ahead · Get ready'):abs(h.offset-lane)>=4.8?(h.offset<lane?'◀　Steer left':'Steer right　▶'):'Hold your line')
 caption('district',districts[clamp(Math.floor((d+4)/84),0,7)]+'　'+Math.ceil(max(0,696-d)/11.6)+'s')
 $('bar').style.width=d/6.96+'%';const label=hits+' / 8<br><b>'+points+' pts　·　'+bells+(bells===1?' bell':' bells')+'</b>'
 if($('score').innerHTML!==label)$('score').innerHTML=label
 message-=dt;if(message<=0&&$('note').textContent)$('note').textContent=''
}
function frame(dt){
 if(state==='paused')return
 let wasReverse=reverse>0,oldTime=time
 if(wasReverse)restore(dt)
 else{
  time+=dt
  if(state==='run')advance(dt)
  else if(state==='finale'){
   finalTime+=dt
   caption('letter',hits===8?(finalTime<2.6?'Eight letters. Eight lights.':'You brought Christmas back.'):hits+' streets shine tonight.')
   let burst=Math.floor(finalTime/.58)
   if(hits>=5&&burst!==Math.floor((finalTime-dt)/.58))sparkFlower(new V(path(708)+(burst%2?1:-1)*(8+burst*1.7),25+burst%3*6,-710),9,burst)
   if(hits===8&&burst>0&&burst<=7&&burst!==Math.floor((finalTime-dt)/.58))play('bell'+(burst-1))
   if(finalTime>=5.6)menu(false)
  }
 }
 fireworks.visible=false;fireCoords.fill(2000)
 // Closed-form fireworks can run in either direction on the rewind clock.
 for(let k of [666,675,684,693])if(hits>=5&&d>=k&&d-k<16&&finalTime<1.45)
  replayFirework(k,(d-k)/11.6+finalTime)
 illuminate()
 music.volume=state==='title'?.5:.23+restored*.06
 let a=-Math.atan(slope(d)),p=level(d)+alt+.18*sin(time*3),t=time*8
 observer=null;cutaway=false;team.visible=true;team.position.set(path(d)+lane,p,-d);team.rotation.set(tilt*.018+.04*cos(time*3)+.21*(level(d+1)-level(d-1)),a-v*.014,-v*.024-.03*sin(time*2),'YXZ')
 pose(wasReverse?0:dt)
 let portrait=cam.aspect<1
 if(state==='title'){
 let angle=.92*sin(time*.31)
 let turn=.5+.5*cos(time*.56)
 let arc=turn*2.91
 cam.position.set((7.76+turn*2.04)*sin(arc-.94),p+2.81+.58*sin(time*.5),-2.4+(7.85+turn*2.04)*cos(arc-.94))
 cam.lookAt(portrait?new V(0,p-1.43,-2):new V(-2.35+turn*2.25,p+1.51,-4.72+turn*4.61))
 }else{
 let focus=homes.find(h=>h.d>d-6),swing=focus?Math.sign(focus.offset)*Math.max(0,1-abs(focus.d-d-17)/27):0
 let end=clamp((d-650)/46,0,1)
 cam.position.set(path(d-9)+clamp(lane*.82+swing*(portrait?3:5),-10,10)+end*6,p+5.15+max(0,level(d-9)-p)*.24+abs(swing)*2.4+end*3.5,-d+(portrait?10:9.5)+end*8)
 view+=(Number(orbit&&state==='run')-view)*(1-exp(-dt*5))
 let pivot=new V(path(d+14)+lane*.68,p-1.95-abs(swing)*1.52+end*10,-d-14)
 if(view>.001){
 let around=team.localToWorld(new V(angleSide*(portrait?11:7.9),2.78,-6.55))
 cam.position.lerp(around,view);pivot.lerp(team.localToWorld(new V(0,1.46,-2.39)),view)
 }
 if(watch&&state==='run'&&!reverse){
 let h=homes.find(h=>h.light.visible&&time-h.litAt<3.25&&h!==homes[7])
 if(h){
 observer=h
 let u=time-h.litAt
 cam.position.set(h.x+sin(u-.5),2.65,-h.d+(portrait?13.2:9.6))
 pivot.set(h.x,2.44,-h.d+4.9)
 }
 }
 if(homes[7].light.visible&&time-homes[7].litAt<2.65){
 let h=homes[7],u=(time-h.litAt)/2.65
 cutaway=true;team.visible=false
 cam.position.set(h.x+(portrait?1.24:1.9)-u*(portrait?.17:.88),2.57,-h.d+(portrait?8.18:7.67)-u*.75)
 pivot.set(h.x+(portrait?1.14:1.03),2.24+u*.17,-h.d+5.0)
 }
 if(finalTime){
 let u=T.MathUtils.smoothstep(finalTime,0,5.35)
 cam.position.lerp(new V(path(680)+12,43,-632),u)
 pivot.lerp(new V(path(688),14,-701),u)
 }
 cam.lookAt(pivot);cam.rotateZ(-v*.004)
 }
 if(closeShot){
 let u=time%12
 let pos=u<4?new V(1.014-.467*u,2.537+.089*sin(u),-2.13):u<8?new V(-4.06+.63*(u-4),2.73,-9.03):new V(-5.84,1.65+.56*cos(u),-6.71+1.68*(u-8))
 let focus=u<4?new V(0,2.425,-.5):u<8?new V(-1.12,2.48,-6.14):new V(0,1.57,-3.08)
 cam.position.copy(team.localToWorld(pos));cam.lookAt(team.localToWorld(focus))
 }
 torch.position.set(-1,3,-2);team.localToWorld(torch.position);if(observer)torch.position.set(observer.x,3.6,-observer.d+7);if(cutaway)torch.position.set(homes[7].x+.24,3.27,-homes[7].d+6.55);torch.intensity=cutaway?4:observer?9:19
 // Keep the porch plaque inside the narrow portrait composition.
 const lastHouse=homes[7],narrow=cutaway&&portrait
 const width=narrow?min(2.08,cam.aspect*4.45):3.46
 lastHouse.board.scale.set(width,width/4,1)
 lastHouse.board.position.x=lastHouse.x+(narrow?1.14:0)
 lastHouse.board.position.y=narrow?3.86:3.55
 cam.updateMatrixWorld();sky.position.copy(cam.position);sky.material.uniforms.clock.value=time
 let anchor=d+15
 moon.target.position.set(path(anchor),6,-anchor)
 moon.position.copy(moon.target.position).add(new V(36,59,-43))
 for(let [o,z,g] of chunks){
 o.castShadow=o.receiveShadow&&z<=d+62&&z>d-72&&g!=='dot'&&g!=='powder'
 o.visible=z<d+(g==='bulb'||g==='halo'?108:169)&&z>d-74
 if(['powder','needles','branch'].includes(g))o.geometry=z>d+75?geom.farFir:geom[g]
 }
 for(let [o,k,orbit] of turning){
 o.visible=k-d<165&&k-d>-20
 if(orbit)o.rotation.y=time*.61+k
 else o.rotation.z=time*.54+k
 }
 wind();crossing();life();updateHud(dt);weather(time-oldTime)
 if(state==='run'&&!wasReverse)remember()
 renderer.render(scene,cam)
}
function pauseFlight(){
 menu(true)
 if(state==='paused')$('start').focus()
}
$('start').onclick=start;$('pause').onclick=pauseFlight
$('sound').onclick=()=>{muted=!muted;if(backGain)backGain.gain.value=muted?0:.45;music.muted=muted;$('sound').textContent=muted?'Sound off':'Sound on';if(!muted&&state==='run'&&!reverse)music.play()}
// Taps act on press. Keyboard and assistive clicks have no pointer click count.
for(const [id,action] of [['drop',drop],['undo',rewind]]){
 $(id).onpointerdown=action
 $(id).onclick=e=>{if(e.detail===0)action()}
}
onkeydown=e=>{
 // Returning alone still lets held Enter click the newly focused Resume button.
 if(e.repeat&&e.key==='Enter'&&e.target.tagName==='BUTTON')e.preventDefault()
 if(e.repeat||reverse)return
 if(e.code==='KeyR')rewind()
 else if(['ArrowUp','KeyW'].includes(e.code))climb=true
 else if(['ArrowDown','KeyS'].includes(e.code))dive=true
 else if(e.code==='KeyV'&&state==='run')watch=true
 else if(e.code==='KeyC'&&state==='run'){orbit=true;angleSide=lane>0?-1:1}
 else if(['ArrowLeft','KeyA'].includes(e.code))left=true
 else if(['ArrowRight','KeyD'].includes(e.code))right=true
 else {
  if((e.code==='Space'||e.code==='Enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();if(state==='run')drop();else if(state!=='finale')start()}
  if(e.code==='Escape'||e.code==='KeyP'){
   if(state==='run')pauseFlight()
   else if(state==='paused')start()
  }
  return
 }
 // Only flight shortcuts return button focus to the game. Leave Shift+Tab native.
 if(state==='run'&&e.target.tagName==='BUTTON')e.target.blur()
}
onkeyup=e=>{if(['ArrowUp','KeyW'].includes(e.code))climb=false;if(['ArrowDown','KeyS'].includes(e.code))dive=false;if(e.code==='KeyV')watch=false
 if(e.code==='KeyC')orbit=false;if(['ArrowLeft','KeyA'].includes(e.code))left=false;if(['ArrowRight','KeyD'].includes(e.code))right=false}
let down,y0,watch=false,observer=null
onpointerdown=e=>{if(state==='run'&&!reverse&&!e.target.closest('button')){down=e.clientX;y0=e.clientY}}
onpointermove=e=>{if(!reverse&&down!=null&&(drag!==null||abs(e.clientX-down)>4||abs(e.clientY-y0)>12)){drag=e.clientX;touchY=clamp((y0-e.clientY)/45,-2.4,4)}}
onpointerup=e=>{if(down!=null&&drag===null)drop();down=drag=touchY=null}
onpointercancel=()=>down=drag=touchY=null
onblur=()=>{if(state==='run'&&!manual)menu(true)}
const manual=location.search.includes('capture'),closeShot=location.search.includes('portraits')
 if(closeShot)document.querySelectorAll('main,aside,#hud,#shade').forEach(o=>o.style.display='none')
async function init(){
 music=new Audio(asset('midnight.mp3'));music.loop=false;music.volume=.66
 for(let n of ['hit','throw','miss','bonus',...Array.from({length:7},(_,i)=>'bell'+i)])fx[n]=new Audio(asset(n+'.mp3'))
 const models=await Promise.all(['sleigh','deer','parcel','holly','baker','skater','keeper'].map(async n=>(await gltf.loadAsync(asset(n+'.glb'))).scene))
 populate(scene,models.splice(3));models.forEach(finishModel);rig(models);tailoring()
 team.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
 await Promise.all(Object.entries({wood:'dark_wooden_planks',brick:'brick_wall_02',white:'snow_02',wall:'grey_plaster',stone:'cobblestone_01',rock:'rock_face'}).map(async ([n,id])=>{
 let [map,normalMap,roughnessMap]=await Promise.all(['albedo','normal','arm'].map(async suffix=>{
 let p=await loader.loadAsync(asset(id+'_'+suffix+'.jpg'));p.wrapS=p.wrapT=T.RepeatWrapping;p.repeat.set(n==='white'?2:3,n==='white'?1:2);return p
 }))
 map.colorSpace=T.SRGBColorSpace;mats[n]=new T.MeshStandardMaterial({map,normalMap,roughnessMap,normalScale:new T.Vector2(.52,.52),color:n==='white'?0xffffff:0xe6dad2})
 }))
 atmosphere();village();parcel.position.set(-1,15,0);scene.add(parcel);frame(0);scene.remove(parcel);parcel.position.setScalar(0);frame(0);ready=true;$('start').disabled=false;$('start').textContent='Begin flight　 →'
 let last=performance.now()
 function loop(now){frame(min(.075,(now-last)/1000));last=now;requestAnimationFrame(loop)}
 if(manual)window.tick=dt=>{frame(dt);return {state,d,lane,idx,hits,points,reverse,charges,restored,alt,bells,medals,mode,skin,ghost:echo.count,watching:!!observer,cutaway,calls:renderer.info.render.calls}}
 else requestAnimationFrame(loop)
}
init().catch(e=>{console.error(e);$('start').textContent='Loading failed · Reload'})
