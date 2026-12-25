"""Busca rendijas de hasta 0,75 m entre casas y escribe en pueblo.json dónde se cierran (`juntas`, las dibuja src/mundo/juntas.ts).
Uso, desde la carpeta del proyecto: uv run --no-project --with numpy --with pillow python scripts/juntas.py"""
import json,math
from PIL import Image,ImageDraw
import numpy as np
d=json.load(open('public/data/pueblo.json'))
x0,z0,x1,z1=-320,-300,240,260;K=20
im=Image.new('L',((x1-x0)*K,(z1-z0)*K));g=ImageDraw.Draw(im)
for e in d['edificios']:
    p=e['p'];g.polygon([((p[i]-x0)*K,(p[i+1]-z0)*K) for i in range(0,len(p),2)],fill=255)
B=np.array(im)>0;N=14  # hueco total de hasta 0,7 m
def lado(dy,dx):
    o=np.full(B.shape,99,np.int8);M=B
    for k in range(1,N+1):
        s=np.roll(B,(dy*k,dx*k),(0,1));o[(o==99)&s]=k
    return o
F=np.zeros(B.shape,bool)
for a in((1,0),(0,1),(1,1),(1,-1)):
    s=lado(*a).astype(int)+lado(-a[0],-a[1]);F|=(~B)&(s<=N)
pts=set(map(tuple,np.argwhere(F)));R=[];G=[]
while pts:
    q=[pts.pop()];c=[]
    while q:
        a=q.pop();c.append(a)
        for i in(-1,0,1):
            for j in(-1,0,1):
                b=(a[0]+i,a[1]+j)
                if b in pts: pts.remove(b);q.append(b)
    c=np.array(c);G.append(c);L=math.hypot(*(c.max(0)-c.min(0)))/K
    if L>1.2 and len(c)/K/K>.12:R.append((round(L,1),round(len(c)/K/K/L,2),round(float(c[:,1].mean())/K+x0,1),round(float(c[:,0].mean())/K+z0,1)))
for r in sorted(R,reverse=True):print('largo %.1f ancho medio %.2f en'%r[:2],r[2:])

C='public/data/pueblo.json'
E=d['edificios'];O=[]
def cerca(x,z,no=None):
    b=(9,0,0,None)
    for e in E:
        if e['id']==no: continue
        p=e['p']
        for i in range(0,len(p),2):
            a,c=p[i:i+2],[p[(i+2)%len(p)],p[(i+3)%len(p)]];u,v=c[0]-a[0],c[1]-a[1];t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v or 1)));X,Z=a[0]+u*t,a[1]+v*t;D=math.hypot(X-x,Z-z)
            if D<b[0]: b=(D,X,Z,e['id'])
    return b
def lleno(x,z): return B[int((z-z0)*K),int((x-x0)*K)]
for c in G:
    P=np.stack([c[:,1]/K+x0+.5/K,c[:,0]/K+z0+.5/K],1);m=P.mean(0)
    if len(P)<20: continue
    w,V=np.linalg.eigh(np.cov((P-m).T));ax=V[:,1];s=(P-m)@ax
    if s.max()-s.min()<.6: continue
    for sg in (1,-1):
        u=ax*sg;top=P[(s*sg)>(s*sg).max()-.12].mean(0)
        if sum(lleno(*(top+u*r+np.array((-u[1],u[0]))*l)) for r in (.3,.5) for l in (-.15,0,.15))>3: continue
        for atras in (.1,.2,.35,.5,.8):
            q=top-u*atras
            if lleno(*q): continue
            a=cerca(*q);b=cerca(*q,no=a[3]);w=math.hypot(a[1]-b[1],a[2]-b[2])
            # Las dos paredes, una a cada lado del punto.
            if w<.05 or w>.75 or (a[1]-q[0])*(b[1]-q[0])+(a[2]-q[1])*(b[2]-q[1])>-.4*a[0]*b[0]: continue
            if any(i[:7] in('1331204','1229501','1229502','1231721','1329901') for i in(a[3],b[3])): break
            dx,dz=(b[1]-a[1])/w*.04,(b[2]-a[2])/w*.04;y=[a[1]-dx,a[2]-dz,b[1]+dx,b[2]+dz]
            if any(math.hypot(o[0]-y[0],o[1]-y[1])<.3 or math.hypot(o[0]-y[2],o[1]-y[3])<.3 for o in O): break
            O.append([round(float(v),3) for v in y]+[a[3],b[3]]);print(round(w,2),O[-1]);break
d['juntas']=O;json.dump(d,open(C,'w'),ensure_ascii=False,separators=(',',':'));print(len(O),'juntas')
