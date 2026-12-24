"""Dibuja el suelo de las calles del casco en un solo tablero de piezas que encajan sin solaparse: escribe scripts/firmes.json.
Calle = franja alrededor de su eje, menos parcelas y casas (Catastro). Ejes y anchos leídos en la foto aérea del IGN.
Solo hace falta repetirlo si se cambia un eje: uv run --with shapely python scripts/firmes_dibujo.py"""
import json, os, re
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(R + '/public/data/pueblo.json'))
O, K = d['origen'], d['metrosPorGrado']
def pol(p): return Polygon([(p[i], p[i + 1]) for i in range(0, len(p), 2)]).buffer(0)
# Parcelas del Catastro que no son calle. Las rústicas 9xxx son caminos públicos.
PUBLICAS = {'1229502', '1229501'}
parc = []
for b in open(R + '/data/raw/catastro_parcelas.gml', encoding='latin-1').read().split('<cp:CadastralParcel ')[1:]:
    ref = re.search(r'nationalCadastralReference>(\w+)', b).group(1)
    if ref[:7] in PUBLICAS or (ref.startswith('42033A') and ref[9:14].startswith('09')): continue
    for q in re.findall(r'<gml:exterior>.*?<gml:posList[^>]*>([^<]+)', b, re.S):
        w = list(map(float, q.split())); P = Polygon([((w[i + 1] - O['lon']) * K['lon'], -(w[i] - O['lat']) * K['lat']) for i in range(0, len(w), 2)]).buffer(0)
        if P.bounds[0] < 330 and P.bounds[2] > -330 and P.bounds[1] < 420 and P.bounds[3] > -330: parc.append((ref, P))
FRONTON = Polygon([(-35.8, 8.9), (-27.3, 5.4), (-24.5, 14.1), (-21.1, 22.3), (-30.2, 24.15), (-34.8, 19.1)])
ATRIO = Polygon([(-49.6, -10.2), (-49.6, -3.3), (-48.5, -3.3), (-48.5, -1.2), (-45.6, 4.2), (-28.9, 0), (-29.1, -6), (-26.6, -11.5), (-28.8, -13.2), (-48.6, -10.4)]).buffer(0)
PARQUE = Polygon([(-116, -57.5), (-100.2, -57.5), (-98.2, -57.2), (-98.2, -48.9), (-100.2, -47.5), (-116, -47.5)])
PASADIZO = LineString([(-90.5, -68.9), (-80, -74.6)]).buffer(1.9, cap_style=2)
casas = unary_union([pol(e['p']) for e in d['edificios'] if e['id'][:7] != '1229502'])
CORTE = json.load(open(R + '/scripts/firmes_calles.json'))
libres = [Polygon(p) for p in CORTE.get('publico', [])]   # trozos de parcela que en la foto aérea son calle
tapa = unary_union([p.buffer(-.1, join_style=2) for _, p in parc]).difference(unary_union(libres) if libres else Polygon())
tapa = unary_union([tapa, casas.buffer(-.12, join_style=2)]).difference(PASADIZO)
carretera = unary_union([LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]).buffer(c['ancho'] / 2 - .1) for c in d['calles'] if c['tipo'] in ('primary', 'tertiary') or (c.get('nombre') or '').startswith('Carretera')])
tapa = unary_union([tapa, carretera, FRONTON, ATRIO, PARQUE] + [Polygon(p) for p in CORTE.get('verde', [])])
hecho, piezas, juntas = Polygon(), [], {}
def pon(g, mat, color, n):
    global hecho
    g = g.difference(tapa).difference(hecho)
    if g.is_empty: return
    juntas[mat, color] = juntas.get((mat, color), Polygon()).union(g); hecho = hecho.union(g)
for f in CORTE['manchas']: pon(Polygon(f['p']).buffer(0), f['mat'], f['color'], f['n'])
for c in CORTE['calles']:
    L = LineString(c['eje']); pon(L.buffer(c['semi'], cap_style=2 if c.get('recto', 1) else 1, join_style=1), c['mat'], c['color'], c.get('nombre') or 'callejón')
for f in CORTE['rellenos']: pon(Polygon(f['p']).buffer(0), f['mat'], f['color'], f['n'])
# Une lo del mismo firme, cierra rendijas de menos de 60 cm y quita astillas y picos.
hecho = Polygon()
for (mat, color), g in juntas.items():
    otros = unary_union([o for k, o in juntas.items() if k != (mat, color)] + [hecho])
    g = g.buffer(.3, join_style=2).buffer(-.3, join_style=2).difference(tapa).difference(otros)
    g = g.buffer(-.2, join_style=2).buffer(.2, join_style=2, mitre_limit=2).difference(otros)
    # Retranqueo de menos de 1,2 m entre la calle y una fachada: el firme llega hasta la pared.
    muro = casas.intersection(g.envelope.buffer(3))
    tira = unary_union([g, muro]).buffer(.6, join_style=2).buffer(-.6, join_style=2).difference(casas.buffer(-.12, join_style=2)).difference(unary_union([g, otros, FRONTON, ATRIO, PARQUE])).intersection(g.buffer(1.3))
    g = unary_union([g] + [q for q in (tira.geoms if hasattr(tira, 'geoms') else [tira]) if q.area > .15 and q.distance(g) < .02]).buffer(.01).buffer(-.01).difference(otros)
    hecho = hecho.union(g)
    for q in (g.geoms if hasattr(g, 'geoms') else [g]):
        if q.geom_type != 'Polygon' or q.area < 1.5: continue
        s = q.simplify(.03)
        piezas.append({'mat': mat, 'color': color, 'p': [round(v, 2) for x in s.exterior.coords[:-1] for v in x], 'h': [[round(v, 2) for x in i.coords[:-1] for v in x] for i in s.interiors if Polygon(i).area > .3]})
json.dump({'n': 'Lo escribe scripts/firmes_dibujo.py a partir de scripts/firmes_calles.json', 'firmes': piezas}, open(R + '/scripts/firmes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(piezas), 'piezas,', sum(len(q['p']) // 2 for q in piezas), 'vértices,', round(sum(pol(q['p']).area for q in piezas)), 'm2')
