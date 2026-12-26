"""Cierra las cuñas y rendijas de tierra que quedaban entre dos piezas de hierba en las orillas de la SO-350, la Quiñonería y la Soledad.
Va después de remates.py y antes de suelos.py. Se puede repetir. Uso: uv run --no-project --with shapely python scripts/orillas.py"""
import json, os
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
lee = lambda n: json.load(open(R + n, encoding='utf8'))
def guarda(n, o): json.dump(o, open(R + n, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
par = lambda p: [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
trozos = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon']
pl = lambda r: [round(v, 2) for q in list(r.coords)[:-1] for v in q]
F, P, d = lee('scripts/firmes.json'), lee('scripts/parcelas.json'), lee('public/data/pueblo.json')
# Rincón de tierra entre las dos naves de Carretera a Gómara: el asfalto se metía por detrás de las dos esquinas y dejaba picos. Ahora va recto de esquina a esquina.
A, B, recto = (-12.93, 96.62), (-13.98, 101.94), [(-12.8, 96.9), (-12.62, 98.5), (-12.55, 100.6), (-12.95, 101.55), (-13.7, 101.95)]
for f in F['firmes']:
    r = par(f['p'])
    if A in r and B in r and recto[1] not in r:
        i, j = r.index(A), r.index(B); n = (j - i) % len(r); r = r[i:] + r[:i]; assert n < 24; f['p'] = [v for q in [r[0]] + recto + r[n:] for v in q]; print('Rincón de las naves: recto')
# Lenguas de hormigón que acababan en punta sobre la hierba: esquina de Colmenas con la Soledad, muro de Colmenas y arranque de la isleta de la calle Real.
def recorta(zona, n):
    z = Polygon(zona)
    for f in list(F['firmes']):
        g = Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0)
        if f['mat'] != 'hormigon' or f.get('ronda') or f.get('soledad') or g.intersection(z).area < .02: continue
        F['firmes'].remove(f); F['firmes'] += [dict(f, p=pl(q.exterior), h=[pl(h) for h in q.interiors]) for q in trozos(g.difference(z)) if q.area > .3]; print(n)
ESQUINAS = [([(-.6, 159.95), (-.05, 159), (1.7, 158.3), (1.9, 161.45), (-.6, 161.45)], 'Esquina de Colmenas con la Soledad'), ([(30.4, -224.6), (33.4, -222.2), (32.9, -221.3), (30.4, -221.1)], 'Pie del muro de Colmenas'), ([(74.3, -194.05), (75.8, -194.05), (75.8, -194.76), (74.3, -194.84)], 'Isleta de la calle Real')]
for z, n in ESQUINAS: recorta(z, n)
guarda('scripts/firmes.json', F)

P['suelos'] = [q for q in P['suelos'] if not q.get('orilla')]
pol = lambda p: Polygon(par(p)).buffer(0)
eje = lambda c: LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)])
firmes = unary_union([Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0) for f in F['firmes']])
vias = unary_union([eje(c).buffer(c['ancho'] / 2 - .02, cap_style=2) for c in d['calles'] if not c.get('plano')])
duro = unary_union([firmes.buffer(-.12), vias]); casas = unary_union([pol(e['p']) for e in d['edificios']])
tapias = unary_union([LineString(par(t)).buffer(.15, cap_style=2) for t in d['tapias'] if len(t) > 3])
hierba = unary_union([pol(q['p']).buffer(.005) for q in P['suelos'] if q['t'] in ('prado', 'seco', 'cuneta', 'sembrado')])
suelos = unary_union([pol(q['p']).buffer(.005) for q in P['suelos']])
zona = unary_union([eje(c).buffer(17) for c in d['calles'] if c['id'] in (852638348, 39352644, -62)])
hueco = zona.buffer(3).difference(unary_union([suelos, duro, casas, tapias]))
# Lo que no llega a 1,8 m de ancho y tiene hierba a los lados. Las tiras de tierra junto a la calzada se quedan: son el arcén de verdad.
puestas = 0
def pon(g, n, bajo=0):
    # `bajo`: cuánto se mete la hierba por debajo del firme, donde el borde dibujado va más atrás que su contorno.
    global puestas
    for q in trozos(g.difference(unary_union([duro.buffer(-bajo), casas]))):
        for h in ([q] if not q.interiors else trozos(q.difference(LineString([(q.interiors[0].centroid.x, -999), (q.interiors[0].centroid.x, 999)]).buffer(.01)))):
            if h.area > .015: P['suelos'].append({'t': 'prado', 'n': n, 'p': pl(h.simplify(.01).exterior), 'orilla': 1}); puestas += 1
estrecho = hueco.difference(hueco.buffer(-.9).buffer(.93)); total = 0; lista = []
for q in trozos(estrecho.intersection(zona)):
    if q.area < .015: continue
    L = q.length; h = q.boundary.intersection(hierba.buffer(.03)).length / L; f = q.boundary.intersection(duro.buffer(.2)).length / L; t = q.boundary.intersection(hueco.buffer(-.05)).length / L
    if h > (.6 if q.area > 1 else .45) and f < .25: lista.append(q); total += q.area; print('  %6.2f m2 hierba %.2f firme %.2f en (%.1f, %.1f)' % (q.area, h, f, *q.representative_point().coords[0]))
pon(unary_union([q.buffer(.03, join_style=2) for q in lista]), 'Rendija entre dos piezas de hierba')
# Cuña de tierra entre la cuneta y el bancal, junto a Colmenas: en Street View (abril de 2024) es hierba seguida.
pon(Polygon([(-17.2, 162.2), (-8.9, 163), (-8.9, 175), (-12.2, 175)]).intersection(hueco).buffer(.03, join_style=2), 'Hierba entre la cuneta y el bancal')
for z, n in ESQUINAS[::2] + [([(30.4, -226.2), (34.6, -222.6), (32.9, -221), (30.4, -221)], 'Pie del muro de Colmenas'), ([(-193.5, -144.5), (-188.6, -144.5), (-188.6, -138.4), (-191.5, -138.4)], 'Hierba hasta el asfalto'), ([(4.1, 156.2), (4.55, 156.45), (13, 156.45), (13, 157.4), (4.1, 157.4)], 'Arranque de la Soledad'),
             ([(9.7, 177.9), (11.8, 178.5), (11.6, 179.3), (10.2, 178.8), (9.7, 178.5)], 'Borde del camino de la nave'), ([(10.8, 183), (15, 184.55), (22, 186.95), (30, 188.65), (34, 189.02), (34, 189.7), (21.9, 187.7), (10.9, 183.8)], 'Borde del camino de la nave')]:
    b = .7 if 'muro' in n else .3 if 'nave' in n else 0
    pon(Polygon(z).intersection(zona.buffer(20)).difference(unary_union([suelos, duro.buffer(-b), casas, tapias])).buffer(.02, join_style=2), 'Hierba: ' + n, b)
guarda('scripts/parcelas.json', P); print('Orillas:', puestas, 'piezas,', round(total, 1), 'm2 de rendijas')
