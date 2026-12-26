/** Camino de la Soledad: bordillos de la losa de hormigón y humilladero de las tres cruces. Street View de abril de 2024; contornos, en la foto aérea del IGN.
 *  Alturas del humilladero estimadas por proporción; el dorso no se ve en ninguna foto. */
import { azar, registrarSuelo, alturaTerreno, type Datos } from '../datos';
import DATOS from './soledad.json';
import { type Segmento } from './edificios';
import { Malla, MAT, matiz, type V3 } from './malla';

type P2 = [number, number];
const ARRIBA: V3 = [0, 1, 0], FIRME = 0.172;
/** Ejes del humilladero: `u` a lo largo del muro, hacia el sur; `v` hacia el camino. */
const B: P2 = [65.5, 306.95], U: P2 = [0.82, 0.572], V: P2 = [-0.572, 0.82];
const H = { u0: -3.1, u1: 2.8, v0: -0.35, v1: 2.6, e0: -0.8, e1: 2, huella: 0.4, n: 4 };
const suelta = (u: number, v: number): P2 => [B[0] + U[0] * u + V[0] * v, B[1] + U[1] * u + V[1] * v];
const local = (x: number, z: number): P2 => { const a = x - B[0], b = z - B[1]; return [a * U[0] + b * U[1], a * V[0] + b * V[1]]; };
/** El rellano queda a ras de la ladera por detrás; los peldaños salvan lo que hay hasta el camino. */
const cota = (d: Datos) => alturaTerreno(d, ...suelta(H.u1, 0)) + 0.06;
const pie = (d: Datos) => alturaTerreno(d, ...suelta(0.6, H.v1 + H.huella * (H.n - 1) + 0.2)) + FIRME;

/** Se puede subir por los peldaños y pisar el rellano. */
export function sueloSoledad(d: Datos) {
  const y = cota(d), t = (y - pie(d)) / H.n, e = [suelta(H.u0, H.v0), suelta(H.u1, H.v0), suelta(H.u0, 4), suelta(H.u1, 4)];
  registrarSuelo(d, { encima: true, x0: Math.min(...e.map((p) => p[0])), x1: Math.max(...e.map((p) => p[0])), z0: Math.min(...e.map((p) => p[1])), z1: Math.max(...e.map((p) => p[1])),
    dentro: (x, z) => { const [u, v] = local(x, z); return (u > H.u0 && u < H.u1 && v > H.v0 && v <= H.v1) || (u > H.e0 && u < H.e1 && v > H.v1 && v < H.v1 + H.huella * (H.n - 1)); },
    y: (x, z) => { const v = local(x, z)[1]; return Math.max(alturaTerreno(d, x, z), y - (v <= H.v1 ? 0 : Math.ceil((v - H.v1) / H.huella) * t)); } });
}

export function soledad(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  // ---------- bordillos: piezas de un metro que levantan 7,5 cm del hormigón y no cortan el paso ----------
  m.con(MAT.hormigon, () => { for (const [i, l] of (DATOS.bordillos as P2[][]).entries()) {
    const q: P2[] = []; l.forEach((a, k) => { const b = l[k + 1]; if (!b) { q.push(a); return; } const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let s = 0; s < n; s++) q.push([a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n]); });
    for (let v = 0; v < 2; v++) { const o = q.map((p) => [...p]); for (let k = 1; k + 1 < o.length; k++) q[k] = [(o[k - 1][0] + 2 * o[k][0] + o[k + 1][0]) / 4, (o[k - 1][1] + 2 * o[k][1] + o[k + 1][1]) / 4]; }
    const f = q.map((p, k) => { const a = q[Math.max(0, k - 1)], b = q[Math.min(q.length - 1, k + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P2 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], y = suelo(p[0], p[1]); return { p, n, en: (o: number, h: number): V3 => [p[0] + n[0] * o, y + h, p[1] + n[1] * o] }; }), G = 0.07, alto = FIRME + 0.075;
    for (let k = 0; k + 1 < f.length; k++) { const a = f[k], b = f[k + 1], c = matiz('#a1968a', azar(k * 3 + i * 17), 0.14); m.quad(a.en(-G, alto), b.en(-G, alto), b.en(G, alto), a.en(G, alto), c, ARRIBA); for (const g of [-1, 1]) m.quad(a.en(G * g, -0.2), b.en(G * g, -0.2), b.en(G * g, alto), a.en(G * g, alto), matiz('#8f8478', azar(k * 5 + i * 11), 0.12), [a.n[0] * g, 0, a.n[1] * g]); }
    for (const [a, b] of [[f[0], f[1]], [f[f.length - 1], f[f.length - 2]]]) m.quad(a.en(-G, -0.2), a.en(G, -0.2), a.en(G, alto), a.en(-G, alto), '#94897c', [a.p[0] - b.p[0], 0, a.p[1] - b.p[1]]);
  } });

  // ---------- humilladero ----------
  const Y = cota(d), t = (Y - pie(d)) / H.n, en = (u: number, v: number, y: number): V3 => { const [x, z] = suelta(u, v); return [x, y, z]; }, CLARO = '#b5aa9d';
  /** Caja en los ejes del humilladero, sin la cara de abajo. */
  const caja = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, c: string) => {
    m.quad(en(u0, v0, y1), en(u1, v0, y1), en(u1, v1, y1), en(u0, v1, y1), c, ARRIBA);
    for (const [a, b, q, r, n] of [[u0, v1, u1, v1, V], [u1, v0, u0, v0, [-V[0], -V[1]]], [u1, v1, u1, v0, U], [u0, v0, u0, v1, [-U[0], -U[1]]]] as [number, number, number, number, P2][]) m.quad(en(a, b, y0), en(q, r, y0), en(q, r, y1), en(a, b, y1), c, [n[0], 0, n[1]]);
  };
  m.con(MAT.hormigon, () => {
    caja(H.u0, H.u1, H.v0, H.v1, Y - 1.3, Y, CLARO);
    for (let k = 1; k < H.n; k++) caja(H.e0, H.e1, H.v1 + H.huella * (k - 1), H.v1 + H.huella * k, Y - t * k - 0.6, Y - t * k, matiz(CLARO, azar(k), 0.08).getStyle());
    // Lascas claras recibidas en el mortero.
    for (let k = 0; k < 70; k++) { const g = k < 46, u = g ? H.u0 + 0.2 + azar(k * 3 + 1) * (H.u1 - H.u0 - 0.4) : H.e0 + 0.15 + azar(k * 3 + 1) * (H.e1 - H.e0 - 0.3), p = 1 + (k % 3), v = g ? 0.5 + azar(k * 7 + 2) * (H.v1 - 0.65) : H.v1 + H.huella * (p - 1) + 0.1 + azar(k * 7 + 2) * 0.2, y = (g ? Y : Y - t * p) + 0.005, r = 0.05 + 0.06 * azar(k * 11), a = azar(k * 13) * 6.28, e = (w: number, s: number) => en(u + Math.cos(a + w) * r * s, v + Math.sin(a + w) * r * s, y); m.quad(e(0, 1), e(1.4, 0.7), e(3.1, 1), e(4.8, 0.6), matiz('#c9c1b6', azar(k * 5), 0.2), ARRIBA); }
  });
  // Piedras rodadas que rematan los costados de los peldaños y el canto del rellano.
  m.con(MAT.piedra, () => {
    const canto = (u: number, v: number, y: number, k: number) => { const r = 0.12 + 0.07 * azar(k * 3), h = 0.1 + 0.07 * azar(k * 5), c = ['#a8815f', '#96765a', '#b39272', '#8b7566'][k % 4], n = 6, e = (i: number, s: number, w: number) => { const a = ((i % n) / n) * Math.PI * 2 + azar(k); const q = r * s * (0.85 + 0.3 * azar(k * 7 + (i % n))); return en(u + Math.cos(a) * q, v + Math.sin(a) * q, y + w); };
      for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2 + azar(k), o: V3 = [U[0] * Math.cos(a) + V[0] * Math.sin(a), 0.3, U[1] * Math.cos(a) + V[1] * Math.sin(a)]; m.quad(e(i, 1, -0.06), e(i + 1, 1, -0.06), e(i + 1, 1, h * 0.45), e(i, 1, h * 0.45), matiz(c, azar(k + i), 0.1), o); m.quad(e(i, 1, h * 0.45), e(i + 1, 1, h * 0.45), e(i + 1, 0.5, h), e(i, 0.5, h), matiz(c, azar(k + i + 3), 0.1), [o[0], 1, o[2]]); m.tri(e(i, 0.5, h), e(i + 1, 0.5, h), en(u, v, y + h * 1.05), c, ARRIBA); } };
    let k = 0; for (let v = 0.5; v < H.v1; v += 0.27) canto(H.u1 - 0.14, v, Y - 0.02, k++);
    for (let u = H.e1 + 0.2; u < H.u1 - 0.2; u += 0.27) canto(u, H.v1 - 0.14, Y - 0.02, k++);
    for (let u = H.u0 + 0.15; u < H.e0 - 0.05; u += 0.27) canto(u, H.v1 - 0.14, Y - 0.02, k++);
    for (const u of [H.e0 + 0.13, H.e1 - 0.13]) for (let v = H.v1 + 0.14; v < H.v1 + H.huella * (H.n - 1); v += 0.26) canto(u, v, Y - t * Math.ceil((v - H.v1) / H.huella) - 0.02, k++);
    // Muro de mampostería y dado del centro, con la coronación más oscura.
    const muro = (u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) => { for (const [a, b, q, r, n] of [[u0, v1, u1, v1, V], [u1, v0, u0, v0, [-V[0], -V[1]]], [u1, v1, u1, v0, U], [u0, v0, u0, v1, [-U[0], -U[1]]]] as [number, number, number, number, P2][]) { const p = suelta(a, b), s = suelta(q, r), L = Math.hypot(s[0] - p[0], s[1] - p[1]); m.marco = { ox: p[0], oz: p[1], ux: (s[0] - p[0]) / L, uz: (s[1] - p[1]) / L, tipo: 2, L }; m.quad(en(a, b, y0), en(q, r, y0), en(q, r, y1), en(a, b, y1), '#a99880', [n[0], 0, n[1]]); m.marco = null; } m.quad(en(u0, v0, y1), en(u1, v0, y1), en(u1, v1, y1), en(u0, v1, y1), '#8c8070', ARRIBA); };
    muro(-1.65, 1.65, -0.35, 0.35, Y - 1.3, Y + 1.5); muro(-0.36, 0.36, -0.3, 0.3, Y + 1.4, Y + 1.98);
  });
  // Tres cruces de hierro con las puntas rematadas; la del medio, sobre el dado.
  m.con(MAT.metal, () => { for (const [u, y, h, b] of [[-1.3, Y + 1.5, 1, 0.48], [0, Y + 1.98, 1, 0.42], [1.3, Y + 1.5, 0.95, 0.4]]) { const c = '#242325', g = 0.022, w = y + h * 0.68;
    caja(u - g, u + g, -g, g, y - 0.1, y + h, c); caja(u - b, u + b, -g, g, w, w + g * 2, c); m.quad(en(u - b, -g, w), en(u + b, -g, w), en(u + b, g, w), en(u - b, g, w), c, [0, -1, 0]);
    caja(u - 0.04, u + 0.04, -0.03, 0.03, y + h - 0.07, y + h - 0.02, c); for (const s of [-1, 1]) caja(u + s * (b - 0.05) - 0.025, u + s * (b - 0.05) + 0.025, -0.03, 0.03, w - 0.02, w + 0.065, c); } });
  { const q = [suelta(-1.65, -0.35), suelta(1.65, -0.35), suelta(1.65, 0.35), suelta(-1.65, 0.35)]; q.forEach((p, k) => segs.push([...p, ...q[(k + 1) % 4]] as Segmento)); }
  // Los costados del rellano que quedan en alto no se cruzan: se sube por los peldaños o desde la ladera.
  segs.push([...suelta(H.u0, H.v1), ...suelta(H.e0, H.v1)] as Segmento, [...suelta(H.e1, H.v1), ...suelta(H.u1, H.v1)] as Segmento);
}
