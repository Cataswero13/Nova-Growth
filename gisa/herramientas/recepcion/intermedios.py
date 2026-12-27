# Hace los cuadros intermedios con la profundidad exacta de la escena. args: S, h|v, salida
import cv2,json,sys,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
S,f,out=sys.argv[1:4];os.makedirs(out,exist_ok=True);C=json.load(open(f'{S}/z/{f}.json'))
M=[np.array(c['m'],np.float32) for c in C];L=[c['l'] for c in C]
Z=lambda k:cv2.imread(f'{S}/z/{f}-{k:03d}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535*25
I=lambda k:cv2.imread(f'{S}/f/s{f}-{k/32:.4f}.png')
h,w=Z(0).shape;X,Y=np.meshgrid(np.arange(w,dtype=np.float32)+.5,np.arange(h,dtype=np.float32)+.5);lado=max(w,h)
def lleva(a,b,z):
    """Donde cae en el momento b cada pixel del momento a."""
    fa=L[a]/36*lado;fb=L[b]/36*lado
    P=np.stack([(X-w/2)/fa*z,-(Y-h/2)/fa*z,-z,np.ones_like(z)],-1)
    Q=P@(M[b]@np.linalg.inv(M[a])).T;zz=-Q[...,2]
    return Q[...,0]/zz*fb+w/2,-Q[...,1]/zz*fb+h/2,zz
def guarda(k,im): cv2.imwrite(f'{out}/{k:03d}.png',im)
D=[0]*160;malos=[]
PASO=4
def par(k):
    guarda(k,I(k))
    if k<160: x,y,_=lleva(k,k+1,Z(k));D[k]=float(np.median(x-X)/w)
def non(k):
    z=Z(k);x,y,_=lleva(k,k+1,z);D[k]=float(np.median(x-X)/w);ac=0;pe=0;resp=0
    a=k-k%PASO
    for j,cerca in((a,a+PASO-k),(a+PASO,k-a)):
        x,y,zz=lleva(k,j,z);c=cv2.remap(I(j),x-.5,y-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        zj=cv2.remap(Z(j),x-.5,y-.5,cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        ok=(np.abs(zj-zz)<.05+.012*zz)&(x>1)&(x<w-1)&(y>1)&(y<h-1)
        p=cv2.GaussianBlur(cv2.erode(ok.astype(np.float32),np.ones((3,3))),(0,0),1.2)*ok*cerca+1e-4
        ac=ac+c*p[...,None];pe=pe+p
    malos.append(float((pe<.02).mean()));guarda(k,np.clip(ac/pe[...,None],0,255).astype(np.uint8))
with ThreadPoolExecutor(4) as e: list(e.map(lambda k:(non if k%PASO else par)(k),range(161)))
json.dump(D,open(f'{S}/z/d-{f}.json','w'));print(f,'hueco peor %.3f%%'%(100*max(malos)),'corrimiento max %.3f'%max(map(abs,D)))
