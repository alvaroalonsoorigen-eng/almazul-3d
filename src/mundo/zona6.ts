/** Piezas de la manzana 13305 (calles Real y San Pedro) leídas en Street View (abril de 2024) y en las fotos del Catastro.
 *  u es la distancia a la esquina izquierda vista desde la calle. Anchos repartidos sobre la planta del Catastro; alturas a escala con el alero: son estimadas. */
import { bajante, puertaR, recercado, ventanaR, type Hueco } from './carpinteria';
import { baranda, barra, entrante, fondo, metida, pano, type Obra } from './casas';
import { type Malla, MAT } from './malla';
import { hojas } from './piezas';
import { muretePiedra, porcheReal30 } from './macetas';
import { Pared } from './pared';

type P2 = [number, number];
type Alt = [number, number, number, number];
const NEGRO = '#1f1d1c';

/** Hueco de arco de medio punto: corte recto, enjutas de sillar por delante e intradós. */
function arco(m: Malla, P: Pared, uc: number, w: number, y0: number, y1: number, c: string, cortes: Hueco[]) {
  const L = P.L, r = w / 2, yr = y1 - r, n = 14; cortes.push({ a: L - uc - r, b: L - uc + r, y0, y1 });
  const antes = m.marco; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 1, L };
  const p = (t: number, d = 0) => P.en(L - uc + Math.cos(t) * r, yr + Math.sin(t) * r, d);
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI, x = (t: number) => P.en(L - uc + Math.cos(t) * r, y1, 0); m.quad(p(a), p(b), x(b), x(a), c, [P.nx, 0, P.nz]); }
  m.marco = antes;
  m.con(MAT.piedra, () => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI, q = (a + b) / 2; m.quad(p(a), p(b), p(b, -0.3), p(a, -0.3), c, [-P.ux * Math.cos(q), -Math.sin(q), -P.uz * Math.cos(q)]); } });
}

/** Real 30, fachada a la calle Real: porche de dos arcos, ventana con persiana marrón, terraza cubierta y dos filas de ventanas. Sin macetas: en 2024 ya no están. */
export function real30(m: Malla, d: Malla, P: Pared, _g: number, ale: number, cortes: Hueco[], c: string, gs: (s: number) => number) {
  const L = P.L, S = (u: number) => L - u, H = (u0: number, u1: number, y0: number, y1: number): Hueco => ({ a: S(u1), b: S(u0), y0, y1 }), g = gs(S(5)), k = (ale - g) / 10.4;
  const Y = (y: number) => g + y * k, F = 1.7, PER = '#8a5a34', yp = Math.max(gs(S(0.2)), gs(S(3.5))) + 0.3;
  const a0 = Y(3.4), A: P2[] = [[0.9, 1.2], [2.72, 1.36]], U0 = 0.2, U1 = 3.6;
  arco(m, P, A[0][0], A[0][1], yp, a0, c, cortes); arco(m, P, A[1][0], A[1][1], yp, a0 + 0.08, c, cortes);
  entrante(m, P, U0, U1, yp, a0 + 0.15, F, 1, c, '#d8cbb0', '#9a5a42');
  const pu: Alt = [2.55, 3.4, yp, yp + 2.1], ve: Alt = [0.6, 1.45, yp + 0.9, yp + 2.1], Q = metida(P, -F);
  fondo(m, P, U0, U1, yp, a0 + 0.15, -F, [ve, pu], 1, c);
  puertaR(m, d, Q, H(...pu), 2, '#5a3322' as never, c as never, 8); ventanaR(m, d, Q, H(...ve), { carp: '#6a4028', pared: c, prof: 0.14, sem: 4, persiana: 0.5, colorPersiana: PER });
  m.con(MAT.baldosa, () => { const b = Math.min(gs(S(0.2)), gs(S(3.5))) - 0.3; for (const [j, q] of [[1, 0.3], [2, 0.6]]) if (yp - 0.15 * j > b + 0.1) P.caja(m, S(3.5), S(0.2), b, yp - 0.15 * j, 0, q, '#a3614a', false); });
  const w0 = A[0][0] + A[0][1] / 2, w1 = A[1][0] - A[1][1] / 2; m.con(MAT.piedra, () => P.caja(m, S(w1) + 0.01, S(w0) - 0.01, yp, a0 - 0.6, -0.3, -0.01, c));
  // Ventana ancha bajo la terraza, donde la foto antigua del Catastro enseñaba una cochera.
  const vb = H(5.4, 7.0, gs(S(6.2)) + 1.45, gs(S(6.2)) + 2.75); cortes.push(vb);
  recercado(d, P, vb, 0.13, '#dcc9a0', false, 0.02, MAT.piedra); ventanaR(m, d, P, vb, { persiana: 0.95, colorPersiana: PER, carp: '#6a4028', pared: c, prof: 0.2, sem: 3, alfeizar: '#d8c69e' });
  // Jardinera baja de piedra al pie, del arco derecho a la esquina.
  m.con(MAT.piedra, () => { for (let u = 3.65; u < L - 0.1; u += 0.8) { const v = Math.min(L - 0.05, u + 0.8), b = Math.min(gs(S(u)), gs(S(v))); P.caja(m, S(v), S(u), b - 0.3, gs(S((u + v) / 2)) + 0.5, 0, 0.365, '#b3a283', false); } });
  muretePiedra(m, P, 3.65, L - 0.05, (u) => gs(S(u)), 0.56, 0.42); porcheReal30(m, d, P, yp, F);
  m.con(MAT.tierra, () => { for (let u = 3.75; u < L - 0.2; u += 0.8) { const v = Math.min(L - 0.15, u + 0.8), y = gs(S((u + v) / 2)) + 0.557; m.quad(P.en(S(u), y, 0.05), P.en(S(v), y, 0.05), P.en(S(v), y, 0.32), P.en(S(u), y, 0.3), '#3f3327', [0, 1, 0]); } });
  // Terraza sobre la ventana: losa con antepecho de sillar, barandilla, tres postes y tejadillo con vigas de madera.
  const yt = Y(4.75), V = 1.1, T0 = 3.5, T1 = L - 0.05;
  m.con(MAT.piedra, () => { P.caja(m, S(T1), S(T0), yt - 0.35, yt, 0, V, '#cdb98c'); P.caja(m, S(T1), S(T0), yt, yt + 0.38, V - 0.16, V, '#d3c096'); for (const u of [T0, T1 - 0.16]) P.caja(m, S(u + 0.16), S(u), yt, yt + 0.38, 0, V - 0.16, '#d3c096'); P.caja(m, S(T1) - 0.03, S(T0) + 0.03, yt + 0.38, yt + 0.43, V - 0.2, V + 0.04, '#b99a72'); });
  m.con(MAT.enfoscado, () => P.caja(m, S(T1) - 0.01, S(T0) + 0.01, yt - 0.43, yt - 0.355, 0, V + 0.02, '#7c4138'));
  baranda(d, P, [[T0 + 0.08, 0.02, yt + 0.43], [T0 + 0.08, V - 0.08, yt + 0.43], [T1 - 0.08, V - 0.08, yt + 0.43], [T1 - 0.08, 0.02, yt + 0.43]], 0.62);
  const ya = Y(7.75), yv = ya - 0.4;
  d.con(MAT.metal, () => { for (const u of [T0 + 0.12, (T0 + T1) / 2, T1 - 0.12]) barra(d, P, [u, V - 0.08, yt + 0.4], [u, V - 0.08, yv], 0.03, NEGRO); });
  d.con(MAT.madera, () => { P.caja(d, S(T1), S(T0), yv - 0.14, yv, V - 0.15, V - 0.02, '#5a3322'); for (let u = T0 + 0.1; u < T1; u += 0.52) barra(d, P, [u, 0, ya - 0.1], [u, V + 0.25, yv + 0.02], 0.045, '#5a3322'); });
  const e = (u: number, q: number, y: number) => P.en(S(u), y, q), D: P2 = [0, V + 0.32], yq = (q: number) => ya - (0.42 * q) / (V + 0.32);
  m.con(MAT.madera, () => m.quad(e(T0 - 0.15, 0, yq(0) - 0.03), e(T1, 0, yq(0) - 0.03), e(T1, D[1], yq(D[1]) - 0.03), e(T0 - 0.15, D[1], yq(D[1]) - 0.03), '#6a4028', [0, -1, 0]));
  m.con(MAT.teja, () => m.quad(e(T0 - 0.15, 0, yq(0) + 0.05), e(T1, 0, yq(0) + 0.05), e(T1, D[1], yq(D[1]) + 0.05), e(T0 - 0.15, D[1], yq(D[1]) + 0.05), '#a8674c', [P.nx * 0.3, 1, P.nz * 0.3]));
  m.con(MAT.barro, () => P.caja(m, S(T1), S(T0 - 0.15), yq(D[1]) - 0.03, yq(D[1]) + 0.07, D[1] - 0.02, D[1], '#8f4f3a'));
  const fila = (y0: number, y1: number, us: P2[]) => { for (const [a, b] of us) { const h = H(a, b, Y(y0), Y(y1)); cortes.push(h); recercado(d, P, h, 0.13, '#dcc9a0', false, 0.02, MAT.piedra); ventanaR(m, d, P, h, { persiana: y0 > 8 ? 0.95 : 0.6, colorPersiana: PER, carp: '#6a4028', pared: c, prof: 0.2, sem: a * 3 + y0, alfeizar: '#d8c69e' }); } };
  fila(5.55, 6.85, [[0.75, 1.72], [2.15, 3.2], [4.65, 5.7], [6.45, 7.5]]); fila(8.55, 9.75, [[0.88, 1.85], [2.28, 3.28], [4.75, 5.8], [6.2, 7.28]]);
  bajante(d, P, S(0.14), gs(S(0.14)) + 0.06, ale - 0.35, '#dcd8cc');
  // Trepadoras de la jardinera: la del arco derecho sube y pasa sobre los arcos; la otra, entre la ventana y la esquina.
  mata(d, P, [[3.85, 0.55], [3.78, 1.6], [3.7, 2.7], [3.3, 3.62], [2.5, 3.78], [1.6, 3.72]].map(([u, y]) => [u, gs(S(u)) + y]), 0.2, 3);
  mata(d, P, [[7.55, 0.55], [7.6, 1.2], [7.7, 1.9]].map(([u, y]) => [u, gs(S(u)) + y]), 0.24, 11);
}

/** Planta trepadora: hojas pegadas al muro a lo largo de una línea [u, cota], más anchas a trechos; el mismo recurso que la de Real 15. */
function mata(d: Malla, P: Pared, r: number[][], ancho: number, sem: number) {
  const l = r.slice(1).map((q, k) => Math.hypot(q[0] - r[k][0], q[1] - r[k][1])), L = l.reduce((a, b) => a + b, 0);
  d.con(MAT.hoja, () => { for (const [n, tam, q, ab, T] of [[230, 0.1, 0.03, 0.8, ['#2f4722', '#3a5528']], [200, 0.085, 0.1, 1, ['#3f5c2a', '#4f7034', '#5d7f3b']]] as [number, number, number, number, string[]][]) hojas(d, Math.round(n * L), sem * 17.3 + q, tam, T, (a, b) => {
    let t = a * L, k = 0; while (k < l.length - 1 && t > l[k]) t -= l[k++];
    const f = Math.min(1, t / l[k]), [u0, y0] = r[k], [u1, y1] = r[k + 1], dx = (u1 - u0) / l[k], dy = (y1 - y0) / l[k], w = ancho * ab * (0.62 + 0.38 * Math.sin(a * 23 + sem) + 0.18 * Math.sin(a * 61)), v = (b * 2 - 1) * Math.abs(b * 2 - 1) ** 0.4 * w;
    return { p: P.en(P.L - (u0 + (u1 - u0) * f - dy * v), y0 + (y1 - y0) * f + dx * v - 0.03, q + 0.05 * (1 - (v / w) ** 2)), n: [P.nx - P.ux * -dy * v, 0.3, P.nz - P.uz * -dy * v] };
  }); });
}

/** Nave de San Pedro 35: el marco rojo del portón de chapa, su viga y la puertecita (foto del Catastro). */
function nave35(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 12.88) > 0.15) return;
  const S = (u: number) => P.L - u, R = '#b0343a', a = 2.98, b = 8.42, g = o.g(S(5.7)), y0 = Math.min(o.g(S(a)), g, o.g(S(b))) + 0.17, y1 = g + 4.5, f = -0.14, q = -0.17;
  const r = (u0: number, u1: number, h0: number, h1: number) => P.caja(d, S(u1), S(u0), h0, h1, q, f, R);
  d.con(MAT.metal, () => {
    r(a, a + 0.08, y0, y1); r(b - 0.08, b, y0, y1); r(a, b, y0, y0 + 0.08); const yh = y0 + (y1 - y0) * 0.66, um = a + (b - a) * 0.36; r(a, b, yh, yh + 0.09); r(um, um + 0.09, y0, y1);
    const p0 = um + 0.2, p1 = p0 + 0.85, yq = y0 + 2.05; r(p0, p0 + 0.05, y0 + 0.08, yq); r(p1 - 0.05, p1, y0 + 0.08, yq); r(p0, p1, yq - 0.05, yq);
    P.caja(d, S(b + 0.9), S(a - 0.75), y1 + 0.02, y1 + 0.24, 0, 0.05, R);
  });
}

/** Muro largo de 1330501 hacia el solar de la calle Real: piedra abajo, adobe en medio y mortero gris arriba (foto del Catastro de Real 42). */
function muroLargo(m: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 11.12) > 0.15) return;
  const n = 2; for (let i = 0; i < n; i++) { const a = (P.L * i) / n + (i ? 0 : 0.02), b = (P.L * (i + 1)) / n - (i === n - 1 ? 0.02 : 0), g = o.g(P.L - (a + b) / 2); pano(m, P, [a, 0.012], [b, 0.012], g + 0.75, o.ale - 0.95, 47, '#9a6c5c', [0, 1]); }
  pano(m, P, [0.02, 0.018], [P.L - 0.02, 0.018], o.ale - 0.95, o.ale - 0.02, 67, '#a59a8c', [0, 1]);
}

/** Nave de Real 34: paños translúcidos sobre la chapa verde del portón (foto del Catastro y Street View). */
function nave34(d: Malla, P: Pared, o: Obra) {
  if (P.L < 17 || P.L > 19.5) return;
  const S = (u: number) => P.L - u, a = 9.75, b = 14.15, y1 = o.g(S(11.95)) + 4.8, y0 = y1 - 0.95, n = 12;
  d.con(MAT.plastico, () => { for (let i = 0; i < n; i++) { const u = a + ((b - a) * i) / n; P.caja(d, S(u + (b - a) / n - 0.012), S(u + 0.012), y0, y1 - 0.06, -0.165, -0.15, i === 1 || i === 2 ? '#39413c' : i === 4 || i === 5 ? '#5f6d86' : '#c3c5a4'); } });
}

/** Real 30: canalón y tabica granates del alero, sobre la fachada de la calle Real y la de San Pedro. */
function alero30(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 8.54) > 0.12) return;
  const y = o.ale - 0.32 * o.vuelo - 0.2; d.con(MAT.metal, () => P.caja(d, 0.02, P.L - 0.02, y, y + 0.16, o.vuelo + 0.01, o.vuelo + 0.11, '#8c3b34'));
}

/** San Pedro 53 (1330502): el hueco alto cerrado con chapa ondulada gris y dintel de madera (foto del Catastro). */
function casa53(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 5.3) > 0.15) return;
  const s = P.L - 3.41, w = 1.03, g = o.g(s), y0 = g + 0.65, y1 = g + 2.45, n = 14;
  d.con(MAT.metal, () => { for (let i = 0; i < n; i++) { const a = s - w / 2 + 0.005 + ((w - 0.01) * i) / n, b = a + (w - 0.01) / n; P.caja(d, a, b, y0, y1, -0.12, i % 2 ? -0.085 : -0.1, i % 2 ? '#a3a8a8' : '#8b9192'); } });
  d.con(MAT.madera, () => P.caja(d, s - w / 2 - 0.35, s + w / 2 + 0.3, y1 + 0.002, y1 + 0.13, 0, 0.045, '#8d7354'));
}

/** San Pedro 51 (1330504), costado al nordeste: cerco de sillar de sus dos ventanas (Street View). */
function costado51(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 10.82) > 0.12) return;
  const s = P.L - 6.07, g = o.g(s); for (const [w, a, b] of [[0.65, 1.95, 2.75], [0.65, 4.75, 5.9]]) recercado(d, P, { a: s - w / 2, b: s + w / 2, y0: g + a, y1: g + b }, 0.17, '#b8976c', false, 0.02, MAT.piedra);
}

/** Contraventana de tablas con un ventanillo, y su cerco encalado. */
function contra(d: Malla, P: Pared, s: number, w: number, y0: number, y1: number, cerco: number, q = -0.1) {
  const v = (y1 - y0) * 0.55 + y0, z = w * 0.14;
  d.con(MAT.madera, () => { P.caja(d, s - w / 2 + 0.004, s + w / 2 - 0.004, y0 + 0.004, y1 - 0.004, q - 0.03, q, '#5f4531'); for (const f of [0.12, 0.42, 0.86]) P.caja(d, s - w / 2 + 0.03, s + w / 2 - 0.03, y0 + (y1 - y0) * f, y0 + (y1 - y0) * f + 0.05, q, q + 0.02, '#6e523b'); });
  d.con(MAT.enfoscado, () => P.plano(d, s - z, s + z, v - z, v + z, q + 0.025, '#17120f'));
  recercado(d, P, { a: s - w / 2, b: s + w / 2, y0, y1 }, cerco, '#ddd3c2', false, 0.014, MAT.enfoscado);
}

/** San Pedro 39 (1330510): contraventanas de los ventanucos y chimenea ancha. Y cercos de cal de la fachada que queda en San Pedro 41 (1330509), que sigue en la misma línea. */
function casa39(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 8.42) > 0.12) return;
  const S = (u: number) => P.L - u;
  for (const [u, w] of [[2.85, 0.53], [5.33, 0.45]]) { const g = o.g(S(u)); contra(d, P, S(u), w, g + 3.45, g + 4.1, 0.13); }
  // Chimenea detrás del alero, por encima del primer ventanuco. Tamaño y fondo estimados con la foto.
  d.con(MAT.piedra, () => { P.caja(d, S(3.5), S(2.4), o.ale - 0.1, o.ale + 1.15, -1.75, -1.05, '#a07a62'); P.caja(d, S(3.4), S(2.5), o.ale + 1.15, o.ale + 1.75, -1.7, -1.1, '#a8836a'); });
  d.con(MAT.barro, () => P.caja(d, S(3.5), S(2.4), o.ale + 1.75, o.ale + 1.83, -1.8, -1.0, '#8f5a42'));
  // San Pedro 41: la pared va de (100.2,-96.3) a (105.4,-103), con la cara a ras de la casa 39.
  const A = [100.2, -96.3], B = [105.4, -103], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, C = new Pared(B[0] - uz * 0.01, B[1] + ux * 0.01, -ux, -uz, L), g = (u: number) => o.g(-u), ras = (u: number) => g(0) + ((g(L) - g(0)) * u) / L;
  const cal = (u: number, w: number, a: number, b: number, k: number, pie = false) => recercado(d, C, { a: L - u - w / 2, b: L - u + w / 2, y0: ras(u) + a, y1: ras(u) + b }, k, '#d9cdb8', pie, 0.014, MAT.enfoscado);
  cal(1.6, 0.75, 0.85, 2.1, 0.26); cal(1.35, 0.5, 3.35, 3.9, 0.14); cal(3.85, 0.62, 3.5, 4.3, 0.1); cal(5.1, 1.55, 0.02, 2.15, 0.2, true);
}

const OBRAS6: Record<string, ((m: Malla, d: Malla, P: Pared, o: Obra) => void) | undefined> = {
  '1330519WM7013S_part1': (_m, d, P, o) => alero30(d, P, o),
  '1330512WM7013S_part1': (_m, d, P, o) => nave35(d, P, o), '1330521WM7013S_part1': (_m, d, P, o) => nave34(d, P, o), '1330501WM7013S_part2': (m, _d, P, o) => muroLargo(m, P, o),
  '1330502WM7013S_part1': (_m, d, P, o) => casa53(d, P, o), '1330504WM7013S_part1': (_m, d, P, o) => costado51(d, P, o), '1330510WM7013S_part3': (_m, d, P, o) => casa39(d, P, o),
};
export const piezas6 = (id: string, m: Malla, d: Malla, P: Pared, o: Obra) => OBRAS6[id]?.(m, d, P, o);
