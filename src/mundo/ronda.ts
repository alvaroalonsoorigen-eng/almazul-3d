/** Carretera de hormigón que rodea el casco por el norte y remates de suelo del centro. Todo leído en Street View (abril de 2024) y en la foto
 *  aérea del IGN; los datos salen de scripts/ronda.json con scripts/ronda.py. Alturas de muretes y franjas estimadas por proporción. */
import { type Color } from 'three';
import { azar, type Datos } from '../datos';
import DATOS from './ronda.json';
import { manto } from './calles';
import { type Segmento } from './edificios';
import { Malla, MAT, matiz, type V3 } from './malla';

type P2 = [number, number];
type Ronda = { franjas: { mat: 'hormigon' | 'tierra'; color: string; alto: number; p: number[]; libre: number[] }[]; muretes: { alto: number; p: P2[] }[]; bordillos: P2[][]; tapas: P2[]; rejillas: [number, number, number][]; cercos: P2[]; valla: P2[] };
const R = DATOS as unknown as Ronda, ARRIBA: V3 = [0, 1, 0], FIRME = 0.172;

/** Puntos cada `paso` metros con la normal compartida, para que el cuerpo gire seguido en las curvas. */
function hilera(l: P2[], paso: number) {
  const q: P2[] = []; l.forEach((a, k) => { const b = l[k + 1]; if (!b) { q.push(a); return; } const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / paso)); for (let i = 0; i < n; i++) q.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); });
  for (let v = 0; v < 2; v++) { const u = q.map((p) => [...p]); for (let k = 1; k + 1 < u.length; k++) q[k] = [(u[k - 1][0] + 2 * u[k][0] + u[k + 1][0]) / 4, (u[k - 1][1] + 2 * u[k][1] + u[k + 1][1]) / 4]; }
  return q.map((p, k) => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p, n: [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] as P2 }; });
}

export function ronda(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  /** Cuerpo corrido de sección rectangular que sigue el terreno, con los dos extremos cerrados. */
  const cuerpo = (l: P2[], alto: number, g: number, color: string, sucio: string | null, paso: number) => {
    const f = hilera(l, paso), en = (k: number, o: number, h: number): V3 => { const { p, n } = f[k], y = suelo(p[0], p[1]); return [p[0] + n[0] * o, y + h, p[1] + n[1] * o]; }, pie = -0.35;
    // La humedad oscurece la coronación y baja en chorretones de largo desigual: el color se funde de abajo arriba.
    const claro = f.map((_, k) => matiz(color, azar(k * 3 + l[0][0]), 0.05)), negro = f.map((_, k) => (sucio ? matiz(color, 0.5, 0).lerp(matiz(sucio, azar(k * 7 + l[0][1]), 0.1), 0.45 + 0.55 * azar(k * 5 + l[0][0])) : claro[k])), corte = f.map((_, k) => (sucio ? alto - (0.08 + 0.26 * azar(k * 11 + l[0][1])) * Math.min(1, alto / 0.6) : alto));
    const pano = (a: V3, b: V3, c: V3, e: V3, ca: Color, cb: Color, cc: Color, ce: Color, h: V3) => { m.triV(a, b, c, ca, cb, cc, h); m.triV(a, c, e, ca, cc, ce, h); };
    for (let k = 0; k + 1 < f.length; k++) {
      const j = k + 1;
      for (const o of [g / 2, -g / 2]) { const h: V3 = [f[k].n[0] * Math.sign(o), 0, f[k].n[1] * Math.sign(o)]; pano(en(k, o, pie), en(j, o, pie), en(j, o, corte[j]), en(k, o, corte[k]), claro[k], claro[j], claro[j], claro[k], h); if (sucio) pano(en(k, o, corte[k]), en(j, o, corte[j]), en(j, o, alto), en(k, o, alto), claro[k], claro[j], negro[j], negro[k], h); }
      pano(en(k, -g / 2, alto), en(j, -g / 2, alto), en(j, g / 2, alto), en(k, g / 2, alto), negro[k], negro[j], negro[j], negro[k], ARRIBA);
    }
    for (const [k, h] of [[0, 1], [f.length - 1, f.length - 2]]) m.quad(en(k, -g / 2, pie), en(k, g / 2, pie), en(k, g / 2, alto), en(k, -g / 2, alto), color, [f[k].p[0] - f[h].p[0], 0, f[k].p[1] - f[h].p[1]]);
  };
  // Muretes de hormigón de las fincas, con la coronación ennegrecida.
  m.con(MAT.hormigon, () => { for (const { alto, p } of R.muretes) { cuerpo(p, alto + FIRME, 0.2, '#a3978a', '#6a645c', 0.9); for (let k = 0; k + 1 < p.length; k++) segs.push([...p[k], ...p[k + 1]]); } });
  // Bordillos de la pista, de la nave y de la isleta: apenas levantan del hormigón y no cortan el paso.
  m.con(MAT.hormigon, () => { for (const l of R.bordillos) cuerpo(l, FIRME + 0.09, 0.14, '#a59a8b', null, 1.6); });
  // Franjas al pie de las fachadas: el canto solo va en los lados que dan a la calle.
  for (const f of R.franjas) m.con(MAT[f.mat], () => {
    const h = FIRME + f.alto, n = f.p.length / 2; manto(m, d, f.p, [], h, f.color, 1);
    let cx = 0, cz = 0; for (let k = 0; k < n; k++) { cx += f.p[k * 2] / n; cz += f.p[k * 2 + 1] / n; }
    for (let k = 0; k < n; k++) { if (!f.libre[k]) continue; const a: P2 = [f.p[k * 2], f.p[k * 2 + 1]], q = (k + 1) % n, b: P2 = [f.p[q * 2], f.p[q * 2 + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.max(1, Math.round(L)); let o: V3 = [(b[1] - a[1]) / L, 0, -(b[0] - a[0]) / L]; if ((cx - a[0]) * o[0] + (cz - a[1]) * o[2] > 0) o = [-o[0], 0, -o[2]];
      for (let i = 0; i < t; i++) { const e = (s: number, v: number): V3 => { const x = a[0] + ((b[0] - a[0]) * s) / t, z = a[1] + ((b[1] - a[1]) * s) / t; return [x, suelo(x, z) + v, z]; }; m.quad(e(i, 0.05), e(i + 1, 0.05), e(i + 1, h), e(i, h), matiz(f.color, azar(i + k * 5), 0.16), o); } }
  });
  // Tapas de registro y su cerco de hormigón recibido en la calzada.
  const aro = (x: number, z: number, r0: number, r1: number, sobre: number, c: string, irregular = 0) => { const N = 24, v = (k: number, r: number): V3 => { const a = ((k % N) / N) * Math.PI * 2, q = r + irregular * (azar((k % N) * 5 + x) - 0.5), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; return [X, suelo(X, Z) + sobre, Z]; }; for (let k = 0; k < N; k++) { if (r0) m.quad(v(k, r0), v(k + 1, r0), v(k + 1, r1), v(k, r1), c, ARRIBA); else m.tri([x, suelo(x, z) + sobre, z], v(k, r1), v(k + 1, r1), c, ARRIBA); } };
  m.con(MAT.hormigon, () => { for (const [x, z] of R.cercos) aro(x, z, 0.33, 0.56, 0.184, '#a59c90', 0.035); });
  m.con(MAT.metal, () => { for (const [x, z] of R.tapas) { aro(x, z, 0.29, 0.34, 0.2, '#6d6a66'); aro(x, z, 0, 0.29, 0.2, '#3b3836'); for (const g of [0, 1]) for (let k = -2; k <= 2; k++) { const o = k * 0.095, l = Math.sqrt(0.275 ** 2 - o * o), y = suelo(x, z) + 0.204, v = (u: number, t: number): V3 => (g ? [x + t, y, z + u] : [x + u, y, z + t]); m.quad(v(-l, o - 0.012), v(l, o - 0.012), v(l, o + 0.012), v(-l, o + 0.012), '#5d5955', ARRIBA); } } });
  for (const [x, z, giro] of R.rejillas) { const ux = Math.cos(giro), uz = Math.sin(giro), v = (a: number, b: number, s: number): V3 => { const X = x + ux * a - uz * b, Z = z + uz * a + ux * b; return [X, suelo(X, Z) + s, Z]; }, q = (a0: number, a1: number, b0: number, b1: number, s: number, c: string) => m.quad(v(a0, b0, s), v(a1, b0, s), v(a1, b1, s), v(a0, b1, s), c, ARRIBA);
    m.con(MAT.hormigon, () => q(-0.5, 0.5, -0.42, 0.42, 0.184, '#a59c90')); m.con(MAT.metal, () => { q(-0.3, 0.3, -0.2, 0.2, 0.19, '#1f1e1d'); for (let k = 0; k <= 8; k++) q(-0.3 + k * 0.07, -0.265 + k * 0.07, -0.2, 0.2, 0.196, '#6d6a66'); }); }
  // Valla de tubo galvanizado sobre el arroyo, en el cruce con la SO-350 (Street View, julio de 2018): cinco barras y pies cada 2 m.
  m.con(MAT.metal, () => { const G = '#8b8f91', caja = (a: V3, b: V3, g: number) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), v = L > 0.01, nx = v ? -(b[2] - a[2]) / L : 1, nz = v ? (b[0] - a[0]) / L : 0, e = (p: V3, s: number, t: number): V3 => (v ? [p[0] + nx * s * g, p[1] + t * g, p[2] + nz * s * g] : [p[0] + s * g, p[1], p[2] + t * g]), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; Q.forEach(([s, t], k) => { const [S, T] = Q[(k + 1) % 4], h: V3 = v ? [(nx * (s + S)) / 2, (t + T) / 2, (nz * (s + S)) / 2] : [(s + S) / 2, 0, (t + T) / 2]; m.quad(e(a, s, t), e(b, s, t), e(b, S, T), e(a, S, T), G, h); }); };
    for (let k = 0; k + 1 < R.valla.length; k++) { const a = R.valla[k], b = R.valla[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2)), en = (i: number, h: number): V3 => { const x = a[0] + ((b[0] - a[0]) * i) / n, z = a[1] + ((b[1] - a[1]) * i) / n; return [x, suelo(x, z) + 0.12 + h, z]; }; segs.push([...a, ...b]);
      for (let i = 0; i <= n; i++) if (i || !k) caja(en(i, -0.4), en(i, 1), 0.03); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) caja(en(i, 0.2 + j * 0.19), en(i + 1, 0.2 + j * 0.19), 0.02); } });
}
