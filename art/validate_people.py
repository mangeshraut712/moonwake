import bpy,os,json,struct
for name in ('holly','baker','skater','keeper'):
 bpy.ops.wm.open_mainfile(filepath=os.path.abspath('art/'+name+'.blend'))
 scene=bpy.context.scene
 frames=[]
 for f in [1,16,36,57,74,121]:
  scene.frame_set(f)
  frames.append({o.name:o.matrix_world.copy() for o in scene.objects})
 def diff(a,b):return max(abs(a[i][j]-b[i][j]) for i in range(4) for j in range(4))
 assert max(diff(frames[0][k],frames[-1][k]) for k in frames[0])<.0001
 for k in ['Head','ArmR','CuffR','Tail','EyeR','BootR']:
  assert max(diff(m[k],frames[0][k]) for m in frames)>.003,k
 assert frames[2]['EyeR'].to_scale().z<.1
 with open('public/assets/'+name+'.glb','rb') as f:
  f.seek(12);n=struct.unpack('<I',f.read(4))[0];f.read(4);data=json.loads(f.read(n))
 assert set(frames[0])==set(o['name'] for o in data['nodes'])
 prim=[p for m in data['meshes'] for p in m['primitives']]
 assert all('COLOR_0' in p['attributes'] for p in prim)
 print(name,len(prim),'parts',sum(data['accessors'][p['indices']]['count']//3 for p in prim),'triangles, loop and blink OK')
