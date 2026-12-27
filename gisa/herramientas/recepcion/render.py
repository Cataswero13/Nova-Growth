import bpy,sys,time;S=sys.argv[1];sys.path.insert(0,S);import camara
bpy.ops.wm.open_mainfile(filepath=S+'/recepcion.blend');sc=bpy.context.scene
# args: salida vertical ancho alto muestras t1,t2,...
sal,ve,w,h,sp=sys.argv[2],sys.argv[3]=='v',*map(int,sys.argv[4:7]);T=sys.argv[7].split(',')
sc.render.resolution_x,sc.render.resolution_y=w,h;sc.cycles.samples=sp;sc.render.image_settings.file_format='PNG'
import os
for t in T:
    f=f'{sal}-{t}.png' if t[0].isalpha() else f'{sal}-{float(t):.4f}.png'
    if os.path.exists(f): continue
    n=t[0].isalpha();camara.extra(sc.camera,t) if n else camara.aplicar(sc.camera,float(t),ve);sc.render.filepath=f'{sal}-{t}.png' if n else f'{sal}-{float(t):.4f}.png';a=time.time();bpy.ops.render.render(write_still=True);print('T',t,round(time.time()-a,1),flush=True)
