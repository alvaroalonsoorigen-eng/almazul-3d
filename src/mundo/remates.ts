/** Cabezal de la tajea en la boca sur del camino de la Soledad y zanja que llega a él. Street View de abril de 2024; medidas estimadas por proporción. */
import { alturaTerreno, registrarSuelo, type Datos } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';

type P2 = [number, number];
/** Pie del cabezal en el eje de la carretera; `N`, hacia la zanja (al norte); `A`, hacia levante. */
const E: P2 = [32.69, 307.79], N: P2 = [-0.356, -0.934], A: P2 = [0.934, -0.356];
const LARGO = 5.5, HONDO = 0.55, O0 = 3.3, O1 = 4.8, G = 0.2;
const pasa = (t: number) => { const s = Math.max(0, Math.min(1, t)); return s * s * (3 - 2 * s); };
/** Hondura de la zanja. Con `bajo`, sigue por debajo de la losa para que el terreno no asome delante del cabezal. */
function honda(x: number, z: number, bajo: boolean) {
  const a = x - E[0], b = z - E[1], t = a * N[0] + b * N[1], o = a * A[0] + b * A[1]; if (t < (bajo ? -0.75 : 0) || t > LARGO || Math.abs(o - 4) > 1) return 0;
  return HONDO * pasa(1 - Math.max(0, t - 1) / (LARGO - 1)) * Math.cos((Math.PI / 2) * (o - 4)) ** 2;
}
/** Cuadros del terreno que llevan malla fina: los que pisa la zanja. */
export const fina = (x: number, z: number) => x > 29 && x < 39 && z > 299 && z < 309;
/** Cota en la malla fina, interpolada entre sus nudos como la dibuja el terreno: así la hierba apoya justo encima. */
export function alturaFina(d: Datos, x: number, z: number) {
  const w = 0.25, i = Math.floor(x / w + 1e-6), j = Math.floor(z / w + 1e-6), u = x / w - i, v = z / w - j, h = (a: number, b: number) => honda((i + a) * w, (j + b) * w, true), b = h(1, 0), c = h(0, 1);
  if (u + v <= 1) { const a = h(0, 0); return alturaTerreno(d, x, z) - (a + (b - a) * u + (c - a) * v); }
  const e = h(1, 1); return alturaTerreno(d, x, z) - (e + (c - e) * (1 - u) + (b - e) * (1 - v));
}
/** Borde de la losa que remata el cabezal: ahí no baja arcén, que lo taparía. */
export const enCabezal = (x: number, z: number) => { const a = x - E[0], b = z - E[1], t = a * N[0] + b * N[1], o = a * A[0] + b * A[1]; return t > -0.4 && t < 1.2 && o > 3.1 && o < 5; };
export function sueloRemates(d: Datos) { registrarSuelo(d, { x0: 32, x1: 38, z0: 299, z1: 307.5, dentro: (x, z) => honda(x, z, false) > 0, y: (x, z) => alturaFina(d, x, z) }); }

export function remates(d: Datos, m: Malla) {
  const p = (o: number, t: number): P2 => [E[0] + A[0] * o + N[0] * t, E[1] + A[1] * o + N[1] * t], alto = (o: number) => alturaTerreno(d, ...p(o, 0)) + 0.2, V = (o: number, t: number, y: number): V3 => { const q = p(o, t); return [q[0], y, q[1]]; };
  const cara: V3 = [N[0], 0, N[1]], C = '#8d8478', cO = 3.85, R = 0.25, cY = Math.min(alto(O0), alto(O1)) - 0.12 - R, fondo = cY - R - 0.45, n = 20;
  m.con(MAT.hormigon, () => {
    // Coronación y costados; el dorso queda dentro de la tierra.
    m.quad(V(O0, 0, alto(O0)), V(O1, 0, alto(O1)), V(O1, -G, alto(O1)), V(O0, -G, alto(O0)), '#a59b8d', [0, 1, 0]);
    for (const [o, s] of [[O0, -1], [O1, 1]]) m.quad(V(o, 0, fondo), V(o, -G, fondo), V(o, -G, alto(o)), V(o, 0, alto(o)), C, [A[0] * s, 0, A[1] * s]);
    // Frente con el hueco redondo: del círculo al borde de la pared.
    const borde = (a: number): [number, number] => { const c = Math.cos(a), s = Math.sin(a), k = Math.min(c > 1e-6 ? (O1 - cO) / c : c < -1e-6 ? (O0 - cO) / c : 1e9, s > 1e-6 ? (alto(cO) - cY) / s : s < -1e-6 ? (fondo - cY) / s : 1e9), o = cO + c * k, y = cY + s * k; return [o, s > 0 && Math.abs(y - alto(cO)) < 1e-6 ? alto(o) : y]; };
    const esq = [[O1, alto(cO)], [O0, alto(cO)], [O0, fondo], [O1, fondo]].map(([o, y]) => (Math.atan2(y - cY, o - cO) + Math.PI * 2) % (Math.PI * 2)), as = [...Array.from({ length: n }, (_, k) => (k * Math.PI * 2) / n), ...esq].sort((a, b) => a - b);
    as.forEach((a, k) => { const b = k + 1 < as.length ? as[k + 1] : as[0] + Math.PI * 2; if (b - a < 1e-4) return; const e = (w: number, t: number, r = R): V3 => V(cO + Math.cos(w) * r, t, cY + Math.sin(w) * r), P = borde(a), Q = borde(b);
      m.quad(e(a, 0), e(b, 0), V(Q[0], 0, Q[1]), V(P[0], 0, P[1]), C, cara);
      const w = (a + b) / 2; m.quad(e(a, 0), e(b, 0), e(b, -0.05), e(a, -0.05), matiz('#4c463f', 0.5, 0), [-Math.cos(w) * A[0], -Math.sin(w), -Math.cos(w) * A[1]]);
      m.tri(e(a, 0.006), e(b, 0.006), V(cO, 0.006, cY), '#0b0a09', cara); });
  });
}
