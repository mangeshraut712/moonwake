import * as T from 'three'
const {sin,cos,PI,abs,max,min}=Math
const smooth=T.MathUtils.smoothstep
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.77})
cloth.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
 s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 weave=vec2(localP.x+.27*localP.z,localP.y);
 float yarn=.065*sin(weave.x*804.+sin(weave.y*380.)*1.6)*cos(weave.y*630.);
 diffuseColor.rgb*=1.+yarn*(1.-smoothstep(.001,.004,length(fwidth(weave))));`)
}
const people=new T.Group()
const population=[]
const shades=[0xffffff,0xd4e9ff,0xffe2b3,0xe3ceff].map(c=>new T.Color(c))
// Use the Blender hierarchy as a pose calculator. Each joint shares one draw
// across the whole cast for that role, including eyes and boots.
export function populate(scene,models){
 scene.add(people)
 for(let [i,root] of models.entries()){
  const parts=[],bones={}
  root.traverse(o=>{
   if(!o.isMesh)return
   if(!o.geometry.getAttribute('color'))throw Error('Missing Blender tint on '+o.name)
   const m=new T.InstancedMesh(o.geometry,cloth,i?64:1)
   m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.setColorAt(0,shades[0]);m.receiveShadow=true
   m.castShadow=i===0
   people.add(m);bones[o.name]=o;parts.push([o,m])
  })
  population.push({root,bones,parts,count:0})
 }
}
export function reflections(show){people.visible=show}
export function animateNeighbors({citizens,homes,time,d,path,team,warmth,move,cutaway,observer}){
 for(let cast of population)cast.count=0
 for(let [i,c] of citizens.entries()){
  let {k,side,b,size,bridge,skate,home}=c
  let holly=home===homes[7]
  if(holly&&side<0)continue
  if((k<d-17&&!(holly&&cutaway)&&observer!==home)||k>d+81||(!home&&warmth(k)<.26))continue
  const role=holly?0:skate?2:home?1+((homes.indexOf(home)+(side===1?0:2))%3):1+(i%3)
  let cast=population[role],{root,bones:r}=cast
  let t=time,phase=b*5.7+i,a=t*(skate?.62:bridge?.178:.55)+b
  let x=home?home.x+(holly?1.14:side*2.47):bridge?path(k)+8.5*sin(a):skate?path(k)+4.76*cos(a):path(k)+side*(10.9+1.62*sin(b))
  let z=-k+(skate?5.53*sin(a):bridge?sin(b):home?1:1.45*cos(a))
  let y=home?1.31:bridge?4:skate?.14:.82
  const arrived=home?.light.visible?time-home.litAt:-1
  const excitement=smooth(arrived,0,.45)*(1-smooth(arrived,2.9,4.5))
  const cheer=holly?excitement:home?smooth(arrived,.02+.075*(i%4),.48+.13*(i%4))*(1-smooth(arrived,2.7,4)):
    (1-smooth(abs(k-d),3,22))*warmth(k)
  const breath=sin(t*3.5+phase)
  const height=holly?.92:size*(role===3?1.09:1)
  const step=skate?time*3.2+b:bridge?sin(a)*24/height:cos(a)*5/height
  let stride=home?0:skate?.34:bridge?.49*abs(cos(a)):.31*abs(sin(a))
  let face=home?0:skate?Math.atan2(-4.76*sin(a),5.53*cos(a)):bridge?PI*.5*cos(a)*min(5,1/max(.2,abs(cos(a)))):PI*(.5+.5*Math.tanh(sin(a)*5))
  if(home)face=holly?-.16:-side*.16
  let turn=Math.atan2(team.position.x-x,team.position.z-z)-face
  turn=Math.atan2(sin(turn),cos(turn))
  let glance=holly?.21+.22*sin(arrived*2.35):T.MathUtils.clamp(turn,-.72,.72)*(1-smooth(abs(k-d),10,38))
  if(home&&observer===home)glance=-side*.21+.19*sin(2.2*t+phase)
  let lift=holly?.08+.16*smooth(arrived,0,.34)-.12*smooth(arrived,1.06,1.7):.08+cheer*(home?.21:.36)
  let bounce=cheer*.029*(1+sin(t*9+phase))
  if(holly)bounce=.095*sin(PI*smooth(arrived,.13,.56))
  root.position.set(x,y,z);root.scale.setScalar(height);root.rotation.y=face
  move('shadow',x,y+.018,z,1.53*height,1.34*height,1,0,'halo',-PI/2)
  r.Body.position.y=.65+.005*breath+bounce-stride*.093*sin(step)**2
  r.Body.rotation.set((skate?.19:.035)-.065*cheer,.12*stride*sin(step),skate?.18*cos(step):.034*cheer*sin(t*4+phase))
  r.Head.rotation.set(-lift+.036*sin(t*4+phase),glance+.07*sin(t*1.85+phase),.065*sin(t*2+phase)+.064*cheer)
  let blink=holly&&arrived>=0?abs(arrived-.66):abs(((t+phase)%(3+i%4*.43))-1.6)
  let openness=.055+.945*smooth(blink,0,.095)
  r.Tail.rotation.set(-.14-.08*breath,-.12,.21*sin(t*4+phase)+.16*cheer)
  for(let q of [-1,1]){
   const tag=q===1?'R':'L'
   let swing=q*sin(step)*stride,back=max(0,-q*cos(step))
   let leading=holly||i%2===0?1:-1
   let wave=cheer*(q===leading?1:skate?.3:0)
   if(!holly)wave*=.87+.13*sin(4*t+phase)
   let mitten=sin((holly?9.5:6+i%5)*t+phase)
   r['Eye'+tag].scale.y=openness
   r['Thigh'+tag].rotation.set(-swing-.22*stride*back,0,q*(skate?.22+.16*sin(step):.038))
   r['Boot'+tag].rotation.x=stride*back*.97
   r['Arm'+tag].rotation.set(.73*swing-.18-.27*wave,0,q*(.13+wave*1.55+(skate?.75+.26*mitten:0)))
   r['Cuff'+tag].rotation.set(-.32-.15*breath-.35*wave,0,q*(.06+wave*(1.24+.52*mitten)))
   if(!holly&&role===3&&home&&cheer>.01){
    // The clock keeper tips his head and raises his mitten to his cap.
    r.Head.rotation.x+=.14*cheer
    if(q===leading)r['Cuff'+tag].rotation.z=q*cheer*1.85
   }
   if(holly&&q===-1){
    r.ArmL.rotation.x=-.25-.17*cheer
    r.CuffL.rotation.z=.31+.42*cheer
    r.CuffL.rotation.x=-.16
   }
   if(holly)r['Braid'+tag].rotation.set(-.14-.08*breath,0,q*.07+.14*sin(t*5.1+q)-bounce*q)
  }
  if(holly){
   const smile=smooth(arrived,.12,.75)
   r.Smile.scale.set(.7+.32*smile,.95,.41+smile*(.8+.2*sin(t*5)))
   r.Brows.position.y=.22+.012*excitement-.008*(1-openness)
   r.Brows.rotation.z=.04*sin(t*3.8)
  }
  root.updateMatrixWorld(true)
  if(cast.count>=cast.parts[0][1].instanceMatrix.count)throw Error('Crowd allocation exceeded')
  for(let [joint,batch] of cast.parts){
   batch.setMatrixAt(cast.count,joint.matrixWorld)
   batch.setColorAt(cast.count,shades[holly?0:i%4])
  }
  cast.count++
 }
 for(let cast of population)for(let [,batch] of cast.parts){
  batch.visible=!!cast.count;batch.count=cast.count
  if(!cast.count)continue
  for(let attr of [batch.instanceMatrix,batch.instanceColor]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,cast.count*attr.itemSize);attr.needsUpdate=true
  }
 }
}
