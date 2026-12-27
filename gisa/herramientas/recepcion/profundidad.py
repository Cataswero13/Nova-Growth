# Profundidad y camara de los 161 momentos. args: S, h|v, ancho, alto
import bpy,sys,json,time;S=sys.argv[1];sys.path.insert(0,S);import camara
bpy.ops.wm.open_mainfile(filepath=S+'/recepcion.blend');sc=bpy.context.scene;f=sys.argv[2];w,h=int(sys.argv[3]),int(sys.argv[4])
m=bpy.data.materials.new('z')
try: m.use_nodes=True
except Exception: pass
t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');c=t.nodes.new('ShaderNodeCameraData');d=t.nodes.new('ShaderNodeMath');d.operation='DIVIDE';d.inputs[1].default_value=25
t.links.new(c.outputs['View Z Depth'],d.inputs[0]);t.links.new(d.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],o.inputs[0])
for l in list(bpy.data.objects):
    if l.type=='LIGHT': bpy.data.objects.remove(l)
sc.view_layers[0].material_override=m;sc.render.resolution_x,sc.render.resolution_y=w,h
y=sc.cycles;y.samples=1;y.use_denoising=False;y.max_bounces=0;y.pixel_filter_type='BOX';y.filter_width=.01;sc.camera.data.dof.use_dof=False
sc.view_settings.view_transform='Raw';sc.view_settings.look='None';sc.view_settings.exposure=0
i=sc.render.image_settings;i.file_format='PNG';i.color_mode='BW';i.color_depth='16'
C=[]
for k in range(161):
    camara.aplicar(sc.camera,k/32,f=='v');bpy.context.view_layer.update();M=sc.camera.matrix_world.inverted()
    C.append(dict(m=[list(r) for r in M],l=sc.camera.data.lens))
    a=time.time();sc.render.filepath=f'{S}/z/{f}-{k:03d}.png';bpy.ops.render.render(write_still=True)
    if k%40==0: print('Z',k,round(time.time()-a,2),flush=True)
json.dump(C,open(f'{S}/z/{f}.json','w'));print('Z listo',f)
