"""Remata el suelo de las calles: el firme llega al pie de las fachadas y tapias, sin zanja, y las muescas y picos del borde se redondean.
Lee scripts/firmes_base.json (piezas tal como salen de firmes_dibujo.py y rebabas.py; vale vacío o ausente), las cintas de `calles`, las casas y las tapias
de public/data/pueblo.json, y escribe scripts/firmes.json. Se puede repetir. Uso: uv run --no-project --with shapely python scripts/pie_firmes.py"""
import json, math, os
from shapely.geometry import LineString, Polygon, Point
from shapely.ops import unary_union
from shapely.prepared import prep
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARED, HONDO, MUESCA, PICO = .95, 1.8, 2.2, .35      # medio ancho del hueco entre firme y pared; cuánto entra en un callejón; radio que redondea las muescas; medio ancho de un pico que sobra
d = json.load(open(R + '/public/data/pueblo.json'))
B = R + '/scripts/firmes_base.json'; base = json.load(open(B))['firmes'] if os.path.exists(B) else []
par = lambda p: [(p[i], p[i + 1]) for i in range(0, len(p), 2)]
trozos = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and not q.is_empty]
def cierra(g, r): return g.buffer(r, join_style=1, quad_segs=3).buffer(-r, join_style=1, quad_segs=3)
def abre(g, r): return g.buffer(-r, join_style=2).buffer(r, join_style=2, mitre_limit=2)
pieza = [(f['mat'], f['color'], Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0)) for f in base]
casas = unary_union([Polygon(par(e['p'])).buffer(0) for e in d['edificios']])
muros = unary_union([LineString(par(t)).buffer(.22, cap_style=2, join_style=2) for t in d['tapias'] if len(t) > 3])
cerca = casas.buffer(40)
def firme(c):
    if 'Quiñoner' in (c.get('nombre') or ''): return 'hormigon'      # como en src/pueblo.ts: esa carretera se dibuja clara
    if c.get('firme') == 'asphalt' or c['tipo'] in ('primary', 'tertiary'): return 'asfalto'
    return 'tierra' if c['tipo'] in ('track', 'path', 'footway') else 'hormigon'
cinta = [(firme(c), LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]).buffer(c['ancho'] / 2, cap_style=2).intersection(cerca)) for c in d['calles'] if not c.get('plano') and len(c['p']) > 5]
cintas = unary_union([g for m, g in cinta if m != 'tierra'])
# Las carreteras tienen su cuneta: ahí el hueco hasta la tapia es de verdad y no se rellena.
ruta = unary_union([LineString([(c['p'][k], c['p'][k + 2]) for k in range(0, len(c['p']), 3)]).buffer(c['ancho'] / 2 + .3, cap_style=2).intersection(cerca) for c in d['calles'] if c['tipo'] in ('primary', 'secondary', 'tertiary')])
# Donde no se toca: lo hecho a mano y las parcelas con suelo propio.
CORTE = json.load(open(R + '/scripts/firmes_calles.json')) if os.path.exists(R + '/scripts/firmes_calles.json') else {}
# Retoques leídos en foto sobre las piezas base: `quitaFirme` (ahí es tierra) y `ponFirme` (paño con otro suelo, que manda sobre los demás).
quita = unary_union([Polygon(q['p']).buffer(0) for q in CORTE.get('quitaFirme', [])]); pon = [(f['mat'], f['color'], Polygon(f['p']).buffer(0).difference(casas.buffer(-.1, join_style=2))) for f in CORTE.get('ponFirme', [])]
pieza = [(m, c, g.difference(quita).difference(unary_union([p for _, _, p in pon]))) for m, c, g in pieza] + pon
veda = unary_union([Polygon(p).buffer(0) for p in CORTE.get('noRelleno', [])] + [Polygon(par(s['p'])).buffer(0) for s in d.get('parcelas', [])])
duro = unary_union([g for m, _, g in pieza if m != 'tierra'])
verde = unary_union([Polygon(p).buffer(0) for p in CORTE.get('verde', [])] + [quita])   # isletas: solo se les redondea la muesca, no se invaden
# 1. Picos: las lenguas de menos de 70 cm que no van pegadas a una pared se quitan.
pico = [q for q in trozos(duro.difference(abre(duro, PICO))) if q.area > .02 and q.distance(casas) > .3 and q.distance(cintas) > .3]
# Y las esquinas vivas que dan a campo abierto se redondean: en la foto el borde gastado nunca hace escuadra.
llano = unary_union([casas, muros, cintas, veda, verde.buffer(-.5)]).buffer(.3)
pico += [q for q in trozos(duro.difference(duro.buffer(-1.2, join_style=1, quad_segs=3).buffer(1.2, join_style=1, quad_segs=3))) if .02 < q.area < .9 and not q.intersects(llano)]
pico = unary_union(pico).buffer(.02) if pico else Polygon()
pieza = [(m, c, g.difference(pico)) for m, c, g in pieza]
todo = unary_union([duro.difference(pico), cintas])
# 2. Muescas del borde y hueco hasta la pared.
solido = unary_union([casas, muros]); dentro = casas.buffer(-.1, join_style=2)
nuevo = unary_union([cierra(todo, MUESCA).difference(solido.buffer(.02)), cierra(unary_union([todo.difference(ruta), solido]), PARED).difference(dentro).difference(verde).intersection(todo.difference(ruta).buffer(HONDO))]).difference(todo).difference(veda)
nuevo = nuevo.difference(unary_union([g for m, _, g in pieza if m == 'tierra']))
# 3. Islas de tierra de menos de 6 m2 encerradas entre el firme y las paredes, y remates pedidos a mano (`alPie`: delante de un portón).
masa = unary_union([todo, nuevo, solido]).buffer(.03)
isla = unary_union([Polygon(h) for q in trozos(masa) for h in q.interiors if Polygon(h).area < 6 and Polygon(h).distance(todo) < 1.3])
mano = [Polygon(p).buffer(0) for p in CORTE.get('alPie', [])]
nuevo = unary_union([nuevo, isla.buffer(.05).difference(dentro).difference(veda).difference(verde)] + mano).difference(todo).difference(unary_union([g for m, _, g in pieza if m == 'tierra']))
tronco = prep(todo.buffer(.03)); suma, n, area = {}, 0, 0
def limite(g, q): return g.buffer(.04).intersection(q.boundary).length
for q in trozos(nuevo.difference(muros.buffer(-.1))):
    if q.area < .03 or not tronco.intersects(q): continue
    if limite(todo, q) < .3: continue
    # Lo que queda pegado solo por una esquina, o detrás de la tapia, no es calle.
    k = max(range(len(pieza)), key=lambda i: limite(pieza[i][2], q) if pieza[i][0] != 'tierra' else -1, default=None)
    if k is not None and limite(pieza[k][2], q) < .1: k = None
    if k is None:
        m = max([(limite(g, q), m) for m, g in cinta if m != 'tierra'], default=(0, ''))[1]; clave = (m, {'asfalto': '#74716e', 'hormigon': '#b3aea3'}[m])
    else: clave = k
    suma.setdefault(clave, []).append(q); n += 1; area += q.area
sale = []
for i, (m, c, g) in enumerate(pieza): sale.append((m, c, unary_union([g] + [q.buffer(.015, join_style=2) for q in suma.pop(i, [])])))
for (m, c), l in suma.items(): sale.append((m, c, unary_union([q.buffer(.015, join_style=2) for q in l])))
firmes, hecho = [], Polygon()
# Junto a una cinta del mismo firme la pieza monta 45 cm sobre ella: a tope quedaba un hilo de tierra en la junta.
monta = {t: unary_union([g for m, g in cinta if m == t]).difference(unary_union([g for m, g in cinta if m not in (t, 'tierra')])).difference(dentro).difference(quita) for t in ('asfalto', 'hormigon')}
sale = [(m, c, unary_union([g, g.buffer(.45, join_style=2).intersection(monta[m])]) if m in monta else g) for m, c, g in sale]
for m, c, g in sale:
    g = g.difference(hecho); hecho = hecho.union(g)
    for q in trozos(g):
        q = q.simplify(.05)
        if q.area < .05: continue
        pl = lambda r: [round(v, 2) for x in list(r.coords)[:-1] for v in x]
        firmes.append({'mat': m, 'color': c, 'p': pl(q.exterior), 'h': [pl(h) for h in q.interiors if Polygon(h).area > .3]})
json.dump({'n': 'Lo escribe scripts/pie_firmes.py a partir de scripts/firmes_base.json', 'firmes': firmes}, open(R + '/scripts/firmes.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(n, 'rellenos,', round(area), 'm2;', round(pico.area, 1), 'm2 de picos;', len(firmes), 'piezas,', sum(len(f['p']) // 2 + sum(len(h) // 2 for h in f['h']) for f in firmes), 'vértices (antes', sum(len(f['p']) // 2 + sum(len(h) // 2 for h in f['h']) for f in base), ')')
# 4. Costuras: rendijas de menos de 70 cm entre dos suelos de parcela, por las que asomaba la tierra en triángulos claros.
suelos = [(s['t'], Polygon(par(s['p'])).buffer(0)) for s in json.load(open(R + '/scripts/parcelas.json'))['suelos']]
junto = unary_union([g for _, g in suelos]); pisado = unary_union([solido.buffer(.05)] + [Polygon(par(f['p']), [par(h) for h in f['h']]).buffer(0) for f in firmes])
cose = []
for q in trozos(junto.buffer(.35, join_style=2).buffer(-.35, join_style=2).difference(junto).difference(pisado)):
    if q.area < .01: continue
    t = max(suelos, key=lambda s: limite(s[1], q) if s[1].distance(q) < .1 else 0)
    if limite(junto, q) < .6 * q.length: continue
    cose.append({'t': t[0], 'p': [round(v, 2) for x in list(q.buffer(.012, join_style=2).simplify(.02).exterior.coords)[:-1] for v in x]})
# Franjas entre una parcela y el firme leídas en la foto aérea (`cosePie`): toman el suelo de la parcela, sin cuña de otro color.
for f in CORTE.get('cosePie', []):
    for q in trozos(Polygon(f['p']).buffer(0).difference(junto).difference(pisado)):
        if q.area > .05: cose.append({'t': f['t'], 'p': [round(v, 2) for x in list(q.buffer(.012, join_style=2).simplify(.02).exterior.coords)[:-1] for v in x]})
json.dump(cose, open(R + '/scripts/costuras.json', 'w'), separators=(',', ':'))
print(len(cose), 'costuras entre parcelas')
