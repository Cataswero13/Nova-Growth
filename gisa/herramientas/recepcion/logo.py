# Trazos del logo, medidos sobre la foto de la recepcion ya enderezada. args: carpeta de trabajo
import numpy as np,json,sys
from shapely.geometry import LineString,Polygon,box
from shapely.ops import unary_union
S=sys.argv[1]
def fit(P,n=60):
    """Ajusta una cubica de Bezier a los puntos (minimos cuadrados con reparametrizacion)."""
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=d/d[-1]
    B=lambda t:np.c_[(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3]
    for _ in range(80):
        b=B(t);A=b[:,1:3];r=P-b[:,[0]]*P[0]-b[:,[3]]*P[-1]
        C=np.linalg.lstsq(A,r,rcond=None)[0];K=np.vstack([P[0],C,P[-1]])
        tt=np.linspace(0,1,2000);q=B(tt)@K
        t=np.array([0]+[tt[np.argmin(((q-p)**2).sum(1))] for p in P[1:-1]]+[1])
    return K
f=lambda *v:' '.join(('%.1f'%x).rstrip('0').rstrip('.') for x in v)
def cub(K): return 'C'+f(*K[1],*K[2],*K[3])
cx,cy=804,592
A1=fit([(640,170),(700,143),(800,112),(900,98),(950,97),(1000,100),(1100,125),(1200,182),(1200,182),(1245,222),(1245,222),(1280,262),(1280,262),(1280,262),(1320,325),(1320,325),(1320,325),(1345,383)])
A2=fit([(1232,383),(1222,350),(1190,290),(1140,235),(1080,188),(1000,150),(900,128),(800,130),(700,151),(640,170)])
B1=fit([(388,381),(450,313),(500,270),(600,210),(700,168),(800,148),(880,145),(960,152),(1050,185),(1130,240),(1180,290),(1205,330),(1217,352)])
B2=fit([(1217,352),(1190,310),(1150,270),(1080,230),(1000,211),(940,209),(850,220),(750,245),(650,285),(570,335),(512,381)])
arcoA=f'M{f(*A1[0])}{cub(A1)}H{f(A2[0][0])}{cub(A2)}Z'
arcoB=f'M{f(*B1[0])}{cub(B1)}{cub(B2)}Z'
giro=lambda K:np.array([2*cx,2*cy])-K
arcoC=f'M{f(*giro(A1)[0])}{cub(giro(A1))}H{f(giro(A2)[0][0])}{cub(giro(A2))}Z'
arcoD=f'M{f(*giro(B1)[0])}{cub(giro(B1))}{cub(giro(B2))}Z'
G='M352 417H172C98 417 50 470 50 542.5S98 668 172 668H352V530H277V601H190C150 601 127 577 127 543.5S150 487 190 487H352Z'
I='M476 417H552V668H476Z'
Sx='M974 417H748C698 417 667 448 667 493S698 568 748 568H890C901 568 907 574 907 585S901 601 890 601H673V668H906C957 668 988 639 988 593S957 518 906 518H764C753 518 747 512 747 502.5S753 487 764 487H974Z'
Ax='M1088 668L1190 455C1204 425 1222 411 1250 411H1302C1330 411 1348 425 1362 455L1464 668H1381L1362 628H1190L1171 668ZM1223 573H1329L1290 487C1284 474 1268 474 1262 487Z'
# --- texto pequeno, con la misma construccion que las letras grandes
h=39;w=50;gz=9.5;y0=727
def tr(pts,cerr=False,cap='flat'):
    return LineString(pts).buffer(gz/2,cap_style=cap,join_style='mitre',mitre_limit=4)
def arc(cx,cy,rx,ry,a0,a1,n=14):
    a=np.radians(np.linspace(a0,a1,n));return list(zip(cx+rx*np.cos(a),cy+ry*np.sin(a)))
m=gz/2;T,Bm=m,h-m;L,R=m,w-m;mid=h/2;ry=(Bm-T)/2
def let(c):
    if c=='A': return unary_union([tr([(1.5,h)]+arc(w/2,T+9,9.5,9,200,340)+[(w-1.5,h)]),box(9,h*.62,w-9,h*.62+7.5)]).intersection(box(-5,0,w+5,h))
    if c=='G': return tr([(w,T)]+arc(L+ry,mid,ry,ry,-90,-270)+[(R,Bm),(R,mid+1),(w*.56,mid+1)])
    if c=='E': return unary_union([box(0,0,w,gz),box(0,mid-m,w*.94,mid+m),box(0,h-gz,w,h),box(0,0,gz,h)])
    if c=='N': return unary_union([box(0,0,gz,h),box(w-gz,0,w,h),Polygon([(0,0),(12,0),(w,h),(w-12,h)])])
    if c=='T': return unary_union([box(-1,0,w+1,gz),box(w/2-m,0,w/2+m,h)])
    if c=='D': return tr([(L,Bm),(L,T),(R-ry,T)]+arc(R-ry,mid,ry,ry,-90,90)+[(L,Bm),(L,T)])
    if c=='O': return tr([(w/2,T)]+arc(R-ry,mid,ry,ry,-90,90)+arc(L+ry,mid,ry,ry,90,270)+[(w/2+1,T)])
    if c=='U': r=13;return tr([(L,0),(L,Bm-r)]+arc(L+r,Bm-r,r,r,180,90)+arc(R-r,Bm-r,r,r,90,0)+[(R,0)])
    if c=='R':
        q=(h*.62-T)/2;return unary_union([tr([(L,h),(L,T),(R-q,T)]+arc(R-q,T+q,q,q,-90,90)+[(L,T+2*q)]),Polygon([(w*.52,T+2*q),(w*.52+13,T+2*q),(w+1,h),(w-12,h)])])
    if c=='S':
        q=(mid-T)/2;return tr([(w,T)]+arc(L+q,T+q,q,q,-90,-270)+arc(R-q,mid+q,q,q,-90,90)+[(0,Bm)])
glifos=[]
def pal(t,x,x2):
    k=(x2-x-len(t)*w)/(len(t)-1) if len(t)>1 else 0
    for i,c in enumerate(t):
        from shapely.affinity import translate
        glifos.append(translate(let(c),x+i*(w+k),y0))
pal('AGENTE',272,645);pal('DE',698,812);pal('SEGUROS',865,1303)
def dpoly(p):
    s=''
    for g in (p.geoms if hasattr(p,'geoms') else [p]):
        for r in [g.exterior,*g.interiors]:
            c=np.array(r.simplify(.08).coords)[:-1];s+='M'+'L'.join(f(*q) for q in c)+'Z'
    return s
txt=''.join(dpoly(g) for g in glifos)
reglas='M55 742H252V750H55ZM1323 742H1520V750H1323Z'
P=dict(arcos=arcoA+arcoB+arcoC+arcoD,letras=G+I+Sx+Ax,texto=txt,reglas=reglas)
json.dump(P,open(S+'/logo/paths.json','w'))
grad=lambda a,b,c:f'<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="250" y1="120" x2="1300" y2="1060"><stop offset="0" stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></linearGradient></defs>'
def svg(vb,cont,defs=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="GISA Agente de Seguros">{defs}{cont}</svg>\n'
todo=''.join(P.values())
g1=grad('#F9E0B1','#D9B48F','#B98C68')
open(S+'/logo/logo.svg','w').write(svg('35 77 1505 1030',f'<path fill="url(#g)" fill-rule="evenodd" d="{todo}"/>',g1))
open(S+'/logo/logo-oscuro.svg','w').write(svg('35 77 1505 1030',f'<path fill="#5C4B40" fill-rule="evenodd" d="{todo}"/>'))
open(S+'/logo/simbolo.svg','w').write(svg('35 77 1445 1030',f'<path fill="url(#g)" fill-rule="evenodd" d="{P["arcos"]+P["letras"]}"/>',g1))
