/** Manchas y faltas de revoco comunes a todo el pueblo. Las manchas se funden con la pared (mismo aparejo, mismo grano, el color cambia poco a poco); las roturas llevan un contorno fino y rasgado.
 *  u: metros desde la izquierda, vista la pared desde fuera; y: metros sobre la calle en ese punto. */
import { Color } from 'three';
import { azar } from '../datos';
import { MAT, type Malla, type V3 } from './malla';
import type { Pared } from './pared';

type Hueco = { a: number; b: number; y0: number; y1: number };
export type Lienzo = { d: Malla; P: Pared; g: (u: number) => number; ale: number; cortes: Hueco[] };
type Campo = (u: number, y: number) => number;

/** Color y aparejo de la pared que se está levantando: lo anota edificios.ts antes de llamar a cada zona. */
export const actual = { c: new Color(), alta: new Color(), zoc: new Color(), tipo: 3, tipoAlta: 3, yAlta: 1e9 };

export const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Ruido de 0 a 1 en dos direcciones, igual en cada visita. */
export function ruido(x: number, y: number) {
  const a = Math.floor(x), b = Math.floor(y), i = suave(0, 1, x - a), j = suave(0, 1, y - b), h = (p: number, q: number) => azar(p * 157.31 + q * 41.77);
  return (h(a, b) * (1 - i) + h(a + 1, b) * i) * (1 - j) + (h(a, b + 1) * (1 - i) + h(a + 1, b + 1) * i) * j;
}
export const nube = (x: number, y: number) => 0.55 * ruido(x, y) + 0.28 * ruido(x * 2.3 + 9, y * 2.3 + 4) + 0.17 * ruido(x * 5.7 + 31, y * 5.7 + 17);

const mezcla = new Color();
function malla(k: Lienzo, caja: [number, number, number, number], E: number) {
  const L = k.P.L, [u0, y0, u1, y1] = caja, us: number[] = [], ys: number[] = [];
  const a0 = Math.max(0.01, u0), a1 = Math.min(L - 0.01, u1), g = [k.g(a0), k.g((a0 + a1) / 2), k.g(a1)], b0 = Math.min(...g) + y0, b1 = Math.min(k.ale - 0.03, Math.max(...g) + y1);
  const nu = Math.max(1, Math.ceil((a1 - a0) / E)), ny = Math.max(1, Math.ceil((b1 - b0) / E));
  for (let i = 0; i <= nu; i++) us.push(a0 + ((a1 - a0) * i) / nu); for (let i = 0; i <= ny; i++) ys.push(b0 + ((b1 - b0) * i) / ny);
  for (const h of k.cortes) { for (const u of [L - h.a, L - h.b]) if (u > a0 && u < a1) us.push(u); for (const y of [h.y0, h.y1]) if (y > b0 && y < b1) ys.push(y); }
  const limpia = (v: number[]) => v.sort((p, q) => p - q).filter((x, i, t) => !i || x - t[i - 1] > 0.004);
  return { us: limpia(us), ys: limpia(ys) };
}
const enHueco = (k: Lienzo, u: number, y: number) => k.cortes.some((h) => u > k.P.L - h.b && u < k.P.L - h.a && y > h.y0 && y < h.y1);
const marco = (k: Lienzo, tipo: number, f: () => void) => { const a = k.d.marco, L = k.P.L; k.d.marco = { ox: k.P.x, oz: k.P.z, ux: k.P.ux, uz: k.P.uz, tipo, L, g: k.g(L - 0.2) + 0.1, g1: k.g(0.2) + 0.1 }; f(); k.d.marco = a; };

/** Mancha que se funde con la pared: `A` da de 0 (pared limpia) a 1 (color `c`). `base`: color de lo que hay debajo si no es la propia pared. */
export const velo = (k: Lienzo, caja: [number, number, number, number], A: Campo, c: string, o: Opciones = {}) => velos(k, caja, [[A, c]], o);
type Opciones = { E?: number; d?: number; base?: string; tipo?: number };
/** Varias manchas en una sola lámina, de la de abajo a la de arriba: se mezclan entre sí sin que ninguna enseñe su borde. */
export function velos(k: Lienzo, caja: [number, number, number, number], capas: [Campo, string][], o: Opciones = {}) {
  const { us, ys } = malla(k, caja, o.E ?? 0.12), d = o.d ?? 0.008, L = k.P.L, n: V3 = [k.P.nx, 0, k.P.nz], fin = capas.map(([, c]) => new Color(c)), abajo = o.base ? new Color(o.base) : null;
  const T = ys.map((y) => us.map((u) => capas.map(([A]) => { const a = Math.min(1, Math.max(0, A(u, y - k.g(u)))); return a < 0.02 ? 0 : a > 0.98 ? 1 : a; })));
  const V = T.map((f) => f.map((t) => (t[t.length - 1] === 1 ? 1 : Math.min(0.999, 1 - t.reduce((p, a) => p * (1 - a), 1)))));
  const alta = (y: number) => !abajo && y > actual.yAlta;
  const color = (t: number[], y: number) => { mezcla.copy(abajo ?? (alta(y) ? actual.alta : actual.c)); t.forEach((a, i) => mezcla.lerp(fin[i], a)); return mezcla.clone(); };
  for (let b = 0; b + 1 < ys.length; b++) { const ym = (ys[b] + ys[b + 1]) / 2, tipo = o.tipo ?? (alta(ym) ? actual.tipoAlta : actual.tipo); marco(k, tipo, () => {
    for (let a = 0; a + 1 < us.length; a++) {
      const q = [V[b][a], V[b][a + 1], V[b + 1][a + 1], V[b + 1][a]]; if (q.every((v) => v <= 0) || enHueco(k, (us[a] + us[a + 1]) / 2, ym)) continue;
      let f = a + 1; if (q.every((v) => v === 1)) while (f + 1 < us.length && f - a < 6 && V[b][f + 1] === 1 && V[b + 1][f + 1] === 1 && !enHueco(k, (us[f] + us[f + 1]) / 2, ym)) f++;
      const p = ([[a, b], [f, b], [f, b + 1], [a, b + 1]] as const).map(([i, j]) => k.P.en(L - us[i], ys[j], d) as V3), cs = [T[b][a], T[b][f], T[b + 1][f], T[b + 1][a]].map((v) => color(v, ym));
      // La diagonal une los dos vértices más parecidos: así no salen dientes de sierra en el fundido.
      if (Math.abs(q[0] - q[2]) <= Math.abs(q[1] - q[3])) { k.d.triV(p[0], p[1], p[2], cs[0], cs[1], cs[2], n); k.d.triV(p[0], p[2], p[3], cs[0], cs[2], cs[3], n); }
      else { k.d.triV(p[0], p[1], p[3], cs[0], cs[1], cs[3], n); k.d.triV(p[1], p[2], p[3], cs[1], cs[2], cs[3], n); }
      a = f - 1;
    }
  }); }
}

/** Rotura: pinta donde `F` es mayor que 0, cortando por el contorno exacto. `tipo` 0 es enfoscado. */
export function rotura(k: Lienzo, caja: [number, number, number, number], F: Campo, c: string, tipo: number, d = 0.012, E = 0.06) {
  const { us, ys } = malla(k, caja, E), L = k.P.L, n: V3 = [k.P.nx, 0, k.P.nz], V = ys.map((y) => us.map((u) => F(u, y - k.g(u)) || -1e-6));
  const pinta = () => { for (let b = 0; b + 1 < ys.length; b++) for (let a = 0; a + 1 < us.length; a++) {
    const ym = (ys[b] + ys[b + 1]) / 2; if (enHueco(k, (us[a] + us[a + 1]) / 2, ym)) continue;
    const v = [V[b][a], V[b][a + 1], V[b + 1][a + 1], V[b + 1][a]]; if (v.every((q) => q <= 0)) continue;
    let f = a + 1; if (v.every((q) => q > 0)) while (f + 1 < us.length && f - a < 12 && V[b][f + 1] > 0 && V[b + 1][f + 1] > 0 && !enHueco(k, (us[f] + us[f + 1]) / 2, ym)) f++;
    const w = f > a + 1 ? [1, 1, 1, 1] : v, e: [number, number][] = [[us[a], ys[b]], [us[f], ys[b]], [us[f], ys[b + 1]], [us[a], ys[b + 1]]], s: V3[] = [];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (w[i] > 0) s.push(k.P.en(L - e[i][0], e[i][1], d)); if (w[i] > 0 !== w[j] > 0) { const t = w[i] / (w[i] - w[j]); s.push(k.P.en(L - e[i][0] - (e[j][0] - e[i][0]) * t, e[i][1] + (e[j][1] - e[i][1]) * t, d)); } }
    for (let i = 1; i + 1 < s.length; i++) k.d.tri(s[0], s[i], s[i + 1], c, n);
    a = f - 1;
  } };
  if (tipo) marco(k, tipo, pinta); else k.d.con(MAT.enfoscado, pinta);
}
/** Grano menudo: escamas irregulares de unos centímetros, más juntas donde `P` se acerca a 1. */
export function motas(k: Lienzo, [u0, y0, u1, y1]: [number, number, number, number], n: number, P: Campo, colores: string[], tam: number, d: number) {
  const L = k.P.L, f: V3 = [k.P.nx, 0, k.P.nz], s = k.P.x * 3.1 + k.P.z * 1.7 + u0; const z = (i: number) => azar(s + i * 1.618);
  marco(k, actual.tipo, () => { for (let i = 0; i < n; i++) {
    const u = u0 + (u1 - u0) * z(i), y = y0 + (y1 - y0) * z(i + 0.37), r = tam * (0.3 + 0.7 * z(i + 0.71) ** 2), h = y + k.g(u); if (z(i + 0.13) > P(u, y) || u - r < 0.02 || u + r > L - 0.02 || h + r > k.ale - 0.03 || enHueco(k, u, h) || enHueco(k, u - r, h) || enHueco(k, u + r, h)) continue;
    const q = [0, 1, 2, 3].map((j) => { const a = j * 1.571 + z(i + j * 0.21) * 0.9, w = r * (0.55 + 0.45 * z(i + j * 0.33)); return k.P.en(L - u - Math.cos(a) * w * 1.5, h + Math.sin(a) * w * 0.8, d) as V3; }), c = colores[Math.floor(z(i + 0.59) * 0.999 * colores.length)];
    k.d.tri(q[0], q[1], q[2], c, f); k.d.tri(q[0], q[2], q[3], c, f);
  } });
}
/** Borde de rotura a la altura `h`: ondas largas y dientes pequeños, distinto en cada pared. */
export const rasgado = (k: Lienzo, u: number, y: number, h: number, largo = 0.35, corto = 0.14) => h - y + largo * (nube(u * 0.9 + k.P.x, 3) - 0.5) + corto * (nube(u * 5 + k.P.z, y * 5) - 0.5) * 2;
/** Zonas [u, y, radio u, radio y, cantidad de 0 a 1] como campo para `velo`. */
export function zonas(k: Lienzo, Z: [number, number, number, number, number][]): { caja: [number, number, number, number]; A: Campo } {
  const s = k.P.x * 1.7 + k.P.z;
  return { caja: [Math.min(...Z.map((z) => z[0] - z[2])), Math.min(...Z.map((z) => z[1] - z[3])), Math.max(...Z.map((z) => z[0] + z[2])), Math.max(...Z.map((z) => z[1] + z[3]))],
    A: (u, y) => { let q = 0; for (const [a, b, rx, ry, n] of Z) q = Math.max(q, Math.min(1.2, n) * (1 - Math.hypot((u - a) / rx, (y - b) / ry) ** 2)); return 0.9 * suave(0.02, 0.34, q - 0.6 * nube(u * 1.1 + s, y * 1.3) - 0.3 * nube(u * 4.5 + s, y * 4.5)) + 0.25 * suave(0.05, 0.6, q) * nube(u * 3 + s, y * 3); } };
}

/** Paredes en las que cada mancha se ve en la foto del Catastro: pared por su largo y lo que lleva. */
const RETOQUES: Record<string, [number, (k: Lienzo) => void][]> = {
  // Casa del 10: revoco naranja comido por el hollín en medio, y remiendos claros de borde roto abajo a la izquierda y alrededor de los huecos.
  '1329405WM7012N_part1': [[6.99, (k) => {
    const fino = (u: number, y: number) => nube(u * 7 + 3, y * 9), R = (u: number, y: number) => 0.34 * (nube(u * 2.1 + 8, y * 2.1) - 0.5) + 0.22 * (nube(u * 7 + 2, y * 7) - 0.5);
    const caja = (u: number, y: number, a: number, b: number, c: number, e: number) => Math.min(u - a, b - u, y - c, e - y) + R(u, y);
    // Cuánto hollín hay a cada altura: mucho entre 1,5 y 3 m, poco arriba.
    const H = (u: number, y: number) => 0.62 * suave(1.5, 0.3, Math.abs(y - 2.25)) + 0.16 * suave(0.7, 0.1, y) + 0.5 * (nube(u * 0.9 + 5, y * 1.1) - 0.5);
    velos(k, [0, -0.2, 6.98, 4.9], [
      [(u, y) => 0.8 + 0.2 * fino(u * 0.6, y * 0.6), '#ad8466'],
      [(u, y) => 0.8 * suave(0.12, 0.62, H(u, y)) * (0.3 + 1.1 * fino(u, y)), '#7f6c5a'],
    ], { E: 0.07 });
    const T = actual.tipo;
    // Grano del revoco comido: escamas menudas, algo más oscuras o más claras que lo que las rodea.
    motas(k, [0.05, 0.05, 6.93, 4.8], 2600, (u, y) => 0.1 + 0.9 * suave(0.15, 0.6, H(u, y)) * fino(u, y) * 1.6, ['#75624f', '#6f5d4d', '#84705c', '#b98f70', '#a98468'], 0.05, 0.0125);
    // Remiendos: primero el labio en sombra y encima el revoco.
    const P: [number, number, number, number, string][] = [[0.15, 2.35, 0.12, 1.5, '#b3aa8c'], [2.05, 4.1, -0.3, 2.45, '#b49e80'], [1.85, 3.1, 3.0, 4.75, '#c2a988'], [4.25, 6.95, 3.35, 4.8, '#aaa08e'], [0.9, 1.5, 4.15, 4.6, '#b0a48e']];
    for (const [a, b, c, e, t] of P) {
      const F = (u: number, y: number) => caja(u, y, a, b, c, e), z: [number, number, number, number] = [a - 0.3, c - 0.3, b + 0.3, e + 0.3];
      rotura(k, z, (u, y) => F(u, y) + 0.016, '#86705a', T, 0.0165, 0.07); rotura(k, z, F, t, T, 0.0205, 0.07);
      motas(k, z, Math.round(90 * (b - a) * (e - c)), (u, y) => (F(u, y) > 0.05 ? 0.8 : 0), ['#9d9078', '#a79a80', '#948469'], 0.045, 0.0245);
    }
  }]],
};
export function retoca(id: string, k: Lienzo) { for (const [l, f] of RETOQUES[id] ?? []) if (Math.abs(k.P.L - l) < 0.06) f(k); }
