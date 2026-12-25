"""Quita de scripts/firmes.json las tiras de asfalto u hormigón de unos 13 cm que subían por las paredes en las bocacalles y callejones.
Pasar después de firmes_dibujo.py, que las vuelve a crear. Sin --pon solo las lista. Pide shapely: uv run --with shapely python scripts/rebabas.py --pon"""
import json,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
F=json.load(open('scripts/firmes.json')); fs=F['firmes']
par=lambda p:[(p[i],p[i+1]) for i in range(0,len(p),2)]
P=[Polygon(par(f['p']),[par(h) for h in f['h']]).buffer(0) for f in fs]
tot=0
for k,(f,p) in enumerate(zip(fs,P)):
    if f['mat']=='tierra': continue
    ab=p.buffer(-0.14,join_style=2).buffer(0.1401,join_style=2)
    r=p.difference(ab); r=list(getattr(r,'geoms',[r])); otros=unary_union([q for j,q in enumerate(P) if j!=k])
    q=[]
    for g in r:
        if g.is_empty or g.area<.02: continue
        m=g.minimum_rotated_rectangle.exterior.coords; import math
        l=sorted([math.dist(m[0],m[1]),math.dist(m[1],m[2])])
        if l[1]<.6 or l[0]>.35: continue
        if g.distance(otros)<.05: continue
        q.append(g); c=g.centroid; print(k,f['mat'],round(c.x,1),round(c.y,1),'largo',round(l[1],2),'ancho',round(l[0],2))
    tot+=len(q)
    if q:
        n=p.difference(unary_union([g.buffer(.004,join_style=2) for g in q]))
        gs=sorted(getattr(n,'geoms',[n]),key=lambda g:-g.area); assert sum(g.area for g in gs[1:])<.3,[g.area for g in gs]
        n=gs[0]; pl=lambda c:[round(v,2) for x in list(c)[:-1] for v in x]
        f['p']=pl(n.exterior.coords); f['h']=[pl(h.coords) for h in n.interiors]
print(tot)
if '--pon' in sys.argv: json.dump(F,open('scripts/firmes.json','w'),ensure_ascii=False,separators=(',',':'))
