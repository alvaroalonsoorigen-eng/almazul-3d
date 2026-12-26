"""Mete en el suelo el camino de la Soledad (scripts/soledad.json): losa de hormigón, camino de tierra a la nave y hierba de las orillas.
Va después de ronda.py y antes de suelos.py. Se puede repetir. Uso: uv run --no-project --with shapely python scripts/soledad.py"""
import json, os
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
lee = lambda n: json.load(open(R + n, encoding='utf8'))
D, F, C, P, d = lee('scripts/soledad.json'), lee('scripts/firmes.json'), lee('scripts/firmes_calles.json'), lee('scripts/parcelas.json'), lee('public/data/pueblo.json')
par = lambda p: [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
pol = lambda f: Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0)
trozos = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon']
pl = lambda r: [round(v, 2) for q in list(r.coords)[:-1] for v in q]
casas = unary_union([Polygon(par(e['p'])).buffer(0) for e in d['edificios']]).buffer(-.1, join_style=2)
eje = lambda c: LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)])
mias = {c['id'] for c in D['ejes']}
ruta = unary_union([eje(c).buffer(c['ancho'] / 2 - .1, cap_style=2) for c in d['calles'] if c['tipo'] in ('primary', 'tertiary') and c['id'] not in mias])
# Fuera la pieza propia de otra pasada y los retales que rellenaban el borde viejo.
queda = [f for f in F['firmes'] if not f.get('soledad') and not any(pol(f).buffer(.05).contains(Point(q)) for q in D['quita'])]
# El asfalto del casco se metía en el arranque: se recorta con el contorno del camino y con la franja que sobraba a poniente.
losa = Polygon(D['pieza']).buffer(0).union(Polygon(D['asfalto_fuera']).buffer(0))
for f in [f for f in queda if f['mat'] == 'asfalto' and pol(f).intersection(losa).area > .3]:
    queda.remove(f)
    for q in trozos(pol(f).difference(losa)):
        if q.area > .3: queda.append(dict(f, p=pl(q.exterior), h=[pl(h) for h in q.interiors if Polygon(h).area > .3]))
for n in ({'mat': D['mat'], 'color': D['color'], 'p': D['pieza']}, D['camino']):
    otros = unary_union([pol(f) for f in queda]); g = Polygon(n['p']).buffer(0).difference(unary_union([otros, casas, ruta]))
    g = unary_union([g, g.buffer(.02, join_style=2).intersection(otros)]).buffer(-.05, join_style=2).buffer(.05, join_style=2)
    for q in trozos(g):
        if q.area > .3: q = q.simplify(.02); queda.append({'mat': n['mat'], 'color': n['color'], 'p': pl(q.exterior), 'h': [pl(h) for h in q.interiors if Polygon(h).area > .3], 'soledad': 1}); print(n['mat'], round(q.area), 'm2')
F['firmes'] = queda
C['otras'] = [c for c in C['otras'] if c['id'] not in mias] + D['ejes']
P['suelos'] = [q for q in P['suelos'] if not q.get('soledad')]
ocupa = unary_union([unary_union([pol(f) for f in queda]).buffer(-.12), casas, ruta] + [Polygon(par(q['p'])).buffer(.01) for q in P['suelos']] + [eje(c).buffer(c['ancho'] / 2, cap_style=2) for c in d['calles'] if c['tipo'] == 'track'])
for h in D['suelos']:
    g = Polygon(h['p']).buffer(0).difference(ocupa); ocupa = ocupa.union(g.buffer(.01)); lista = trozos(g.buffer(-.1).buffer(.1, join_style=2))
    while any(q.interiors for q in lista):  # sin huecos: se parte por la mitad de cada uno
        q = next(q for q in lista if q.interiors); lista.remove(q); x = Polygon(q.interiors[0]).centroid.x; a, b, c, e = q.bounds
        lista += [t for lado in (Polygon([(a - 1, b - 1), (x, b - 1), (x, e + 1), (a - 1, e + 1)]), Polygon([(x, b - 1), (c + 1, b - 1), (c + 1, e + 1), (x, e + 1)])) for t in trozos(q.intersection(lado))]
    for q in lista:
        if q.area > 1: P['suelos'].append({'t': h['t'], 'n': h['n'], 'p': pl(q.simplify(.05).exterior), 'soledad': 1})
json.dump(F, open(R + 'scripts/firmes.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
json.dump(C, open(R + 'scripts/firmes_calles.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
json.dump(P, open(R + 'scripts/parcelas.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(queda), 'piezas de firme y', len(P['suelos']), 'suelos de parcela')
