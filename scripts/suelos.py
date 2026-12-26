"""Pone en public/data/pueblo.json el suelo de las calles (scripts/firmes.json) y sus ejes (scripts/firmes_calles.json),
el suelo de las parcelas vacías (scripts/parcelas.json) y los cierres vistos (scripts/cierres.json).
Va después de retocar.py; `npm run cocer` lo llama solo. Se puede repetir."""
import json, math, os, struct
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = R + '/public/data/pueblo.json'
lee = lambda n: json.load(open(R + '/scripts/' + n)) if os.path.exists(R + '/scripts/' + n) else {}
d, F, C = json.load(open(J)), lee('firmes.json'), lee('firmes_calles.json')
g = d['terreno']['casco']; v = struct.unpack_from('<%dh' % (g['nx'] * g['nz']), open(R + '/public/data/terreno.bin', 'rb').read(), g['offset'])
# Los ejes largos salen de la rejilla del casco: fuera se toma la cota del borde.
fila = lambda q, o, n: min(n - 1, max(0, round((q - o) / g['paso'])))
cota = lambda x, z: v[fila(z, g['z0'], g['nz']) * g['nx'] + fila(x, g['x0'], g['nx'])] / 10
fuera = set(C['sustituye']) | {c['id'] for c in C['calles'] + C['otras']}
nuevas = []
for c in C['calles'] + C['otras']:
    q = {'id': c['id'], 'tipo': c.get('tipo', 'residential'), 'ancho': c['ancho'], 'p': [w for x, z in c['eje'] for w in (x, cota(x, z), z)]}
    if c.get('nombre'): q['nombre'] = c['nombre']
    if 'semi' in c: q['plano'] = 1
    if c.get('firme'): q['firme'] = c['firme']
    nuevas.append(q)
# La pista del este pasaba por dentro de una nave: se corre al hueco que hay entre las dos.
for c in d['calles']:
    for x, z, X, Z in C.get('puntos', []):
        for k in range(0, len(c['p']), 3):
            if abs(c['p'][k] - x) < .3 and abs(c['p'][k + 2] - z) < .3 and c['id'] not in fuera: c['p'][k], c['p'][k + 2] = X, Z
d['calles'] = [c for c in d['calles'] if c['id'] not in fuera] + nuevas
d['firmes'] = F['firmes']
S, X = lee('parcelas.json'), lee('cierres.json')
d['parcelas'] = [{'t': s['t'], 'p': s['p']} for s in S.get('suelos', []) + (lee('costuras.json') if os.path.exists(R + '/scripts/costuras.json') else [])]
def parte(p):
    """Puntos cada 2,5 m como mucho, para que la tapia siga el terreno sin saltos."""
    o = p[:2]
    for k in range(0, len(p) - 3, 2):
        a, b = p[k:k + 2], p[k + 2:k + 4]; n = max(1, math.ceil(math.dist(a, b) / 2.5))
        for i in range(1, n + 1): o += [round(a[c] + (b[c] - a[c]) * i / n, 2) for c in (0, 1)]
    return o
viejas = [(p, t) for p, t in zip(d['tapias'], d['tapiaTipos']) if not t.get('cierre') and not any(math.dist(p[:2], q) < .1 for q in X.get('quita', []))]
nuevos = [(parte(c['p']), dict({k: w for k, w in c.items() if k not in ('p', 'n', 'ref')}, cierre=1)) for c in X.get('cierres', [])]
d['tapias'], d['tapiaTipos'] = [p for p, _ in viejas + nuevos], [t for _, t in viejas + nuevos]
for x, z, X_, Z_ in X.get('une', []):  # extremos sueltos que en la realidad llegan a la pared de al lado
    for t in d['tapias']:
        if any(math.dist((X_, Z_), t[a:a + 2]) < .02 and math.dist((x, z), t[b:b + 2]) < .12 for a, b in ((0, 2), (len(t) - 2, len(t) - 4))): break  # ya unida en una pasada anterior
        if math.dist((x, z), t[:2]) < .12: t[:0] = [X_, Z_]; break
        if math.dist((x, z), t[-2:]) < .12: t += [X_, Z_]; break
    else: print('une: no encuentro el extremo', x, z)
json.dump(d, open(J, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f"{len(nuevas)} ejes y {len(d['firmes'])} piezas de firme, {len(d['parcelas'])} suelos de parcela y {len(nuevos)} cierres")
