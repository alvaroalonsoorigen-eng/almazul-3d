"""Carretera SO-350 (Carretera a Gómara) por poniente y sur del casco: eje y ancho leídos en la foto aérea del IGN, y orillas según Street View de abril de 2024.
Corrige el eje en public/data/pueblo.json y añade las orillas a scripts/ronda.json. Se puede repetir. Orden: so350.py, ronda.py y suelos.py."""
import json, math, os, struct
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
lee = lambda n: json.load(open(R + n))
J = 'public/data/pueblo.json'; d, D = lee(J), lee('scripts/ronda.json')
# Eje de partida (OpenStreetMap) y separación del centro real de la calzada a lo largo: s en metros, + hacia poniente.
BASE = [(-222.1, -198.8), (-107.9, -4.6), (-62.3, 77.4), (-44.5, 117.9), (34.5, 312.1), (45.5, 346), (58.7, 397.8)]
SEPARA = [(0, -1.7), (30, -1.7), (90, -1.2), (150, -1), (190, -.9), (240, -.9), (285, -1.6), (325, -1.1), (375, -.3), (430, -.1), (470, 0), (540, -.2), (610, 0), (640, .4), (662, .4)]
tramos, L = [], 0
for a, b in zip(BASE, BASE[1:]): l = math.dist(a, b); tramos.append((L, l, a, b)); L += l
def punto(s, o=0):
    t0, l, a, b = next((t for t in tramos if s <= t[0] + t[1]), tramos[-1]); u = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); t = s - t0
    return a[0] + u[0] * t - u[1] * o, a[1] + u[1] * t + u[0] * o
def separa(s):
    for (a, p), (b, q) in zip(SEPARA, SEPARA[1:]):
        if s <= b: return p + (q - p) * max(0, s - a) / (b - a)
    return SEPARA[-1][1]
eje = [punto(s, separa(s)) for s in [k * 6 for k in range(int(L // 6) + 1)]]
for _ in range(6): eje = [eje[0]] + [((a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4) for a, b, c in zip(eje, eje[1:], eje[2:])] + [eje[-1]]
g = d['terreno']['casco']; v = struct.unpack_from('<%dh' % (g['nx'] * g['nz']), open(R + 'public/data/terreno.bin', 'rb').read(), g['offset'])
fila = lambda q, o, n: min(n - 1, max(0, round((q - o) / g['paso'])))
cota = lambda x, z: v[fila(z, g['z0'], g['nz']) * g['nx'] + fila(x, g['x0'], g['nx'])] / 10
c = next(c for c in d['calles'] if c['id'] == 852638348)
viejo = [c['p'][i:i + 3] for i in range(0, len(c['p']), 3)]
c['p'] = [round(w, 2) for q in [viejo[0]] + [(x, cota(x, z), z) for x, z in eje] for w in q]; c['ancho'] = 5.8; c['anchoFuente'] = 'aérea'
json.dump(d, open(R + J, 'w'), ensure_ascii=False, separators=(',', ':'))
# Orillas: tramo (s0, s1) y banda (o0, o1) respecto al eje de partida.
def banda(s0, s1, o0, o1):
    n = max(1, round((s1 - s0) / 8)); S = [s0 + (s1 - s0) * k / n for k in range(n + 1)]
    f = lambda o, s: o(s) if callable(o) else o
    return [[round(v, 1) for v in punto(s, f(o0, s))] for s in S] + [[round(v, 1) for v in punto(s, f(o1, s))] for s in reversed(S)]
der = lambda e: lambda s: separa(s) + 2.9 + e
izq = lambda e: lambda s: separa(s) - 2.9 - e
O = [('cuneta', 'Cuneta de levante', banda(418, 487, izq(1.2), izq(3))), ('cuneta', 'Cuneta de levante', banda(500, 562, izq(1.2), izq(2.6))), ('cuneta', 'Cuneta de poniente', banda(378, 486, der(1), der(2.2))), ('cuneta', 'Cuneta de poniente', banda(497, 640, der(1), der(2.4))),
     ('prado', 'Hierba entre la carretera y el huerto de poniente', banda(54, 85, der(.4), 9)), ('prado', 'Hierba entre la carretera y el huerto de poniente', banda(93, 190, der(.5), 9)),
     ('seco', 'Ribazo de piedra y hierba', banda(190, 284, der(.5), der(2))), ('prado', 'Ribazo de poniente', banda(190, 284, der(2), 10)),
     ('prado', 'Orilla de poniente', banda(284, 487, der(.4), der(2.2))), ('prado', 'Orilla de poniente', banda(495, 662, der(.4), der(3))),
     ('prado', 'Hierba ante la casa del número 1', banda(85, 113, izq(.5), -13)), ('seco', 'Ribazo de levante', banda(224, 284, izq(1), -6.2)),
     ('seco', 'Maleza al pie de la nave', banda(317, 344, izq(1.2), -8)), ('prado', 'Orilla de levante', banda(346, 379, izq(1), -7)),
     ('prado', 'Orilla de levante', banda(416, 488, izq(.4), -9)), ('prado', 'Orilla de levante', banda(499, 563, izq(.4), -13)), ('prado', 'Orilla de levante', banda(579, 624, izq(.4), -14)), ('prado', 'Orilla de levante', banda(637, 662, izq(.4), -12))]
# Sembrados verdes de poniente, desde la orilla hasta la linde de la foto aérea.
recta = lambda s0, o0, s1, o1: lambda s: o0 + (o1 - o0) * (s - s0) / (s1 - s0)
O += [('prado', 'Orilla de poniente antes del cruce', banda(0, 33, der(.4), 13)[:5] + [[round(v, 1) for v in punto(s, o)] for s, o in ((34.5, 2.2), (36, 3.6), (37.5, 5.5), (39.5, 9), (41, 13))] + banda(0, 33, der(.4), 13)[5:]), ('prado', 'Orilla de levante antes del cruce', banda(0, 50, izq(.8), -11)),
      ('sembrado', 'Sembrado de poniente, primero', banda(286, 352, der(2.2), 27)), ('seco', 'Linde sin labrar', banda(352, 377, der(2.2), 32)),
      ('sembrado', 'Sembrado de poniente, segundo', banda(377, 484, der(2.2), recta(377, 35, 484, 25))),
      ('sembrado', 'Sembrado de poniente, tercero', banda(503, 543, der(3), 36)), ('sembrado', 'Sembrado de poniente, cuarto', banda(550, 636, der(3), 58))]
D['hierba'] = [h for h in D['hierba'] if not h.get('so350')] + [{'t': t, 'n': n + ' (Street View de abril de 2024; contorno, foto aérea del IGN)', 'p': p, 'so350': 1} for t, n, p in O]
json.dump(D, open(R + 'scripts/ronda.json', 'w'), ensure_ascii=False, indent=1)
q = lambda s: tuple(round(v, 2) for v in punto(s, separa(s))); print('Eje de la SO-350:', len(eje), 'puntos;', 's457.5', q(457.5), 's469', q(469), 's32.5', q(32.5), 's0', q(0))
