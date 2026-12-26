"""Mete en el suelo la carretera de hormigón que rodea el casco por el norte y el callejón de la nave (scripts/ronda.json).
Quita los retales que había a su alrededor y encaja la pieza con las calles que ya están. Escribe scripts/firmes.json y los ejes de scripts/firmes_calles.json.
Se puede repetir. Uso: uv run --no-project --with shapely python scripts/ronda.py"""
import json, os
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
lee = lambda n: json.load(open(R + n))
D, F, C, d = lee('scripts/ronda.json'), lee('scripts/firmes.json'), lee('scripts/firmes_calles.json'), lee('public/data/pueblo.json')
par = lambda p: [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
pol = lambda f: Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0)
trozos = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon']
# Tono de calzadas y patios medido en Street View de abril de 2024: más cálido que el de partida.
for f in F['firmes']: f['color'] = D['tono'].get(f['color'], f['color'])
for t in D['tono_en']:
    for f in F['firmes']:
        if pol(f).contains(Point(t['p'])): f['color'] = t['color']
casas = unary_union([Polygon(par(e['p'])).buffer(0) for e in d['edificios']]).buffer(-.1, join_style=2)
eje = lambda c: LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)])
ruta = unary_union([eje(c).buffer(c['ancho'] / 2 - .1, cap_style=2) for c in d['calles'] if c['tipo'] in ('primary', 'tertiary')])
nuevas = [Polygon(p).buffer(0) for p in D['piezas']]
todo = unary_union(nuevas)
# Retales sueltos que rellenaban el borde viejo, y la propia pieza si ya estaba puesta.
queda = [f for f in F['firmes'] if not (f['mat'] == 'hormigon' and pol(f).area < D['retal'] and pol(f).difference(todo.buffer(1.5)).area < .35 * pol(f).area) and not f.get('ronda') or f.get('mitad')]
queda = [f for f in queda if not any(pol(f).contains(Point(q)) for q in D['quita'])]
otros = unary_union([pol(f) for f in queda])
g = unary_union([todo, *[Polygon(p).buffer(0) for p in D.get('suma', [])]]).difference(unary_union([otros, casas, ruta]))
# Sin rendija con las calles vecinas del mismo material: monta 2 cm.
g = unary_union([g, g.buffer(.02, join_style=2).intersection(otros)]).buffer(-.05, join_style=2).buffer(.05, join_style=2)
pl = lambda r: [round(v, 2) for q in list(r.coords)[:-1] for v in q]
anillo = trozos(g)
for q in anillo:
    if q.area < .3: continue
    q = q.simplify(.03); queda.append({'mat': D['mat'], 'color': D['color'], 'p': pl(q.exterior), 'h': [pl(h) for h in q.interiors if Polygon(h).area > .3], 'ronda': 1})
# Calles con media calzada de cada material: la mitad se recorta del firme que había.
for h in D['mitades']:
    zona = Polygon(h['p']).buffer(0)
    for f in [f for f in queda if f['mat'] != h['mat'] and pol(f).intersects(zona)]:
        queda.remove(f); base = pol(f)
        for q, r in [(q, dict(f)) for q in trozos(base.difference(zona))] + [(q, {'mat': h['mat'], 'color': h['color'], 'mitad': 1}) for q in trozos(base.intersection(zona))]:
            if q.area > .3: queda.append(dict(r, p=pl(q.exterior), h=[pl(i) for i in q.interiors]))
# Huecos de tierra que en la calle son firme: se cierran contra lo que ya hay, sin meterse bajo los peldaños del atrio.
for h in D['rellenos']:
    hay = unary_union([pol(f) for f in queda]); g = Polygon(h['p']).buffer(0).difference(unary_union([hay, Polygon(D['peldanos'])] + ([] if h.get('patio') else [casas])))
    g = unary_union([g, g.buffer(.02, join_style=2).intersection(hay)]).buffer(-.04, join_style=2).buffer(.04, join_style=2)
    for q in trozos(g):
        if q.area > .3: queda.append({'mat': h['mat'], 'color': h['color'], 'p': pl(q.exterior), 'h': [pl(i) for i in q.interiors if Polygon(i).area > .3], 'ronda': 1}); print(h['n'][:30], round(q.area, 1), 'm2')
F['firmes'] = queda; json.dump(F, open(R + 'scripts/firmes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
# Junta central y juntas a escuadra: el eje se redondea para que no doblen en ángulo.
def curva(l):
    for _ in range(3): l = [l[0]] + [[round(a[k] + (b[k] - a[k]) * t, 2) for k in (0, 1)] for a, b in zip(l, l[1:]) for t in (.25, .75)] + [l[-1]]
    return l
D['ejes'] = [dict(c, eje=curva(c['eje'])) if 'semi' in c else c for c in D['ejes']]
ids = {c['id'] for c in D['ejes']}; C['otras'] = [c for c in C['otras'] if c['id'] not in ids] + D['ejes']
json.dump(C, open(R + 'scripts/firmes_calles.json', 'w'), ensure_ascii=False, indent=1)
# Hierba y tierra de los lados, sin pisar calzada, casas ni parcelas ya puestas.
P = lee('scripts/parcelas.json'); P['suelos'] = [q for q in P['suelos'] if not q.get('ronda')]
ocupa = unary_union([unary_union([pol(f) for f in queda]).buffer(-.12), casas, ruta] + [Polygon(par(q['p'])).buffer(.01) for q in P['suelos']] + [eje(c).buffer(c['ancho'] / 2, cap_style=2) for c in d['calles'] if c['tipo'] == 'track'])
for h in D['hierba'] + [{'t': o['t'], 'n': o.get('n', 'Orilla de hierba'), 'g': LineString(o['l']).buffer(o['w'], cap_style=1, quad_segs=3)} for o in D['orla']]:
    g = (h['g'] if 'g' in h else Polygon(h['p']).buffer(0)).difference(ocupa); ocupa = ocupa.union(g.buffer(.01))
    # Sin huecos: se parte por la mitad de cada uno.
    lista = trozos(g.buffer(-.1).buffer(.1, join_style=2))
    while any(q.interiors for q in lista):
        q = next(q for q in lista if q.interiors); lista.remove(q); x = Polygon(q.interiors[0]).centroid.x; a, b, c, e = q.bounds
        lista += [t for lado in (Polygon([(a - 1, b - 1), (x, b - 1), (x, e + 1), (a - 1, e + 1)]), Polygon([(x, b - 1), (c + 1, b - 1), (c + 1, e + 1), (x, e + 1)])) for t in trozos(q.intersection(lado))]
    for q in lista:
        if q.area > 1: P['suelos'].append({'t': h['t'], 'n': h.get('n', ''), 'p': pl(q.simplify(.05).exterior), 'ronda': 1})
json.dump(P, open(R + 'scripts/parcelas.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(queda), 'piezas; anillo', [round(q.area) for q in anillo], 'm2')
# Franjas de hormigón o tierra al pie de las fachadas (Street View de abril de 2024): se sacan de las plantas del Catastro.
sal = []
for f in D['franjas']:
    zona = Polygon(f['zona']).buffer(0); pared = unary_union([Polygon(par(e['p'])).buffer(0) for e in d['edificios']]).intersection(zona.buffer(6))
    tapia = unary_union([LineString(par(t)).buffer(.2, cap_style=2) for t in d['tapias'] if len(t) > 3]).intersection(zona.buffer(3))
    tira = pared.buffer(f['w'], join_style=2, mitre_limit=2).difference(unary_union([pared, tapia])).intersection(zona).buffer(-.06).buffer(.06, join_style=2)
    for q in trozos(tira):
        if q.area < .5: continue
        q = q.simplify(.04); r = [[round(v, 2) for v in p] for p in q.exterior.coords[:-1]]
        # Lados libres: los que no van pegados a la pared llevan canto.
        libre = [int(LineString([a, b]).interpolate(.5, normalized=True).distance(pared) > .12) for a, b in zip(r, r[1:] + r[:1])]
        sal.append({'mat': f['mat'], 'color': f['color'], 'alto': f['alto'], 'p': [v for p in r for v in p], 'libre': libre}); print(f['n'], round(q.area, 1), 'm2')
# Los muretes marcados van en el mismo canto de la calzada, como en la foto.
canto = max(anillo, key=lambda q: q.area).exterior
def al_canto(l):
    n = max(2, round(LineString(l).length / 2)); o = []
    for k in range(n + 1):
        p = LineString(l).interpolate(k / n, normalized=True); q = canto.interpolate(canto.project(p)); o.append([round(q.x, 2), round(q.y, 2)])
    return o
mur = [{'alto': h['alto'], 'p': al_canto(h['p']) if h.get('borde') else h['p']} for h in D['muretes']]
json.dump({'franjas': sal, 'muretes': mur, 'bordillos': D['bordillos'], 'tapas': D['tapas'], 'rejillas': D['rejillas'], 'cercos': D['cercos'], 'valla': D['valla']}, open(R + 'src/mundo/ronda.json', 'w'), ensure_ascii=False, separators=(',', ':'))
