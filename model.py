import bpy as b,math,os
from math import sin,cos,pi
from mathutils import Vector
P=os.path.dirname(os.path.abspath(__file__))+'/'
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version=0
s=b.context.scene
s.unit_settings.system='METRIC'
def col(name):
 global C
 C=b.data.collections.new(name);s.collection.children.link(C)
def mat(name,rgb,metal=0,rough=.2):
 m=b.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*rgb,1)
 p=m.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=m.diffuse_color;p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 return m
def prm(m):return m.node_tree.nodes['Principled BSDF']
glass=mat('Optical glass',(.993,.989,1),0,.034);prm(glass).inputs['Transmission Weight'].default_value=1;prm(glass).inputs['IOR'].default_value=1.46
gold=mat('Champagne • polished',(.77,.574,.395),.87,.18)
alu=mat('Satin titanium',(.606,.569,.55),.9,.208)
chrome=mat('Silver highlight',(.824,.808,.805),.96,.119)
edge=mat('Pale violet reflector',(.453,.414,.542),.68,.186)
black=mat('Graphite',(.031,.028,.029),.31,.351)
felt=mat('Anti-slip silicone',(.047,.046,.042),.01,.59)
cream=mat('Porcelain rear',(.704,.665,.606),.32,.306)
def mesh(name,v,f,m):
 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=b.data.objects.new(name,me);C.objects.link(o);me.materials.append(m)
 for p in me.polygons:p.use_smooth=len(p.vertices)==4
 return o
def ring(w,h,r,N=26):
 return [((w/2-r)*x+r*cos((j+i/N)*pi/2),(h/2-r)*z+r*sin((j+i/N)*pi/2)) for j,(x,z) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for i in range(N+1)]
def extrude(name,w,h,r,d,e,pos,m,flat=False):
 v=[];f=[];n=108
 for j in range(14):
  t=pi/2*(j/6 if j<=6 else 1+(j-7)/6)
  trim=e*(1-sin(t));y=(-d/2+e if j<=6 else d/2-e)-e*cos(t)
  for i,(x,z) in enumerate(ring(w-2*trim,h-2*trim,max(.00005,r-trim))):
   v.append((x,y,z))
   if j:
    a=(j-1)*n+i;q=(j-1)*n+(i+1)%n;f.append((a,a+n,q+n,q))
 f.extend([tuple(range(n)),tuple(reversed(range(13*n,14*n)))])
 o=mesh(name,v,f,m);o.location=pos
 if flat:o.rotation_euler.x=-pi/2
 return o
def tube(name,w,h,r,y,z0,a,m):
 v=[];f=[];n=108
 for j in range(10):
  t=j*pi/5;d=a*cos(t)
  for i,(x,z) in enumerate(ring(w+2*d,h+2*d,r+d)):
   v.append((x,y+a*sin(t),z+z0));k=j*n+i;q=j*n+(i+1)%n;f.append((k,(k+n)%(10*n),(q+n)%(10*n),q))
 return mesh(name,v,f,m)
def drum(name,x,y,z,r,h,m,e=.006,N=96):
 b.ops.mesh.primitive_cylinder_add(vertices=N,radius=r,depth=h,location=(x,y,z));o=b.context.object;o.name=name;s.collection.objects.unlink(o);C.objects.link(o);o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 bvl=o.modifiers.new('Rolled edge','BEVEL');bvl.width=e;bvl.segments=4
 return o
col('01   ·   Optical body')
Z=1.231
case=extrude('Crystal casing',5.14,2.206,.505,1.122,.13,(0,0,Z),glass)
case.visible_shadow=False
extrude('Chassis',4.59,1.856,.365,.734,.092,(0,.041,Z),alu)
extrude('Rear access panel',4.435,1.725,.314,.039,.014,(0,.415,Z),cream)
tube('Rear seam',4.46,1.738,.317,.43,Z,.012,gold)
tube('Front silver lip',4.696,1.955,.391,-.431,Z,.016,chrome)
tube('Display gasket',4.575,1.87,.367,-.445,Z,.018,gold)
tube('Outer reflection',4.96,2.061,.449,-.363,Z,.009,edge)
tube('Rear reflection',4.916,2.034,.451,.374,Z,.012,chrome)
col('02   ·   Mountain dial')
screens=[]
for i,n in enumerate(['08.34 Dawn','12.51 Day','17.37 Dusk','21.57 Night']):
 m=mat(n,(.009,.009,.009),0,.54);m.use_fake_user=True
 nd=m.node_tree.nodes;ln=m.node_tree.links.new;pr=prm(m)
 tx=nd.new('ShaderNodeTexImage');tx.location=(-470,270);tx.image=b.data.images.load(P+'dial'+str(i)+'.png');tx.image.pack()
 ln(tx.outputs[0],pr.inputs['Emission Color']);pr.inputs['Emission Strength'].default_value=.99
 pr.inputs['Specular IOR Level'].default_value=.034
 screens.append(m)
W,H=4.586,1.879
pts=ring(W,H,.366);o=mesh('Display • select material to change time',[(x,-.453,z) for x,z in pts],[tuple(range(108))],screens[0]);o.location.z=Z
me=o.data;uv=me.uv_layers.new()
for loop in me.loops:
 x,z=pts[loop.vertex_index];uv.data[loop.index].uv=(.012+x/W*.976+.488,.5+z/H*.976)
col('03   ·   Plinth')
extrude('Foot pad',4.686,.917,.228,.052,.016,(0,0,.026),felt,True)
extrude('Light break',4.856,.952,.233,.058,.011,(0,0,.055),black,True)
extrude('Brushed plinth',4.94,1.001,.254,.238,.036,(0,0,.182),alu,True)
extrude('Polished edge',4.888,.958,.229,.016,.006,(0,0,.294),chrome,True)
extrude('Power inset',.346,.108,.053,.02,.005,(0,.505,.181),black)
extrude('Power contact',.214,.025,.011,.018,.004,(0,.517,.181),gold)
col('04   ·   Knurled crown')
x,y=1.753,.012
for z,r,h,m,n in [(2.343,.333,.034,chrome,'Seat'),(2.375,.202,.054,black,'Shaft'),(2.493,.243,.226,alu,'Crown'),(2.603,.236,.019,chrome,'Top rim'),(2.614,.215,.01,alu,'Crown cap')]:
 drum(n,x,y,z,r,h,m)
v=[];f=[];N=160
for j in range(17):
 for i in range(N):
  t=i*pi*2/N;r=.245+.008*((i+j)%2)
  v.append((x+r*cos(t),y+r*sin(t),2.407+j*.0112))
  if j:
   a=(j-1)*N+i;k=(j-1)*N+(i+1)%N;f.extend([(a,k,k+N),(a,k+N,a+N)] if (i+j)%2 else [(a,k,a+N),(k,k+N,a+N)])
mesh('Diamond grip',v,f,alu)
extrude('Crown index',.018,.069,.008,.006,.002,(x,y-.147,2.62),black,True)
b.ops.object.select_all(action='DESELECT')
for ob in s.objects:ob.select_set(True)
b.ops.export_scene.gltf(filepath=P+'Sola.glb',use_selection=True,export_apply=True)
col('05   ·   Lighting studio')
extrude('Warm studio',290,290,3,.2,.05,(0,0,-.108),mat('Sandstone',(.56,.47,.405),.1,.35),True)
s.world=b.data.worlds.new('Daylight');s.world.color=(.65,.685,.753)
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def panel(p,sz,sy,energy,rgb):
 b.ops.object.light_add(type='AREA',location=p);o=b.context.object;aim(o,(0,0,1));o.data.energy=energy;o.data.color=rgb;o.data.shape='RECTANGLE';o.data.size=sz;o.data.size_y=sy
panel((-5,-3,5),1.34,5,470,(1,.81,.64));panel((5,1,3),1.1,4,320,(.785,.85,1));panel((-2,3,6),5,3,530,(1,.91,.83))
b.ops.object.camera_add(location=(5.1,-15,4.024));c=b.context.object;aim(c,(0,0,1.23));c.data.lens=91;s.camera=c
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.cycles.max_bounces=8;s.cycles.transmission_bounces=7
s.render.resolution_x=1200;s.render.resolution_y=730;s.render.resolution_percentage=100;s.view_settings.view_transform='Khronos PBR Neutral'
for area in b.context.screen.areas:
 if area.type=='VIEW_3D':
  v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.overlay.show_overlays=False;v.shading.color_type='MATERIAL'
b.ops.wm.save_as_mainfile(filepath=P+'Sola.blend',compress=True)
s.render.filepath=P+'Studio.png';b.ops.render.render(write_still=True)
