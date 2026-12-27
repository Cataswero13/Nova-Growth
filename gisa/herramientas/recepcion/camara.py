import math
from mathutils import Vector
X=[5.2,8.4,11.6,14.8]
H=[((-1.55,-6.0,1.40),(-1.32,0,1.70),35),((1.95,-4.55,1.50),(-1.12,0,1.80),36)]+[((x-1.05,-4.25,1.60),(x-.68,-1.0,1.42),40) for x in X]
V=[((-.25,-7.3,1.5),(0,0,1.10),34),((1.35,-5.6,1.6),(.06,0,1.04),34)]+[((x-.55,-4.4,1.60),(x-.02,-1.1,1.10),38) for x in X]
EXTRA={'letras':((-2.55,-1.75,1.72),(-.18,0,2.0),30),'amplia':((0,-7.6,1.45),(0,0,1.78),30),'amplia-v':((0,-7.9,1.5),(0,0,1.62),33)}
def pon(cam,p,o,l,fs):
    d=Vector(o)-Vector(p);cam.location=p;cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler();cam.data.lens=l;cam.data.dof.focus_distance=d.length;cam.data.dof.aperture_fstop=fs
def extra(cam,n): pon(cam,*EXTRA[n],2.8)
def aplicar(cam,t,vertical):
    # f avanza parejo: la suavidad del movimiento la pone la pagina al deslizar
    R=V if vertical else H;i=min(int(t+1e-6),len(R)-1);j=min(i+1,len(R)-1);f=t-i;A,B=R[i],R[j]
    m=lambda p,q:p+(q-p)*f
    p=[m(*c) for c in zip(A[0],B[0])];o=[m(*c) for c in zip(A[1],B[1])]
    p[1]-=(.55 if i>1 else .25)*math.sin(math.pi*f)
    pon(cam,p,o,m(A[2],B[2]),5.6)
