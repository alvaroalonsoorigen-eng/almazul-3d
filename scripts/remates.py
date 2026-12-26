"""Remates del camino de la Soledad: hierba y cunetas de sus dos bocas, cabezal de la tajea y las dos casetas de la báscula y del cementerio.
Va después de soledad.py y antes de suelos.py. Se puede repetir. Uso: uv run --no-project --with shapely python scripts/remates.py"""
import json, os, subprocess, sys
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
lee = lambda n: json.load(open(R + n, encoding='utf8'))
def guarda(n, o, **k): json.dump(o, open(R + n, 'w', encoding='utf8'), ensure_ascii=False, **k)
par = lambda p: [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
trozos = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon']
pl = lambda r: [round(v, 2) for q in list(r.coords)[:-1] for v in q]
P = lee('scripts/parcelas.json')
P['suelos'] = [q for q in P['suelos'] if not q.get('remate')]
for q in P['suelos']:
    if 'p0' in q: q['p'] = q.pop('p0')
# La losa de la boca sur llega hasta el cabezal.
D = lee('scripts/soledad.json'); viejo, nuevo = [38, 308.7], [[37.9, 307.6], [37.22, 306.23], [35.88, 306.72], [35.4, 306.76], [33, 307.68]]
if nuevo[0] not in D['pieza']:
    k = D['pieza'].index(viejo); assert D['pieza'][k + 1] == [33, 305.5]; D['pieza'][k + 1:k + 2] = nuevo; guarda('scripts/soledad.json', D, indent=1)
# Las cunetas de levante acaban en punta en las bocas, y no en un corte recto.
for q in P['suelos']:
    if q['t'] != 'cuneta' or 'levante' not in q['n']: continue
    r = par(q['p']); n = len(r) // 2; S, I = r[:n], r[n:][::-1]; q0 = list(q['p'])
    for k, z in ((0, 242), (-1, 231)):
        if abs(S[k][1] - z) < 2.5: m = ((S[k][0] + I[k][0]) / 2, (S[k][1] + I[k][1]) / 2); S[k] = I[k] = m
    p = [round(v, 2) for w in S + I[::-1] for v in w]
    if p != q['p']: q['p0'], q['p'] = q0, p
guarda('scripts/parcelas.json', P, separators=(',', ':'))
subprocess.run([sys.executable, R + 'scripts/soledad.py'], check=True)

P, F, d = lee('scripts/parcelas.json'), lee('scripts/firmes.json'), lee('public/data/pueblo.json')
pol = lambda p: Polygon(par(p)).buffer(0)
firmes = unary_union([Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0) for f in F['firmes']])
c = next(c for c in d['calles'] if c['id'] == 852638348); eje = LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]); via = eje.buffer(c['ancho'] / 2 - .02, cap_style=2)
def pon(t, n, g):
    for q in trozos(g):
        if q.area > .02: P['suelos'].append({'t': t, 'n': n, 'p': pl(q.simplify(.01).exterior), 'remate': 1})
# Zanja abierta delante del cabezal: sigue la cuneta de levante. Se quita de las piezas de hierba que la pisan.
zanja = Polygon([(34.29, 300.3), (35.6, 299.81), (37.0, 306.15), (35.6, 306.68)])
for q in [q for q in P['suelos'] if q['t'] == 'prado' and pol(q['p']).intersection(zanja).area > .05]:
    g = trozos(pol(q['p']).difference(zanja)); g.sort(key=lambda a: -a.area); q.setdefault('p0', list(q['p'])); q['p'] = pl(g[0].exterior)
    for h in g[1:]: pon('prado', q['n'], h)
pon('cuneta', 'Zanja del cabezal de la tajea', zanja.difference(firmes.buffer(-.12)))
# Hierba hasta el canto de la calzada y en las rendijas entre piezas, a levante de la carretera y en las dos bocas.
ocupa = unary_union([pol(q['p']) for q in P['suelos']] + [firmes.buffer(-.12), via] + [pol(e['p']) for e in d['edificios']])
levante = max((eje.buffer(s * 3.6, single_sided=True) for s in (1, -1)), key=lambda g: g.representative_point().x)
zona = unary_union([levante.intersection(box(-20, 170, 60, 303)), box(-6, 216, 18, 246).intersection(eje.buffer(9)), box(24, 285, 44, 312).intersection(eje.buffer(9))])
este = lambda g: [q for q in trozos(g) if q.representative_point().x > eje.interpolate(eje.project(q.representative_point())).x]
pon('prado', 'Hierba de los bordes de las bocas', unary_union([q.buffer(.03, join_style=2) for q in este(zona.difference(ocupa))]).difference(unary_union([firmes.buffer(-.12), via])))
guarda('scripts/parcelas.json', P, separators=(',', ':'))

# Casetas (Street View de abril de 2024 y foto de fachada del Catastro).
E = {e['id']: e for e in d['edificios']}
b = E['42033B00300374_part1']['fachada']
b.update(tn=1, vu=.16, ct=.2, kt='#84745f', kw='#57463a', n='Caseta de ladrillo de la báscula: tejado de teja a un agua, más alto a poniente, y ventana con reja a poniente.')
b['otras'] = [{'frente': [70.7, 344.9, 70.1, 348.9], 'h': 'v@2.35:1.4::0.85:2.05'}]; E['42033B00300374_part1']['color'] = '#96705a'
n = E['42033B00300374_n2']; f = n['fachada']
for k in ('cu', 'cf', 'zc', 'zh'): f.pop(k, None)
f.update(h='v@2.02:0.89::1.0:2.3 v@4.81:0.89::1.0:2.3', kt='#85604c', ph=0, pd=.36, vu=.24, rc='#8d5b42', otras=[{'frente': [78.6, 355, 83.8, 356.2], 'h': '_', 'c': '#9a845f', 'm': 'a', 'sz': 1}],
         n='Caseta del cementerio junto a la báscula: a dos aguas, costado norte de barro visto y cara de poniente encalada, con dos ventanas de cerco de ladrillo (Street View, abril de 2024). Las otras caras, sin foto.')
n['color'] = '#a5715c'
guarda('public/data/pueblo.json', d, separators=(',', ':'))
print('Remates:', sum(1 for q in P['suelos'] if q.get('remate')), 'piezas de hierba y zanja')
