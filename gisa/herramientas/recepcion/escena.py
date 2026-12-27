import bpy,json,math,sys,random
from mathutils import Vector
from svgelements import Path
S=sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;col=sc.collection;random.seed(7)
P=json.load(open(S+'/logo/paths.json'))
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
# ---------- materiales
def mat(n):
    m=bpy.data.materials.new(n)
    try: m.use_nodes=True
    except Exception: pass
    t=m.node_tree;b=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');return m,t,b
def cobre(n,c,r=.24,an=.0):
    m,t,b=mat(n);b.inputs['Base Color'].default_value=lin(c);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=r
    tc=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(6,260,260)
    no=t.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.2;no.inputs['Detail'].default_value=4
    mr=t.nodes.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=r-.07;mr.inputs['To Max'].default_value=r+.1
    t.links.new(tc.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],no.inputs['Vector']);t.links.new(no.outputs[0],mr.inputs[0]);t.links.new(mr.outputs[0],b.inputs['Roughness']);return m
def madera(n,c0,c1,c2,esc=(.55,9,9),rug=.5,bump=.12,eje='x'):
    m,t,b=mat(n);N=t.nodes;L=t.links.new
    g=N.new('ShaderNodeNewGeometry');oi=N.new('ShaderNodeObjectInfo');cm=N.new('ShaderNodeCombineXYZ')
    ml=N.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=37;L(oi.outputs['Random'],ml.inputs[0])
    for i in range(3): L(ml.outputs[0],cm.inputs[i])
    ad=N.new('ShaderNodeVectorMath');L(g.outputs['Position'],ad.inputs[0]);L(cm.outputs[0],ad.inputs[1])
    mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=esc;L(ad.outputs[0],mp.inputs[0])
    n1=N.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.6;n1.inputs['Detail'].default_value=8;n1.inputs['Roughness'].default_value=.62;n1.inputs['Distortion'].default_value=.9;L(mp.outputs[0],n1.inputs['Vector'])
    mp2=N.new('ShaderNodeMapping');mp2.inputs['Scale'].default_value=tuple(e*(1.5 if e<2 else 14) for e in esc);L(ad.outputs[0],mp2.inputs[0])
    n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=1.5;n2.inputs['Detail'].default_value=5;L(mp2.outputs[0],n2.inputs['Vector'])
    mx=N.new('ShaderNodeMath');mx.operation='MULTIPLY_ADD';mx.inputs[1].default_value=.35;L(n2.outputs[0],mx.inputs[0]);L(n1.outputs[0],mx.inputs[2])
    rp=N.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].position=.42;e[0].color=lin(c0);e[1].position=.88;e[1].color=lin(c2);k=e.new(.64);k.color=lin(c1);L(mx.outputs[0],rp.inputs[0])
    hs=N.new('ShaderNodeHueSaturation');mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.68;mr.inputs['To Max'].default_value=1.28;L(oi.outputs['Random'],mr.inputs[0]);L(mr.outputs[0],hs.inputs['Value']);L(rp.outputs[0],hs.inputs['Color']);L(hs.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rug
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.01;L(mx.outputs[0],bp.inputs['Height']);L(bp.outputs[0],b.inputs['Normal']);return m
def marmol(n,r=.1):
    m,t,b=mat(n);N=t.nodes;L=t.links.new;g=N.new('ShaderNodeNewGeometry')
    n1=N.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=.9;n1.inputs['Detail'].default_value=9;n1.inputs['Roughness'].default_value=.6;n1.inputs['Distortion'].default_value=1.6;L(g.outputs['Position'],n1.inputs['Vector'])
    a=N.new('ShaderNodeMath');a.operation='SUBTRACT';a.inputs[1].default_value=.5;L(n1.outputs[0],a.inputs[0]);ab=N.new('ShaderNodeMath');ab.operation='ABSOLUTE';L(a.outputs[0],ab.inputs[0])
    rp=N.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].position=0;e[0].color=lin('#9c8f82');e[1].position=.09;e[1].color=lin('#ece6de');k=e.new(.02);k.color=lin('#cfc4b8');L(ab.outputs[0],rp.inputs[0]);L(rp.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=r;return m
def emis(n,c,f):
    m=bpy.data.materials.new(n)
    try: m.use_nodes=True
    except Exception: pass
    t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin(c);e.inputs[1].default_value=f;t.links.new(e.outputs[0],o.inputs[0]);return m
COB=cobre('cobre','#dcae88',.25);DOR=cobre('dorado','#f0d2a4',.2);OSC=cobre('metaloscuro','#4a3a30',.32)
MUR=madera('muro','#1c1511','#3a2c23','#5d4838');VIG=madera('vigas','#120e0b','#241b16','#3a2c23',esc=(9,.55,9));NOG=madera('nogal','#38271c','#62473a','#8a6a54',esc=(.5,7,11),rug=.38,bump=.06)
MAR=marmol('marmol',.09);MARM=marmol('marmol-mate',.22);LED=emis('led','#ffd3a0',9);VENT=emis('ventanas','#ffce8f',1.9)
m,t,b=mat('vidrio');b.inputs['Base Color'].default_value=lin('#0b0908');b.inputs['Roughness'].default_value=.06;VID=m
m,t,b=mat('techo');b.inputs['Base Color'].default_value=lin('#15110e');b.inputs['Roughness'].default_value=.8;TEC=m
# ---------- utilidades
def caja(x0,x1,y0,y1,z0,z1,m,bev=0,n='caja'):
    v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)];c=Vector(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))
    me=bpy.data.meshes.new(n);me.from_pydata([Vector(p)-c for p in v],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.materials.append(m)
    o=bpy.data.objects.new(n,me);o.location=c;col.objects.link(o)
    if bev: q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
    return o
def pts(d,paso=5):
    r=[]
    for sp in Path(d).as_subpaths():
        q=[]
        for seg in Path(sp):
            k=type(seg).__name__
            if k in('Move',): continue
            n=max(1,int(seg.length()/paso)) if k in('CubicBezier','QuadraticBezier','Arc') else 1
            for i in range(n): p=seg.point(i/n);q.append((p.x,p.y))
        r.append([a for i,a in enumerate(q) if i==0 or (abs(a[0]-q[i-1][0])+abs(a[1]-q[i-1][1]))>.01])
    return r
from shapely.geometry import Polygon as Pg
def romo(L,q=2.4):
    # redondea las puntas muy agudas para que el bisel no se dispare
    R=[]
    for a in L:
        g=Pg(a).buffer(0).buffer(-q,quad_segs=6).buffer(q,quad_segs=6)
        for h in (g.geoms if hasattr(g,'geoms') else [g]):
            if h.area>20: R.append(list(h.exterior.simplify(.12).coords)[:-1])
    return R
def curva(L,f,m,ext,bev,n,seg=3):
    c=bpy.data.curves.new(n,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=seg
    for q in L:
        s=c.splines.new('POLY');s.points.add(len(q)-1)
        for i,p in enumerate(q): a,b=f(*p);s.points[i].co=(a,b,0,1)
        s.use_cyclic_u=True
    c.materials.append(m);o=bpy.data.objects.new(n,c);o.rotation_euler=(math.pi/2,0,0);col.objects.link(o);return o
def cil(x,y,z,r,h,m,eje='y',bev=.004,n=64):
    v=[];F=[]
    for s in(-h/2,h/2):
        for i in range(n): a=2*math.pi*i/n;v.append((r*math.cos(a),s,r*math.sin(a)) if eje=='y' else (r*math.cos(a),r*math.sin(a),s))
    F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]
    me=bpy.data.meshes.new('cil');me.from_pydata(v,[],F);me.materials.append(m);o=bpy.data.objects.new('cil',me);o.location=(x,y,z);col.objects.link(o)
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3;q.limit_method='ANGLE';return o
def torno(perfil,x,y,z,m,n=96):
    v=[];F=[]
    for r,h in perfil:
        for i in range(n): a=2*math.pi*i/n;v.append((r*math.cos(a),r*math.sin(a),h))
    for j in range(len(perfil)-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=bpy.data.meshes.new('torno');me.from_pydata(v,[],F);me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new('torno',me);o.location=(x,y,z);col.objects.link(o);return o
# ---------- arquitectura
X0,X1=-9,20;H=3.45;ph,gap=.172,.007
z=0
while z<H:
    x=X0-random.random()*3
    while x<X1:
        l=random.uniform(2.4,4.6);caja(x+.0015,x+l-.0015,-.022,.02,z,z+ph-gap,MUR,.0035,'tabla');x+=l
    z+=ph
caja(X0,X1,.02,.06,0,H,TEC,n='fondo');caja(X0,X1,-9,.05,-.1,0,MAR,n='piso');caja(X0,X1,-9,.05,H+.02,H+.1,TEC,n='techo')
x=X0+.2
while x<X1: caja(x,x+.13,-7,-.03,H-.36,H+.02,VIG,.004,'viga');x+=.58
caja(X0,X1,-.05,-.022,0,.09,OSC,.003,'zoclo')
# ---------- logo del muro
k=2.75/1470;ZL=2.02;fl=lambda a,b:((a-787)*k,-(b-592)*k+ZL)
fa=lambda cx,cz,e:(lambda a,b:((a-804)*e+cx,-(b-592)*e+cz))
D=romo(pts(P['arcos']))+pts(P['letras'])
o=curva(D,fl,COB,.017,.006,'logo');o.location.y=-.105
o=curva(pts(P['texto'],3)+pts(P['reglas']),fl,DOR,.009,.0016,'logo-texto',2);o.location.y=-.075
o=curva(D,lambda a,b:fl(787+(a-787)*.998,592+(b-592)*.998),LED,0,0,'halo');o.location.y=-.055
# ---------- mostrador
caja(-1.75,1.75,-2.0,-1.3,.09,1.02,NOG,.004,'mostrador');caja(-1.71,1.71,-1.96,-1.34,0,.09,TEC,n='base');caja(-1.8,1.8,-2.05,-1.25,1.02,1.06,MARM,.005,'cubierta')
caja(-1.75,1.75,-2.004,-1.998,.30,.306,COB,n='filo')
# ---------- figuras
XP=[5.2,8.4,11.6,14.8];YP=-1.15;ZP=1.0
arcos=romo(pts(P['arcos']),3.2)
for xp in XP:
    caja(xp-.52,xp+.52,YP-.38,YP+.38,.06,ZP-.045,NOG,.004,'pedestal');caja(xp-.49,xp+.49,YP-.35,YP+.35,0,.06,TEC);caja(xp-.55,xp+.55,YP-.41,YP+.41,ZP-.045,ZP,MARM,.005)
    e=1.5/960
    o=curva(arcos,fa(xp,1.47,e),COB,.014,.005,'arco');o.location.y=-.095
    o=curva(arcos,fa(xp,1.47,e),LED,0,0,'halo');o.location.y=-.05
def figura(x,y,h,r,m):
    R=r;q=[(0,0),(R*.96,0),(R,.012),(R*.99,h*.10),(R*.93,h*.24),(R*.80,h*.42),(R*.62,h*.57),(R*.46,h*.68),(R*.36,h*.75),(R*.30,h*.80)]
    torno(q,x,y,ZP,m);rr=r*.64;cz=h-rr
    torno([(rr*math.sin(a),-rr*math.cos(a)) for a in [math.pi*i/40 for i in range(41)]],x,y,ZP+cz,m)
a=XP[0];figura(a-.17,YP+.02,.62,.13,COB);figura(a+.13,YP+.06,.56,.118,DOR);figura(a+.0,YP-.17,.34,.078,DOR)
# corazon con cruz
a=XP[1]
co='M0 -34C-14 -62 -62 -56 -62 -16C-62 20 -24 42 0 66C24 42 62 20 62 -16C62 -56 14 -62 0 -34Z';cr='M-9 -24H9V-7H26V11H9V28H-9V11H-26V-7H-9Z'
o=curva(pts(co,2)+pts(cr),lambda p,q:(p*.0052,-q*.0052),COB,.06,.022,'corazon',6);o.location=(a,YP,ZP+.40);o.rotation_euler=(math.pi/2,0,math.radians(-16))
o=curva(pts(cr),lambda p,q:(p*.0050,-q*.0050),VENT,.012,0,'cruz-luz');o.location=(a,YP+.02,ZP+.40);o.rotation_euler=(math.pi/2,0,math.radians(-16))
cil(a,YP,ZP+.02,.17,.04,OSC,'z',.008)
# autos
def auto(x,y,perf,vent,lar,anc,rw,ruedas,giro,m,s=1):
    g=bpy.data.objects.new('auto',None);g.location=(x,y,ZP);g.rotation_euler=(0,0,math.radians(giro));g.scale=(s,s,s);col.objects.link(g)
    L=[]
    o=curva(pts(perf,.8),lambda p,q:(p*.01,-q*.01),m,anc/2-.03,.03,'carro',6);L.append(o)
    for v in vent: o=curva(pts(v,.8),lambda p,q:(p*.01,-q*.01),VID,anc/2+.0015,.0015,'vidrio',1);L.append(o)
    for rx in ruedas:
        for sy in(-1,1):
            L.append(cil(rx,sy*(anc/2-.018),rw,rw,.05,OSC,'y',.012));L.append(cil(rx,sy*(anc/2+.004),rw,rw*.55,.014,DOR,'y',.004))
    L.append(caja(ruedas[0]-.02,ruedas[1]+.02,-anc/2+.05,anc/2-.05,rw*.7,rw*1.6,OSC))
    for o in L: o.parent=g
    return g
a=XP[2]
auto(a+.06,YP-.13,'M-30 -7C-31 -12 -30 -16 -26 -17.5L-15 -19.5L-7 -27C-5 -28.8 -3 -29.5 0 -29.5H8C11 -29.5 13 -28.5 15 -26.5L21 -20.5L27 -18.5C30 -17.5 31 -15 31 -12V-7C31 -5 30 -4.5 28 -4.5H-27C-29 -4.5 -30 -5 -30 -7Z',
 ['M-12 -19.5L-5.5 -25.5C-4.5 -26.4 -3.5 -26.8 -2 -26.8H.5V-19.5Z','M2.5 -26.8H7.5C9.5 -26.8 11 -26 12.4 -24.6L17 -19.5H2.5Z'],.62,.25,.062,[-.185,.185],-24,COB)
auto(a-.16,YP+.2,'M-34 -7V-40C-34 -43 -32 -44.5 -29 -44.5H12C15 -44.5 17 -43.5 18.5 -41L25 -27L32 -24C34.5 -23 35 -21 35 -18V-8C35 -6 34 -5 32 -5H-31C-33 -5 -34 -5.5 -34 -7Z',
 ['M10 -40H13.5C15 -40 16 -39.2 16.8 -37.6L21.5 -27H10Z'],.7,.28,.068,[-.21,.22],-24,DOR)
# edificios
a=XP[3]
def torre(x,y,w,d,h,m,nx,nz,ny=2):
    caja(x-w/2,x+w/2,y-d/2,y+d/2,ZP,ZP+h,m,.007,'torre');mw=w/(nx+.35*(nx+1));mh=h/(nz+.6*(nz+1)+.4)
    for i in range(nx):
        for j in range(nz):
            xx=x-w/2+mw*(.35+i*1.35);zz=ZP+mh*(.8+j*1.6);on=random.random()<.72
            caja(xx,xx+mw,y-d/2-.0015,y-d/2+.004,zz,zz+mh,VENT if on else VID,n='v')
    md=d/(ny+.35*(ny+1))
    for i in range(ny):
        for j in range(nz):
            yy=y-d/2+md*(.35+i*1.35);zz=ZP+mh*(.8+j*1.6)
            caja(x-w/2-.0015,x-w/2+.004,yy,yy+md,zz,zz+mh,VENT if random.random()<.6 else VID,n='v')
torre(a-.02,YP+.10,.21,.2,.66,COB,3,9);torre(a+.24,YP+.06,.2,.2,.46,DOR,3,6);torre(a-.27,YP+.08,.2,.2,.36,DOR,3,5)
# local comercial al frente
caja(a-.17,a+.17,YP-.27,YP-.09,ZP,ZP+.19,COB,.006,'local');caja(a-.145,a-.01,YP-.273,YP-.262,ZP+.03,ZP+.115,VENT);caja(a+.03,a+.1,YP-.273,YP-.262,ZP,ZP+.115,VENT)
for i in range(7): o=caja(a-.175+i*.05,a-.175+i*.05+.05,YP-.34,YP-.262,ZP+.132,ZP+.142,DOR if i%2 else OSC,.002,'toldo');o.rotation_euler=(math.radians(24),0,0)
# ---------- luces
def area(p,ap,sx,sy,w,c,vis=False):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=w;l.color=lin(c)[:3];o=bpy.data.objects.new('a',l);o.location=p;o.rotation_euler=(Vector(ap)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=vis;col.objects.link(o);return o
def foco(p,ap,w,ang,bl,c='#ffd9ac',r=.03):
    l=bpy.data.lights.new('s','SPOT');l.energy=w;l.spot_size=math.radians(ang);l.spot_blend=bl;l.shadow_soft_size=r;l.color=lin(c)[:3];o=bpy.data.objects.new('s',l);o.location=p;o.rotation_euler=(Vector(ap)-Vector(p)).to_track_quat('-Z','Y').to_euler();col.objects.link(o);return o
x=-7.6
while x<19: foco((x,-.6,H-.42),(x,-.14,0),62,64,.95);x+=1.6
for dx in(-1.1,0,1.1): foco((dx*1.2,-3.1,H-.05),(dx,0,2.0),190,34,.8,'#ffe2bf',.06)
foco((0,-2.6,H-.05),(0,-1.65,1.0),110,62,.9)
for xp in XP:
    foco((xp-.9,-2.7,H-.05),(xp,YP,1.28),210,26,.75,'#ffe6c8',.05);foco((xp+.9,-2.2,H-.05),(xp,YP,1.28),120,28,.8,'#ffcf9c',.05)
    area((xp-1.9,-3.2,1.9),(xp,YP,1.3),.5,1.8,26,'#fff1de')
area((3,-4.5,.5),(3,-2.5,H),14,.6,60,'#ffdcb4');area((-8.5,-3.4,1.9),(0,-.5,1.5),3.2,3.0,240,'#cfe0f2');area((-1.2,-8.5,2.6),(0,0,1.9),5,1.2,130,'#ffe9cf');area((10.5,-8.5,2.4),(10.5,0,1.4),19,1,235,'#ffe3c4')
w=bpy.data.worlds.new('w');sc.world=w
try: w.use_nodes=True
except Exception: pass
bg=next((n for n in w.node_tree.nodes if n.type=='BACKGROUND'),None)
if bg: bg.inputs[0].default_value=lin('#2a211b');bg.inputs[1].default_value=.12
# ---------- camara y render
c=bpy.data.cameras.new('cam');cam=bpy.data.objects.new('cam',c);col.objects.link(cam);sc.camera=cam;c.sensor_width=36;c.dof.use_dof=True;c.dof.aperture_fstop=4.5
sc.render.engine='CYCLES';y=sc.cycles;y.device='CPU';y.use_denoising=True
try: y.denoiser='OPENIMAGEDENOISE'
except Exception as e: print(e)
y.max_bounces=6;y.diffuse_bounces=3;y.glossy_bounces=4;y.transmission_bounces=2;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.sample_clamp_indirect=4;y.caustics_reflective=False;y.caustics_refractive=False
sc.render.use_persistent_data=True;sc.view_settings.view_transform='AgX'
try: sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
sc.view_settings.exposure=.0
bpy.ops.wm.save_as_mainfile(filepath=S+'/recepcion.blend');print('ok',len(bpy.data.objects))
