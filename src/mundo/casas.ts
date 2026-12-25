/** Piezas propias de algunas casas: porches, terrazas, escaleras, molduras, canalones y bajantes que la ficha no recoge.
 *  Leídas en la foto de fachada del Catastro y en Street View. En todas, u es la distancia a la esquina izquierda vista desde la calle.
 *  Medidas: ancho del Catastro repartido según la foto; alturas a escala con el alero medido por láser. Son estimadas. */
import { azar } from '../datos';
import { bajante, portonR, puertaR, recercado, ventanaR, type Hueco } from './carpinteria';
import { Malla, MAT, matiz, type V3 } from './malla';
import type { Pared } from './pared';
import { hojas } from './piezas';
import type { Segmento } from './edificios';
import { OBRAS2 } from './casas2';

export type Obra = { g: (s: number) => number; ale: number; vuelo: number; segs: Segmento[] };
type P2 = [number, number];
type Q3 = [number, number, number];
const NEGRO = '#1f1d1c', BLANCO = '#e8e6df';

/** Barra recta entre dos puntos dados como [u, distancia a la pared, altura]. */
export function barra(m: Malla, P: Pared, a: Q3, b: Q3, r: number, c: string) {
  const L = P.L, A = P.en(L - a[0], a[2], a[1]), B = P.en(L - b[0], b[2], b[1]), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, t = d.map((v) => v / l);
  const h = Math.hypot(t[0], t[2]), u: V3 = h < 0.3 ? [P.ux, 0, P.uz] : [-t[2] / h, 0, t[0] / h];
  const w: V3 = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
  const e = (q: V3, i: number, j: number): V3 => [q[0] + (u[0] * i + w[0] * j) * r, q[1] + (u[1] * i + w[1] * j) * r, q[2] + (u[2] * i + w[2] * j) * r];
  for (const [i0, j0, i1, j1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) m.quad(e(A, i0, j0), e(A, i1, j1), e(B, i1, j1), e(B, i0, j0), c, [u[0] * (i0 + i1) + w[0] * (j0 + j1), u[1] * (i0 + i1) + w[1] * (j0 + j1), u[2] * (i0 + i1) + w[2] * (j0 + j1)]);
}

/** Paño de muro con su aparejo entre dos puntos [u, distancia a la pared]; `hacia` dice a qué lado mira. */
export function pano(m: Malla, P: Pared, a: P2, b: P2, y0: number, y1: number, tipo: number, c: string, hacia: P2) {
  const A = P.en(P.L - a[0], 0, a[1]), B = P.en(P.L - b[0], 0, b[1]), l = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1;
  const n: V3 = [-P.ux * hacia[0] + P.nx * hacia[1], 0, -P.uz * hacia[0] + P.nz * hacia[1]], antes = m.marco;
  m.marco = { ox: A[0], oz: A[2], ux: (B[0] - A[0]) / l, uz: (B[2] - A[2]) / l, tipo, L: l };
  m.quad([A[0], y0, A[2]], [B[0], y0, B[2]], [B[0], y1, B[2]], [A[0], y1, A[2]], c, n);
  m.marco = antes;
}

/** Losa con el contorno dado en [u, distancia a la pared], de y0 a y1, con canto, cara de arriba y bajo. */
export function losa(m: Malla, P: Pared, r: P2[], y0: number, y1: number, canto: string, arriba: string, bajo = canto) {
  const e = ([u, d]: P2, y: number) => P.en(P.L - u, y, d), cu = r.reduce((t, q) => t + q[0] / r.length, 0), cd = r.reduce((t, q) => t + q[1] / r.length, 0), C: P2 = [cu, cd];
  r.forEach((p, k) => {
    const q = r[(k + 1) % r.length], mu = (p[0] + q[0]) / 2 - cu, md = (p[1] + q[1]) / 2 - cd;
    m.quad(e(p, y0), e(q, y0), e(q, y1), e(p, y1), canto, [-P.ux * mu + P.nx * md, 0, -P.uz * mu + P.nz * md]);
    m.tri(e(C, y1), e(p, y1), e(q, y1), arriba, [0, 1, 0]); m.tri(e(C, y0), e(p, y0), e(q, y0), bajo, [0, -1, 0]);
  });
}

/** Barandilla de barrotes sobre una línea [u, distancia a la pared, cota del suelo]. */
export function baranda(m: Malla, P: Pared, r: Q3[], alto: number, c = NEGRO, paso = 0.12) {
  m.con(MAT.metal, () => r.slice(1).forEach((q, k) => {
    const p = r[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / paso)), en = (t: number, y: number): Q3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + y];
    barra(m, P, en(0, alto), en(1, alto), 0.02, c); barra(m, P, en(0, 0.09), en(1, 0.09), 0.011, c);
    for (let i = k ? 1 : 0; i <= n; i++) barra(m, P, en(i / n, 0), en(i / n, alto), i === 0 || i === n ? 0.011 : 0.0075, c);
  }));
}

/** Suelo, costados y techo de un entrante abierto en la fachada, sin la pared del fondo. */
export function entrante(m: Malla, P: Pared, u0: number, u1: number, y0: number, y1: number, f: number, tipo: number, c: string, techo: string, suelo: string) {
  pano(m, P, [u0, 0], [u0, -f], y0, y1, tipo, c, [1, 0]); pano(m, P, [u1, 0], [u1, -f], y0, y1, tipo, c, [-1, 0]);
  const e = (u: number, y: number, d: number) => P.en(P.L - u, y, d);
  m.con(MAT.enfoscado, () => m.quad(e(u0, y1, 0), e(u1, y1, 0), e(u1, y1, -f), e(u0, y1, -f), techo, [0, -1, 0]));
  m.con(MAT.hormigon, () => m.quad(e(u0, y0, 0), e(u1, y0, 0), e(u1, y0, -f), e(u0, y0, -f), suelo, [0, 1, 0]));
}

/** Pared del fondo con huecos: se parte en franjas alrededor de cada uno. */
export function fondo(m: Malla, P: Pared, u0: number, u1: number, y0: number, y1: number, d: number, hs: [number, number, number, number][], tipo: number, c: string) {
  const us = [u0, ...hs.flatMap(([a, b]) => [a, b]), u1].sort((a, b) => a - b);
  for (let k = 0; k + 1 < us.length; k++) {
    const a = us[k], b = us[k + 1], h = hs.find((q) => (a + b) / 2 > q[0] && (a + b) / 2 < q[1]); if (b - a < 0.01) continue;
    if (!h) pano(m, P, [a, d], [b, d], y0, y1, tipo, c, [0, 1]);
    else { if (h[2] > y0 + 0.01) pano(m, P, [a, d], [b, d], y0, h[2], tipo, c, [0, 1]); if (h[3] < y1 - 0.01) pano(m, P, [a, d], [b, d], h[3], y1, tipo, c, [0, 1]); }
  }
}

/** La misma pared, movida hacia dentro: sirve para poner ventanas y puertas en el fondo de un entrante. */
export const metida = (P: Pared, d: number): Pared => Object.assign(Object.create(Object.getPrototypeOf(P)) as Pared, P, { x: P.x + P.nx * d, z: P.z + P.nz * d });

/** Real 19: ladrillo claro, entrada retranqueada con tres escalones, balcón curvo a todo lo ancho, columna y vuelo blanco (Catastro). */
export function real19(m: Malla, d: Malla, P: Pared, _g: number, ale: number, cortes: Hueco[], c: string, gs: (s: number) => number) {
  const L = P.L, S = (u: number) => L - u, U0 = 0.75, U1 = 4.6, U2 = 7.2, F = 1.05, LAJA = '#a99a86';
  const yp = Math.max(gs(S(U1)) + 0.12, gs(S(U0)) + 0.42), yb = Math.max(ale - 2.85, yp + 2.45), yt = ale - 0.16;
  const H = (u0: number, u1: number, y0: number, y1: number): Hueco => ({ a: S(u1), b: S(u0), y0, y1 }), Q = metida(P, -F);
  cortes.push(H(U0, U1, yp, yb - 0.2), H(U0, U2, yb, yt));
  // Entrada: puerta de cuarterones entre dos ventanas estrechas con reja, zócalo de laja y suelo de terrazo.
  entrante(m, P, U0, U1, yp, yb - 0.2, F, 8, c, BLANCO, '#8d8377');
  const pu: [number, number, number, number] = [1.87, 2.77, yp, yp + 2.1], v0: typeof pu = [1.14, 1.6, yp + 0.75, yp + 2.1], v1: typeof pu = [3.0, 3.55, yp + 0.75, yp + 2.1];
  fondo(m, P, U0, U1, yp, yb - 0.2, -F, [v0, pu, v1], 8, c);
  for (const v of [v0, v1]) ventanaR(m, d, Q, H(...v), { reja: true, carp: '#5b3524', pared: '#6b432f', prof: 0.12, sem: 3 + v[0] });
  puertaR(m, d, Q, H(...pu), 0, '#a8732c' as never, c as never, 5);
  m.con(MAT.piedra, () => { for (const [a, b] of [[U0, 1.82], [2.82, U1]]) P.caja(m, S(b), S(a), yp, yp + 0.5, -F, -F + 0.04, LAJA); });
  // Escalones: del rellano hacia la calle, apoyados en el terreno.
  m.con(MAT.hormigon, () => { for (let k = 1; k <= 3; k++) { const y = yp - 0.15 * k, bajo = Math.min(gs(S(U0)), gs(S(U1))) - 0.3; if (y > bajo + 0.1) P.caja(m, S(U1 + 0.05), S(U0 - 0.05), bajo, y, 0, 0.3 * k, k % 2 ? '#8b7f74' : '#93877b', false); } P.caja(m, S(U1), S(U0), yp - 0.6, yp + 0.002, -F, 0.02, '#8d8377', false); });
  // Balcón: losa blanca de extremos redondeados.
  const V = 0.95, R = 0.8, borde: P2[] = [[U0 - 0.02, 0]], curva: P2[] = [];
  for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI / 2; curva.push([U0 + R - Math.cos(a) * R, V - R + Math.sin(a) * R]); }
  for (let k = 8; k >= 0; k--) { const a = (k / 8) * Math.PI / 2; curva.push([U2 - R + Math.cos(a) * R, V - R + Math.sin(a) * R]); }
  borde.push(...curva, [U2 + 0.02, 0]);
  m.con(MAT.enfoscado, () => { losa(m, P, borde, yb - 0.2, yb, BLANCO, '#a8968a', BLANCO); losa(m, P, borde.map(([u, q]): P2 => [U0 + 0.12 + (u - U0) * (1 - 0.24 / (U2 - U0)), Math.max(0, q - 0.12)]), yb - 0.3, yb - 0.2, BLANCO, BLANCO, BLANCO); });
  const dentro = curva.map(([u, q]): Q3 => [u + (u < U0 + R ? 0.05 : u > U2 - R ? -0.05 : 0), Math.max(0.03, q - 0.05), yb]);
  baranda(d, P, [[U0 + 0.05, 0.02, yb], ...dentro, [U2 - 0.05, 0.02, yb]], 0.95);
  // Planta alta: ventanal, dos balconeras y pared de ladrillo al fondo.
  entrante(m, P, U0, U2, yb, yt, F, 8, c, BLANCO, '#a8968a');
  const g0: typeof pu = [1.18, 3.4, yb + 0.75, yb + 2.1], b0: typeof pu = [4.58, 5.42, yb + 0.02, yb + 2.1], b1: typeof pu = [5.9, 6.77, yb + 0.02, yb + 2.1];
  fondo(m, P, U0, U2, yb, yt, -F, [g0, b0, b1], 8, c);
  for (const [v, p] of [[g0, 0.96], [b0, 0.97], [b1, 0.97]] as [typeof pu, number][]) ventanaR(m, d, Q, H(...v), { persiana: p, colorPersiana: '#e2ddd0', carp: '#8a6a30', pared: c, prof: 0.14, sem: 9 + v[0], alfeizar: v === g0 ? '#b98a5c' : undefined });
  // Columna redonda blanca, del balcón al vuelo.
  m.con(MAT.enfoscado, () => { const n = 14, r = 0.17, w = -0.05; for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832, b = ((k + 1) / n) * 6.2832, e = (t: number, y: number) => P.en(S(4.0) + Math.cos(t) * r, y, w + Math.sin(t) * r), q = (a + b) / 2; m.quad(e(a, yb), e(b, yb), e(b, yt), e(a, yt), '#efede7', [P.ux * Math.cos(q) + P.nx * Math.sin(q), 0, P.uz * Math.cos(q) + P.nz * Math.sin(q)]); } });
  // Tramo derecho liso: dos ventanas, una encima de otra.
  for (const y of [yp + 0.75, yb + 0.8]) { const h = H(y < yb ? 7.78 : 7.42, y < yb ? 9.0 : 8.66, y, y + 1.3); cortes.push(h); ventanaR(m, d, P, h, { persiana: 0.94, colorPersiana: '#e2ddd0', carp: '#8a6a30', pared: c, prof: 0.18, sem: 21 + y, alfeizar: '#a5613c' }); }
  d.con(MAT.metal, () => { barra(d, P, [0.98, -F + 0.1, yb + 1.75], [0.98, -F + 0.1, yb + 2.0], 0.05, NEGRO); });
}

/** Hueco de arco de medio punto: corte recto y enjutas de sillar por delante. */
function arco(m: Malla, P: Pared, uc: number, w: number, y0: number, y1: number, tipo: number, c: string, cortes: Hueco[]) {
  const L = P.L, r = w / 2, yr = y1 - r, n = 14; cortes.push({ a: L - uc - r, b: L - uc + r, y0, y1 });
  const antes = m.marco; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L };
  const p = (t: number, d = 0) => P.en(L - uc + Math.cos(t) * r, yr + Math.sin(t) * r, d);
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI, x = (t: number) => P.en(L - uc + Math.cos(t) * r, y1, 0); m.quad(p(a), p(b), x(b), x(a), c, [P.nx, 0, P.nz]); }
  m.marco = antes;
  // Intradós.
  m.con(MAT.piedra, () => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI, q = (a + b) / 2; m.quad(p(a), p(b), p(b, -0.3), p(a, -0.3), c, [-P.ux * Math.cos(q), -Math.sin(q), -P.uz * Math.cos(q)]); } });
}

/** Real 30: tres plantas de sillar, porche de dos arcos, cochera negra con montante de barrotes y terraza cubierta con macetas (Catastro). */
export function real30(m: Malla, d: Malla, P: Pared, _g: number, ale: number, cortes: Hueco[], c: string, gs: (s: number) => number) {
  const L = P.L, S = (u: number) => L - u, H = (u0: number, u1: number, y0: number, y1: number): Hueco => ({ a: S(u1), b: S(u0), y0, y1 }), k = (ale - gs(S(5))) / 10.4, g = gs(S(5));
  const Y = (y: number) => g + y * k, F = 1.7, PER = '#c9a48c', yp = Math.max(gs(S(0.3)), gs(S(4))) + 0.3;
  // Porche con dos arcos, escalones de barro y la puerta con cristales al fondo.
  const a0 = Y(3.45); arco(m, P, 1.4, 1.35, yp, a0, 1, c, cortes); arco(m, P, 3.37, 1.67, yp, a0 + 0.08, 1, c, cortes);
  entrante(m, P, 0.5, 4.5, yp, a0 + 0.15, F, 1, c, '#d8cbb0', '#9a5a42');
  const pu: [number, number, number, number] = [3.2, 4.1, yp, yp + 2.1], ve: typeof pu = [0.95, 1.85, yp + 0.9, yp + 2.1], Q = metida(P, -F);
  fondo(m, P, 0.5, 4.5, yp, a0 + 0.15, -F, [ve, pu], 1, c);
  puertaR(m, d, Q, H(...pu), 2, '#5a3322' as never, c as never, 8); ventanaR(m, d, Q, H(...ve), { carp: '#6a4028', pared: c, prof: 0.14, sem: 4, persiana: 0.5, colorPersiana: PER });
  m.con(MAT.baldosa, () => { const b = Math.min(gs(S(0.2)), gs(S(4.4))) - 0.3; for (const [j, q] of [[1, 0.3], [2, 0.6]]) if (yp - 0.15 * j > b + 0.1) P.caja(m, S(4.4), S(0.2), b, yp - 0.15 * j, 0, q, '#a3614a', false); });
  // Pilar entre los arcos y parte trasera de la fachada, para que se vea el grueso del muro.
  m.con(MAT.piedra, () => { P.caja(m, S(2.52), S(2.09), yp, a0 - 0.6, -0.3, -0.01, c); });
  // Cochera: chapa negra en cuadros y montante de barrotes verticales.
  const co = H(5.52, 9.44, gs(S(7.5)) + 0.08, Y(4.0)); cortes.push(co);
  portonR(m, d, P, co, '#2b2d2f' as never, true, c as never, 2);
  d.con(MAT.metal, () => {
    const w = co.b - co.a, yb = co.y1 - (co.y1 - co.y0) * 0.3;
    P.plano(d, co.a, co.b, yb, co.y1, -0.13, '#8b9293'); for (let i = 0; i <= 28; i++) P.caja(d, co.a + (w * i) / 28 - 0.012, co.a + (w * i) / 28 + 0.012, yb, co.y1, -0.13, -0.1, '#26282a');
    P.caja(d, co.a, co.b, yb - 0.08, yb, -0.15, -0.09, '#26282a');
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { const a = co.a + (w * i) / 12, y = co.y0 + ((yb - 0.08 - co.y0) * j) / 7; P.caja(d, a + 0.04, a + w / 12 - 0.04, y + 0.05, y + (yb - 0.08 - co.y0) / 7 - 0.05, -0.15, -0.115, '#303335'); }
  });
  // Terraza sobre la cochera: antepecho de piedra, barandilla, dos postes y tejadillo con vigas de madera.
  const yt = Y(4.75), V = 1.25, T0 = 4.35, T1 = L - 0.05;
  m.con(MAT.piedra, () => { P.caja(m, S(T1), S(T0), yt - 0.35, yt, 0, V, '#cdb98c'); P.caja(m, S(T1), S(T0), yt, yt + 0.38, V - 0.16, V, '#d3c096'); for (const u of [T0, T1 - 0.16]) P.caja(m, S(u + 0.16), S(u), yt, yt + 0.38, 0, V - 0.16, '#d3c096'); P.caja(m, S(T1) - 0.03, S(T0) + 0.03, yt + 0.38, yt + 0.43, V - 0.2, V + 0.04, '#b99a72'); });
  baranda(d, P, [[T0 + 0.08, 0.02, yt + 0.43], [T0 + 0.08, V - 0.08, yt + 0.43], [T1 - 0.08, V - 0.08, yt + 0.43], [T1 - 0.08, 0.02, yt + 0.43]], 0.62);
  const ya = Y(7.75), yv = ya - 0.4;
  d.con(MAT.metal, () => { for (const u of [T0 + 0.12, (T0 + T1) / 2, T1 - 0.12]) barra(d, P, [u, V - 0.08, yt + 0.4], [u, V - 0.08, yv], 0.03, NEGRO); });
  d.con(MAT.madera, () => { P.caja(d, S(T1), S(T0), yv - 0.14, yv, V - 0.15, V - 0.02, '#5a3322'); for (let u = T0 + 0.1; u < T1; u += 0.52) barra(d, P, [u, 0, ya - 0.1], [u, V + 0.25, yv + 0.02], 0.045, '#5a3322'); });
  const e = (u: number, q: number, y: number) => P.en(S(u), y, q), D: [number, number] = [0, V + 0.32], yq = (q: number) => ya - (0.42 * q) / (V + 0.32);
  m.con(MAT.madera, () => m.quad(e(T0 - 0.15, 0, yq(0) - 0.03), e(T1, 0, yq(0) - 0.03), e(T1, D[1], yq(D[1]) - 0.03), e(T0 - 0.15, D[1], yq(D[1]) - 0.03), '#6a4028', [0, -1, 0]));
  m.con(MAT.teja, () => m.quad(e(T0 - 0.15, 0, yq(0) + 0.05), e(T1, 0, yq(0) + 0.05), e(T1, D[1], yq(D[1]) + 0.05), e(T0 - 0.15, D[1], yq(D[1]) + 0.05), '#a8674c', [P.nx * 0.3, 1, P.nz * 0.3]));
  m.con(MAT.barro, () => P.caja(m, S(T1), S(T0 - 0.15), yq(D[1]) - 0.03, yq(D[1]) + 0.07, D[1] - 0.02, D[1], '#8f4f3a'));
  // Ventanas con persiana y recercado de sillar claro.
  const fila = (y0: number, y1: number, us: P2[]) => { for (const [a, b] of us) { const h = H(a, b, Y(y0), Y(y1)); cortes.push(h); recercado(d, P, h, 0.13, '#dcc9a0', false, 0.02, MAT.piedra); ventanaR(m, d, P, h, { persiana: y0 > 8 ? 0.95 : 0.6, colorPersiana: PER, carp: '#6a4028', pared: c, prof: 0.2, sem: a * 3 + y0, alfeizar: '#d8c69e' }); } };
  fila(5.55, 6.85, [[0.87, 2.15], [2.64, 4.08], [5.75, 6.95], [7.75, 9.0]]); fila(8.55, 9.75, [[1.12, 2.32], [2.81, 4.07], [5.9, 7.1], [7.51, 8.71]]);
  // Macetas de la terraza y del pie, y petunias bajo las ventanas de la izquierda, tal como salen en la foto.
  const verdes = ['#3f5a2c', '#54723a', '#6b8748'], rojas = ['#b8322c', '#cf4a3a', '#54723a'], lilas = ['#b0398f', '#c958aa', '#8f2f78', '#54723a'];
  const maceta = (u: number, q: number, y: number, r: number, t: string[]) => { const [x, , z] = P.en(S(u), y, q); d.con(MAT.barro, () => P.caja(d, S(u) - r, S(u) + r, y, y + r * 1.6, q - r, q + r, '#a5583f')); d.con(MAT.hoja, () => hojas(d, 26, u * 17 + q, 0.13, t, (a, b) => { const w = a * 6.283, s = b * 1.5 - 0.4, h = Math.sqrt(Math.max(0, 1 - s * s)); return { p: [x + Math.cos(w) * h * r * 1.6, y + r * 2.6 + s * r * 1.6, z + Math.sin(w) * h * r * 1.6], n: [Math.cos(w) * h, s, Math.sin(w) * h] }; })); };
  for (let i = 0; i < 13; i++) maceta(T0 + 0.35 + i * 0.41, V - 0.3, yt + 0.3, 0.1, azar(i * 3.1) < 0.6 ? rojas : verdes);
  for (const [a, b] of [[0.8, 2.2], [2.6, 4.1]]) d.con(MAT.hoja, () => hojas(d, 150, a * 31, 0.12, lilas, (i, j) => ({ p: P.en(S(a + (b - a) * i), Y(5.5) - 0.1 + j * 0.4 - 0.25, 0.1 + 0.14 * Math.sin(i * 9 + j * 5)), n: [P.nx, 0.4, P.nz] })));
  for (const [u, q] of [[0.35, 0.75], [2.1, 0.75], [4.2, 0.75]]) maceta(u, q, gs(S(u)) + 0.02, 0.16, verdes);
}

/** Abanico en relieve: medio círculo con gajos alternos. */
function abanico(m: Malla, P: Pared, u: number, y: number, r: number, c: string) {
  const n = 9, e = (t: number, q: number) => P.en(P.L - u + Math.cos(t) * q, y + Math.sin(t) * q * 1.15, 0.022);
  m.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI + 0.03, b = ((k + 1) / n) * Math.PI - 0.03, t = matiz(c, azar(k + u), 0.05).getStyle(); m.quad(e(a, r * 0.2), e(b, r * 0.2), e(b, r), e(a, r), t, [P.nx, 0, P.nz]); } });
}

/** Molduras de Real 22 (naranjas) y Real 20 (crema): friso, abanicos, líneas y placas de las esquinas. */
function molduras22(m: Malla, d: Malla, P: Pared, o: Obra) {
  const largo = Math.abs(P.L - 4.69) < 0.1 && P.nz < -0.8, corto = Math.abs(P.L - 3.0) < 0.1 && P.nz < -0.7; if (!largo && !corto) return;
  void m; const g = o.g(P.L / 2), k = (o.ale - g) / 6.9, C = '#b5714c', L = P.L, faja = (a: number, b: number, y: number, h: number, s = 0.025) => P.caja(d, L - b, L - a, g + y * k, g + (y + h) * k, 0, s, C);
  d.con(MAT.enfoscado, () => {
    faja(0, L, 5.28, 0.15, 0.04);
    // Líneas del almohadillado: solo entre huecos.
    const tr: P2[] = largo ? [[0.62, 1.7], [2.95, L]] : [[1.12, 1.78]];
    for (const y of [1.0, 1.45, 1.9, 2.35]) for (const [a, b] of tr) faja(a, b, y, 0.04, 0.012);
    if (largo) { faja(0, 0.45, 0, 2.35, 0.018); for (const [a, y] of [[0.45, 4.95], [0.3, 4.65], [0.15, 4.35]]) faja(0, a, y, 0.33, 0.03); faja(1.7, 2.93, 4.72, 0.14, 0.05); }
    else { for (const [a, y] of [[0.45, 4.95], [0.3, 4.65], [0.15, 4.35]]) faja(L - a, L, y, 0.33, 0.03); faja(0.03, 1.1, 4.72, 0.14, 0.05); }
  });
  for (const u of largo ? [1.35, 3.33] : [1.3]) abanico(d, P, u, g + 5.46 * k, 0.4, C);
  if (largo) abanico(d, P, 4.2, g + 5.46 * k, 0.33, C);
}
function molduras20(m: Malla, d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 6.09) > 0.1 || P.nz > -0.6) return;
  void m; const g = o.g(P.L / 2), k = (o.ale - g) / 6.9, C = '#cdbf9a', L = P.L, faja = (a: number, b: number, y: number, h: number, s = 0.025) => P.caja(d, L - b, L - a, g + y * k, g + (y + h) * k, 0, s, C);
  d.con(MAT.enfoscado, () => { faja(0.15, L, 5.28, 0.1, 0.03); for (const a of [0.24, 3.55]) faja(a, a + 1.0, 4.75, 0.09, 0.05); for (const y of [2.1, 1.65]) for (const [a, b] of [[1.32, 1.8], [3.0, 3.5], [4.62, L]]) faja(a, b, y, 0.03, 0.012); });
  for (const u of [1.85, 2.95, 5.15]) abanico(d, P, u, g + 5.42 * k, 0.38, C);
}

/** Canalón bajo el alero y bajantes, donde la foto los enseña: [largo del lado, color, posiciones]. */
const AGUA: Record<string, [number, string, number[]][]> = {
  '1230608WM7013S_part1': [[12.27, '#2f3b38', [3.1, 8.5]]],
  '1230612WM7013S_part1': [[11.74, '#7d5a3e', [0.12, 11.5]]],
  '1230613WM7013S_part1': [[7.69, '#2c2a29', [0.12]]],
  '1330101WM7013S_part1': [[7.51, '#2c2a29', [5.2]]],
  '1330105WM7013S_part1': [[4.69, '#2f2a27', [0.55]]],
  '1330104WM7013S_part2': [[6.09, '#a8a08c', [0.1]]],
  '1330122WM7013S_part2': [[9.04, '#ddd8cd', [3.1, 5.95]]],
  '1330408WM7013S_part1': [[10.96, '#d5d3cb', [0.12, 10.8]]],
  '1330407WM7013S_part1': [[10.12, '#e2e2dd', [0.14]]],
  '1329404WM7012N_part4': [[10.29, '#e0dfd9', [0.35, 10.1]]],
  '1330701WM7013S_part2': [[12.88, '#3a2f2c', [0.12, 9.1]]],
  '1330507WM7013S_part1': [[7.39, '#b9bab6', [0.12]]],
  '1331103WM7013S_part2': [[8.3, '#3a2f2c', []]],
  '1331102WM7013S_part1': [[5.1, '#3a2f2c', []]],
  '1330519WM7013S_part1': [[9.97, '#dcd8cc', [0.12]]],
};
function canalon(d: Malla, P: Pared, o: Obra, c: string, us: number[]) {
  const ye = o.ale - 0.32 * o.vuelo - 0.16, v = o.vuelo;
  d.con(MAT.metal, () => { P.caja(d, 0.03, P.L - 0.03, ye, ye + 0.11, v + 0.01, v + 0.12, c); });
  for (const u of us) { const s = P.L - u; bajante(d, P, s, o.g(s) + 0.06, ye - 0.3, c); d.con(MAT.plastico, () => barra(d, P, [u, 0.065, ye - 0.33], [u, v + 0.06, ye + 0.03], 0.042, c)); }
}

/** Carralgarbe 4: a la izquierda falta el revoco y asoma el adobe, con el borde roto (foto del Catastro; tamaño estimado). */
function desconchon4(_m: Malla, d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 11.28) > 0.12) return;
  const g = o.g(P.L - 1.5), n = 48, y0 = g + 1.35, y1 = Math.min(g + 4.45, o.ale - 0.05), C = '#b8764f', antes = d.marco, A = P.en(P.L, 0, 0);
  const u = (i: number) => { const t = i / n; return Math.max(0.3, 3.3 - 0.9 * t * t + 0.15 * Math.sin(t * 8) + 0.07 * Math.sin(t * 21 + 1) + 0.05 * (azar(i * 7 + 3) - 0.5) - 1.1 * Math.max(0, 1 - t * 9) ** 2); }, y = (i: number) => y0 + ((y1 - y0) * i) / n;
  d.marco = { ox: A[0], oz: A[2], ux: -P.ux, uz: -P.uz, tipo: 47, L: P.L };
  for (let i = 0; i < n; i++) d.quad(P.en(P.L - 0.02, y(i), 0.008), P.en(P.L - u(i), y(i), 0.008), P.en(P.L - u(i + 1), y(i + 1), 0.008), P.en(P.L - 0.02, y(i + 1), 0.008), C, [P.nx, 0, P.nz]);
  d.marco = antes;
  pano(d, P, [P.L - 0.72, 0.008], [P.L - 0.03, 0.008], g - 0.1, g + 2.35, 47, C, [0, 1]);
}

const OBRAS: Record<string, ((m: Malla, d: Malla, P: Pared, o: Obra) => void) | undefined> = { '1330105WM7013S_part1': molduras22, '1330104WM7013S_part2': molduras20, '1229403WM7012N_part2': desconchon4 };
export function piezas(id: string, m: Malla, d: Malla, P: Pared, o: Obra) {
  (OBRAS[id] ?? OBRAS2[id])?.(m, d, P, o);
  for (const [l, c, us] of AGUA[id] ?? []) if (Math.abs(P.L - l) < 0.12) canalon(d, P, o, c, us);
}
/** Vuelo del alero de las casas en las que la foto enseña uno mucho mayor que el corriente. */
export const VUELOS: Record<string, number> = { '1330407WM7013S_part1': 1.15, '1330519WM7013S_part1': 0.7, '1231726WM7013S_part1': 0.6 };
/** Casas cuyo balcón lo construye su pieza propia: el del motor no se dibuja. */
export const SIN_BALCON = new Set(['1328202WM7012N_part1', '1328901WM7012N_part1']);
