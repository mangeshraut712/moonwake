// Exercise the actual exported joints, independent of presentation frame rate.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
// Match the game's bundler while keeping the Three.js runtime shared.
const result=await build({entryPoints:['src/neighbors.js'],bundle:true,format:'esm',write:false,external:['three']})
const code=result.outputFiles[0].text.replaceAll('"three"',JSON.stringify(import.meta.resolve('three')))
const {populate,animateNeighbors}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const gltf=new GLTFLoader()
const models=await Promise.all(['holly','baker','skater','keeper'].map(async n=>{
 const bytes=await readFile('public/assets/'+n+'.glb')
 return (await gltf.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
}))
const scene=new T.Scene()
populate(scene,models)
const homes=Array.from({length:8},(_,i)=>({x:i,litAt:1,light:{visible:true}}))
let citizens=[{k:4,home:homes[7],side:1,b:.5,size:1},{k:5,side:1,home:homes[0],b:.3,size:1},{k:5,skate:true,b:1,size:1},{k:6,home:homes[0],side:-1,b:2,size:1}]
const sample=time=>{
 animateNeighbors({citizens,homes,time,d:4,path:()=>0,team:new T.Object3D(),warmth:()=>1,move:()=>{},cutaway:true,observer:null})
 return models.map(o=>Object.fromEntries(o.children.flatMap(()=> {
  let parts=[]
  o.traverse(n=>{if(n.isMesh)parts.push([n.name,n.matrixWorld.toArray()])})
  return parts
 })))
}
const before=sample(1),after=sample(1.66)
for(let [i,actor] of before.entries()){
 for(let k of ['Head','ArmR','CuffL','Tail','BootR',...(i===0?['EyeR','Smile','Brows','BraidL']:[])]){
  assert(after[i][k].every(Number.isFinite))
  assert.notDeepEqual(actor[k],after[i][k])
 }
}
assert.deepEqual(before,sample(1))
assert.deepEqual(after,sample(1.66))
console.log('All four exported rigs move and reproduce their joint matrices exactly after rewind.')
