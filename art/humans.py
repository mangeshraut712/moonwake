"""Hearth. Blender character workshop. X right, -Y forward, Z up. Run python art/humans.py."""
import bpy as B, math as M,random,os
from mathutils import Vector as V
from math import sin,cos,pi
random.seed(42); R=random.uniform
B.ops.wm.read_factory_settings(use_empty=True)
out=os.path.abspath('public/assets')+'/'
materials={}
def mat(key,color,metal=0,rough=.64,emit=0):
 m=B.data.materials.new(key);m.use_nodes=True; bs=m.node_tree.nodes.get('Principled BSDF')
 c=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 for n,v in [('Base Color',c),('Metallic',metal),('Roughness',rough),('Emission Color',c),('Emission Strength',emit)]:bs.inputs[n].default_value=v
 materials[key]=m
for k,c in dict(wine='76122b',red='ca1627',velvet='a00621',fur='fff5d6',wool='e4ccaa',skin='eb9a72',cheek='cc573f',eyes='1a1013',boot='351c21',oak='54222a',teal='05615e',blue='176785',green='185445',fox='864224',coat='5b3020',fawn='b87b50',cream='edd6af',horn='ce9659',ink='120e1a',paper='ffe5b5',white='f7fbff',pine='183937',spruce='215451',ice='bbd5ed').items():mat(k,c)
mat('brass','ffa942',.66,.24);mat('leaf','ffdf75',.38,.31,.2);mat('enamel','a30e19',.22,.24);mat('wick','ff881d',0,.35,4);mat('fire','ffca62',0,.26,3);mat('ruby','e4140a',.2,.3,1.8)
parts=[]
def add(ob,m,smooth=True):
 ob.data.materials.append(materials[m]);parts.append(ob)
 if smooth and ob.type=='MESH':
  for p in ob.data.polygons:p.use_smooth=True
 return ob
def ell(m,x,y,z,a,b,c,rx=0,ry=0,rz=0,n=14):
 B.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=max(5,n//2+1),location=(x,y,z))
 o=add(B.context.object,m);o.scale=(a,b,c);o.rotation_euler=(rx,ry,rz);return o
def box(m,x,y,z,a,b,c,bv=.02,rx=0,ry=0,rz=0):
 B.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=add(B.context.object,m,False)
 for pt in o.data.vertices:pt.co.x*=a;pt.co.y*=b;pt.co.z*=c
 o.rotation_euler=(rx,ry,rz)
 if bv:
  b=o.modifiers.new('Hand planed','BEVEL');b.width=bv;b.segments=3;b.harden_normals=True
 return o
def line(m,pts,r,radii=None,smooth=True):
 cu=B.data.curves.new('Bent','CURVE');cu.dimensions='3D';cu.resolution_u=5;cu.bevel_depth=r;cu.bevel_resolution=2;cu.use_fill_caps=True
 s=cu.splines.new('BEZIER' if smooth else 'POLY');v=s.bezier_points if smooth else s.points;v.add(len(pts)-1)
 for i,p in enumerate(pts):
  v[i].co=p if smooth else (*p,1)
  if smooth:v[i].handle_left_type=v[i].handle_right_type='AUTO'
  if radii:v[i].radius=radii[i]
 o=B.data.objects.new('Bent',cu);B.context.collection.objects.link(o);return add(o,m)
def rod(m,p,q,r,end=1):
 return line(m,[p,q],r,[1,end],False)
def obj(name,p=(0,0,0)):
 B.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 B.context.view_layer.objects.active=parts[0]
 B.ops.object.convert(target='MESH');B.ops.object.join()
 o=B.context.object;o.name=name
 B.ops.object.transform_apply(location=False,rotation=True,scale=True)
 B.context.scene.cursor.location=p;B.ops.object.origin_set(type='ORIGIN_CURSOR');B.context.scene.cursor.location=(0,0,0)
 parts.clear();return o
for m,c in dict(cocoa='46202a',chestnut='812e19',curl='ba5526',umber='462223',lips='9e323b',blush='f1816b',warm='ffb18b',brown='b8674d',tan='e89864',iris='297677',midnight='163458',mist='94dbdc',berry='b71939',rose='e53042',snow='fff5df',sea='076057',pinecone='6a351e',plum='752148',oat='ecd2a9',jade='089382',button='ffd36b',cider='cd691e',braid='e19c48',ash='ada29f',high='ffffff',inkblue='112440').items():mat(m,c)
mat('weave','ffffff')
# Elliptical tailored profiles. Each ring is (height, width radius, depth radius, forward shift).
def profile(color,rings,x=0,n=None):
 n=n or (32 if hero else 14)
 v=[];f=[]
 for j,row in enumerate(rings):
  z,w,d,*extra=row
  for i in range(n):
   a=i*2*pi/n
   v.append((x+w*sin(a),-d*cos(a)-(extra[0] if extra else 0),z))
   if j:
    k=(j-1)*n+i;t=(j-1)*n+(i+1)%n
    f.append((k,t,t+n,k+n))
 f.extend([tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))])
 mesh=B.data.meshes.new('tailored');mesh.from_pydata(v,[],f);mesh.update()
 o=B.data.objects.new('tailored',mesh);B.context.collection.objects.link(o);add(o,color)
def E(m,x,y,z,w,d,h,r=0,n=None):
 return ell(m,x,-y,z,w,d,h,ry=r,n=n or (14 if hero else 8))
def thread(m,pts,r,rad=None):
 o=line(m,[(x,-y,z) for x,y,z in pts],r,rad)
 o.data.resolution_u=4 if hero else 2;o.data.bevel_resolution=1 if hero else 0
def band(m,w,d,z,r,x=0,y=0):
 thread(m,[(x+w*sin(a*pi/12),y+d*cos(a*pi/12),z) for a in range(25)],r)
def joint(name,p,parent=None):
 o=obj(name,p)
 if parent:
  o.parent=rig[parent];o.location=V(p)-pivots[parent]
 pivots[name]=V(p);rig[name]=o
 # bake a color attribute to allow one draw per part
 mesh=o.data;attr=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='CORNER')
 palette=[m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value[:] for m in mesh.materials]
 for poly in mesh.polygons:
  for j in poly.loop_indices:attr.data[j].color=palette[poly.material_index]
 mesh.materials.clear();mesh.materials.append(materials['weave'])
 mesh.color_attributes.active_color=attr;mesh.color_attributes.render_color_index=0
def build(name,index):
 global hero,rig,pivots
 hero=index==0;rig={};pivots={}
 skin,hair,coat,trim,scarf=[('warm','chestnut','berry','snow','jade'),('tan','umber','sea','oat','cider'),('brown','cocoa','plum','mist','rose'),('warm','ash','midnight','oat','berry')][index]
 # double-breasted wool coat, scalloped hem and brass fasteners
 profile(coat,[(.522,.231,.161),(.55,.249,.181),(.64,.224,.165),(.81,.185,.153),(.96,.204,.155),(1.04,.206,.132),(1.105,.122,.095),(1.13,.078,.074)])
 band(trim,.238,.175,.555,.018)
 for q in [-1,1]:
  thread(trim,[(q*.092,.143,.717),(q*.163,.119,.661)],.013)
  for j in range(3):E('button',q*.057,.155,.781+j*.08,.018,.013,.018,n=8)
 if hero:
  thread('rose',[(.029,.18,.57),(.03,.157,.8),(.03,.155,1.02)],.007)
  for i in range(-13,14):
   a=i*.115
   thread('button',[(.232*sin(a+t),.171*cos(a+t),.605+.019*cos(45*t)) for t in [-.056,0,.056]],.004)
 E(skin,0,0,1.113,.095,.09,.132)
 for j in range(3):
  E(scarf,0,.004,1.045+j*.026,.217-j*.011,.179,.06,.08*(-1)**j)
 E(scarf,-.124,.145,1.04,.074,.05,.068)
 joint('Body',(0,0,.65))
 profile(scarf,[(.764,.057,.018,.202),(.88,.063,.023,.186),(1.024,.047,.03,.177)],-.128)
 for j in range(2):box(trim,-.128,-.22,.794+.031*j,.109,.01,.012,.003)
 for i in range(6):rod(scarf,(-.174+i*.018,-.203,.777),(-.183+i*.02,-.21,.72),.007)
 joint('Tail',(-.128,-.175,1.02),'Body')
 # rounded cheeks, jaw, ears, swept fringe and hat
 profile(skin,[(1.106,.049,.067,.055),(1.122,.105,.111,.048),(1.157,.155,.144,.037),(1.217,.196,.174,.021),(1.262,.204,.187,.009),(1.34,.211,.193),(1.417,.191,.167),(1.476,.105,.122),(1.505,.04,.04)],n=44 if hero else 16)
 E(hair,0,-.069,1.31,.221,.177,.224)
 for q in [-1,1]:
  E(skin,q*.202,0,1.231,.042,.032,.059)
  E('blush',q*.212,.025,1.232,.023,.014,.035)
  E(hair,q*.188,.062,1.329,.045,.051,.101,-q*.21)
  if hero:
   E('blush',q*.123,.153,1.22,.04,.008,.021,q*.0).rotation_euler.z=q*.72
   for j in range(5):
    x=.091+.012*j
    E('pinecone',q*x,.021+.177*(1-(x/.196)**2)**.5,1.23+.008*sin(j*7),.0036,.004,.0033,n=7)
  if not hero:thread(hair,[(q*.038,.192,1.329),(q*.083,.182,1.345),(q*.14,.14,1.332)],.012,[.48,1,.24])
 E(skin,0,.191,1.239,.032,.023,.028)
 E('blush',0,.205,1.237,.024,.013,.016)
 if not hero:thread('lips',[(-.055,.173,1.192),(0,.19,1.171),(.055,.173,1.192)],.01,[.24,1,.24])
 if index==3:
  for q in [-1,1]:
   E('ash',q*.047,.181,1.209,.068,.026,.025,q*.26)
   thread('brass',[(q*.084+.073*cos(j*pi/12),.209,1.274+.061*sin(j*pi/12)) for j in range(25)],.006)
  rod('brass',(-.018,-.21,1.28),(.018,-.21,1.28),.005)
 if index==2:
  for i in range(14):
   a=i*pi/7;E(hair,.196*sin(a),.177*cos(a),1.386,.064,.062,.079)
 else:
  for j in range(6):
   x=-.15+.055*j
   E(hair,x,.175-.81*x*x,1.42+.02*sin(j*2),.049,.035,.073,-.58)
 cap='rose' if hero else coat
 profile(cap,[(1.393,.217,.212),(1.452,.237,.229),(1.51,.221,.214),(1.56,.173,.161),(1.596,.105,.096),(1.61,.032,.03)])
 band(trim,.222,.215,1.421,.033)
 if hero:
  for i in range(52):
   a=i*pi/26;E(trim,.226*sin(a),.218*cos(a),1.42,.033,.031,.037,.31,n=8)
  for i in range(22):
   a=i*pi/11
   thread('berry',[(r*sin(a),r*cos(a),z) for r,z in [(.232,1.462),(.216,1.507),(.175,1.557),(.084,1.6)]],.005)
  for q in [-1,1]:
   E('sea',-.135+.035*q,.214,1.464,.023,.014,.058,q*.85)
  for j in range(3):E('berry',-.15+j*.018,.235,1.433+j%2*.014,.014,.014,.014)
 E(trim,0,0,1.645,.08,.08,.078)
 if hero:
  for i in range(40):
   a=i*2.4;b=2*i/40-1;r=.067*(1-b*b)**.5
   E('snow',r*cos(a),r*sin(a),1.645+b*.068,.023,.023,.023,n=7)
 if not hero:
  # Each trade has its own hat trim and small accessories
  for j in range(12):
   a=(j-5.5)*.23
   E(trim,.229*sin(a),.229*cos(a),1.493,.012,.013,.019,.4,n=6)
  if index==1:
   for j in [-1,1]:
    E('cocoa',j*.04,.187,1.207,.059,.023,.017,j*.23)
  if index==2:
   for j in [-1,1]:
    E('oat',j*.218,.015,1.259,.047,.085,.085)
    E('rose',j*.247,.017,1.259,.036,.068,.066)
   band('mist',.208,.2,1.53,.012)
 joint('Head',(0,0,1.117),'Body')
 if hero:
  thread('lips',[(-.052,.178,1.196),(0,.19,1.17),(.052,.178,1.196)],.012,[.32,1,.32])
  thread('umber',[(-.057,.18,1.199),(0,.196,1.174),(.057,.18,1.199)],.008,[.2,1,.2])
  thread('snow',[(-.031,.192,1.188),(0,.196,1.18),(.031,.192,1.188)],.003,[.28,1,.28])
  joint('Smile',(0,-.183,1.18),'Head')
  for q in [-1,1]:
   thread(hair,[(q*.038,.192,1.329),(q*.083,.182,1.345),(q*.14,.14,1.332)],.012,[.48,1,.24])
  joint('Brows',(0,-.18,1.337),'Head')
 for q,tag in [(-1,'L'),(1,'R')]:
  x=q*.079
  E('snow',x,.175,1.272,.046,.016,.048,n=20 if hero else 8)
  E('iris' if hero else 'cocoa',x,.189,1.275,.033,.01,.04)
  E('inkblue',x,.197,1.277,.023,.008,.03)
  E('high',x-.009,.205,1.294,.009,.004,.009,n=8)
  if hero:
   E('high',x+.013,.205,1.265,.004,.003,.004,n=7)
   thread('umber',[(x-q*.044,.193,1.284),(x,.19,1.319),(x+q*.043,.17,1.3),(x+q*.058,.158,1.314)],.006,[.2,1,1,.1])
  joint('Eye'+tag,(x,-.18,1.273),'Head')
  if hero:
   for j in range(9):
    x=q*(.205+.008*sin(2*j))
    E(hair if j%2 else 'curl',x,.032+j*.013,1.222-j*.031,.039-j*.001,.043,.048,q*(j%2-.5))
   E('button',q*.206,.144,.964,.031,.03,.02)
   E(hair,q*.21,.151,.922,.027,.022,.05)
   joint('Braid'+tag,(q*.199,-.026,1.258),'Head')
  x=q*.218
  E(coat,x,0,.934,.082,.089,.153,-q*.14)
  E(coat,q*.233,0,.834,.073,.077,.08)
  joint('Arm'+tag,(q*.194,0,1.018),'Body')
  x=q*.236
  E(coat,x,0,.75,.073,.075,.122)
  E(trim,x,0,.66,.079,.082,.044)
  E(scarf,x,.004,.586,.059,.063,.081)
  E(scarf,x-q*.043,.041,.608,.029,.031,.046,-q*.42)
  if hero:
   for a in range(3):
    dx=.028*cos(a*pi/3);dz=.028*sin(a*pi/3)
    rod(trim,(x-dx,-.067,.583-dz),(x+dx,-.067,.583+dz),.0035)
  if hero and q==-1:
   # cream envelope tucked into the left mitten with a wax seal
   box('paper',x,-.079,.647,.214,.013,.146,.005)
   for u in [-1,1]:
    rod('oat',(x+.103*u,-.087,.715),(x,-.088,.641),.003)
   E('berry',x,.088,.641,.023,.006,.023)
   E('button',x,.096,.641,.009,.002,.009)
  joint('Cuff'+tag,(q*.233,0,.833),'Arm'+tag)
  x=q*.101
  E('inkblue',x,0,.487,.087,.09,.18)
  joint('Thigh'+tag,(x,0,.61),'Body')
  E('inkblue',x,0,.286,.07,.072,.134)
  E('boot',x,.005,.174,.078,.083,.121)
  E(trim,x,0,.267,.086,.087,.031)
  E('boot',x,.047,.079,.087,.131,.065)
  box('ink',x,-.043,.033,.173,.25,.053,.024)
  for j in range(3):box('oat',x,-.083,.132+.032*j,.085,.014,.009,.003)
  if index==2:
   box('mist',x,-.05,.002,.018,.291,.023,.005)
  joint('Boot'+tag,(x,0,.352),'Thigh'+tag)
 # Save a neutral, parented game rig and author a looping Blender performance.
 B.ops.export_scene.gltf(export_texcoords=False,filepath=out+name+'.glb',export_format='GLB',export_yup=True,export_animations=False,export_vertex_color='ACTIVE',export_materials='NONE')
 scene=B.context.scene;scene.frame_start=1;scene.frame_end=121;scene.render.fps=30
 for f in sorted(set(range(1,122,5))|{34,36,38,94,96,98}):
  a=(f-1)*pi/60
  rig['Head'].rotation_euler=(.13+.09*sin(2*a),.07*sin(a),.24*sin(a))
  rig['Body'].location.z=.65+.013*sin(4*a)
  for q,t in [(-1,'L'),(1,'R')]:
   rig['Eye'+t].scale.z=.06 if f in [36,96] else 1
   rig['Arm'+t].rotation_euler=(-.28*sin(a*2)*q if not hero else -.24, q*(1.62 if q==1 and hero else .13),0)
   rig['Cuff'+t].rotation_euler=(-.28,q*(1.33+.46*sin(4*a) if q==1 and hero else .1),0)
   rig['Thigh'+t].rotation_euler.x=0 if hero else q*.39*sin(a*2)
   rig['Boot'+t].rotation_euler.x=0 if hero else .51*max(0,-q*cos(2*a))
   if hero:rig['Braid'+t].rotation_euler.y=.13*sin(a*3)
  rig['Tail'].rotation_euler.y=.12*sin(a*3)
  if hero:
   rig['Smile'].scale.z=1+.31*sin(2*a)
   rig['Brows'].location.z=.22+.008*sin(2*a)
  for o in rig.values():
   for prop in ['rotation_euler','location','scale']:o.keyframe_insert(data_path=prop,frame=f)
 scene.frame_set(1)
 # Vertex-color preview in Material mode.
 material=materials['weave'];nodes=material.node_tree.nodes
 if not nodes.get('Tint'):
  vc=nodes.new('ShaderNodeVertexColor');vc.name='Tint';vc.layer_name='Tint'
  material.node_tree.links.new(vc.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
 B.ops.wm.save_as_mainfile(filepath=os.path.abspath('art/'+name+'.blend'),compress=True)
 print(name,len(rig),sum(len(o.data.polygons) for o in rig.values()),flush=True)
 B.ops.object.select_all(action='SELECT');B.ops.object.delete(use_global=False)
for i,n in enumerate(['holly','baker','skater','keeper']):build(n,i)
