/** Cementerio: frente con verja y cancela, sepulturas, murete y dos lados del suelo. Frente leído en Street View (abril de 2024); planta de sepulturas, paseos
 *  y murete, en la foto aérea del IGN. Las sepulturas son genéricas: ni nombres, ni fechas, ni textos. Alturas y formas de cada cabecera, estimadas.
 *  La tapia de los otros tres lados va en scripts/muros.json; las dos casetas, en scripts/street_view.json; paseos y hierba, en firmes.json y parcelas.json. */
import { Color } from 'three';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import { prisma } from './piezas';
import type { Segmento } from './edificios';

type Suelo = (x: number, z: number) => number;
type C = Parameters<Malla['quad']>[4];
const ARRIBA: V3 = [0, 1, 0], CAL = '#e9e7e2', SILLAR = '#a68a6c', FORJA = '#1f1f20', U: [number, number] = [0.98, 0.2];

/** Sepulturas: x y z del centro. g granito oscuro, p granito gris, m mármol blanco, b piedra clara, a granito azulado, t tierra con bordillo, c señal clara en el suelo. */
const T = { g: 'granito', p: 'gris', m: 'marmol', b: 'clara', a: 'azulada', t: 'tierra', c: 'senal' };
type Tipo = keyof typeof T;
const FILAS: [Tipo, number, number][] = [
  // paño de poniente, columna a columna
  ['g', 83.45, 374.7], ['p', 83.2, 376.3], ['g', 82.9, 378.1], ['g', 82.7, 379.6], ['p', 82.4, 381], ['g', 82.1, 382.3], ['g', 81.9, 383.6], ['p', 81.7, 384.9], ['g', 81.4, 386.4],
  ['g', 86.3, 375.3], ['p', 86, 376.9], ['g', 85.7, 378.8], ['a', 85.4, 380.7], ['g', 85.2, 382.3], ['p', 84.9, 383.7], ['g', 84.7, 385.1],
  ['p', 89, 375.8], ['g', 88.8, 377.4], ['t', 88.5, 379.2], ['g', 88.4, 381.1], ['g', 88.1, 383.6], ['p', 87.7, 385.2], ['g', 87.5, 386.7],
  ['p', 91.5, 379.9], ['m', 91.2, 381.9], ['g', 90.9, 383.8], ['p', 90.7, 385.6], ['p', 90.4, 387.3],
  ['m', 94.3, 378.3], ['t', 94.1, 380.5], ['m', 94.2, 383.3], ['a', 93.8, 385], ['m', 93.5, 386.8], ['g', 93.2, 388.3],
  ['b', 96.9, 380.4], ['t', 96.9, 381.9], ['m', 96.9, 383.5], ['b', 96.5, 385.4], ['m', 96.2, 387.4], ['p', 98.3, 389],
  ['b', 99.5, 378.8], ['b', 99.4, 380.4], ['p', 99.2, 382],
  // cuadro del norte
  ['b', 84.9, 371.4], ['p', 87.4, 371.6], ['p', 92, 359.9], ['g', 99.8, 361.8], ['g', 98.6, 364.8], ['a', 101.4, 365.5], ['g', 100.7, 369], ['m', 95.5, 369.7],
  // paño de levante
  ['g', 109.9, 364.2], ['g', 109.7, 365.5], ['a', 109.4, 366.8], ['g', 107.9, 373], ['g', 107.6, 374.3], ['g', 107.3, 375.7],
  ['g', 106.2, 380.3], ['g', 105.9, 381.8], ['p', 105.6, 383.2], ['g', 105.3, 384.6], ['g', 105, 386], ['p', 104.6, 387.4], ['g', 104.2, 388.8], ['p', 103.9, 390.2],
  ['b', 113.6, 366], ['b', 113.5, 367.3], ['b', 113.4, 368.6], ['b', 113.2, 369.9], ['b', 113, 371.2],
  ['a', 112.2, 373.9], ['a', 112, 375.2], ['a', 111.8, 376.5],
  ['g', 110.9, 380.9], ['g', 110.6, 382.4], ['g', 110.3, 383.8], ['g', 110, 385.2], ['g', 109.6, 386.7], ['a', 109.2, 388.1], ['g', 108.7, 389.6], ['a', 108.4, 391],
  // señales claras del cuadro de tierra
  ['c', 112.6, 387.6], ['c', 112.3, 389.1], ['c', 111.5, 390.8], ['c', 114.3, 383.3], ['c', 115.3, 374.6], ['c', 116.2, 378],
];
const TONOS: Record<Tipo, string[]> = {
  g: ['#3a3a3d', '#454446', '#4e4a49', '#33363a'], p: ['#7d7c7b', '#8a8783', '#6d6e70'], m: ['#e6e4de', '#dedbd3'], b: ['#c3b8a4', '#b5ab99', '#cbc2b1'], a: ['#878d91', '#969b9d', '#797f84'], t: ['#a99c88', '#9d907c'], c: ['#d9d5cb'],
};

/** Caja cerrada por las seis caras: la de Pared va pegada a un muro y deja abierta la de atrás. */
function bloque(m: Malla, P: Pared, s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, c: C, abajo = true) {
  P.caja(m, s0, s1, y0, y1, d0, d1, c, abajo); m.quad(P.en(s0, y0, d0), P.en(s1, y0, d0), P.en(s1, y1, d0), P.en(s0, y1, d0), c, [-P.nx, 0, -P.nz]);
}
/** Cruz latina de brazos con canto; `y` es el pie. */
function cruz(m: Malla, P: Pared, s: number, d: number, y: number, h: number, g: number, c: C) {
  // De frente hacia el pie de la sepultura: los brazos van a lo ancho.
  bloque(m, P, s - g / 2, s + g / 2, y, y + h, d - g / 2, d + g / 2, c, false);
  const b = h * 0.3, y1 = y + h * 0.62;
  bloque(m, P, s - g / 2, s + g / 2, y1, y1 + g, d - b, d - g / 2, c); bloque(m, P, s - g / 2, s + g / 2, y1, y1 + g, d + g / 2, d + b, c);
}
/** Lápida: losa de pie con el remate recto, en arco, rebajado o a dos aguas. */
function lapida(m: Malla, P: Pared, s0: number, s1: number, y0: number, h: number, w: number, forma: number, c: C, canto: C) {
  const a = w / 2, K = forma === 1 ? 8 : forma === 2 ? 6 : forma === 3 ? 2 : 1, f = forma === 1 ? 0.24 : forma === 2 ? 0.1 : forma === 3 ? 0.17 : 0;
  const d = (k: number) => -a + (w * k) / K, y = (k: number) => y0 + h - f + (forma === 3 ? f * (1 - Math.abs(k - 1)) : f * Math.sqrt(Math.max(0, 1 - (d(k) / a) ** 2)));
  for (let k = 0; k < K; k++) {
    for (const [s, g] of [[s0, -1], [s1, 1]]) m.quad(P.en(s, y0, d(k)), P.en(s, y0, d(k + 1)), P.en(s, y(k + 1), d(k + 1)), P.en(s, y(k), d(k)), c, [P.ux * g, 0, P.uz * g]);
    m.quad(P.en(s0, y(k), d(k)), P.en(s1, y(k), d(k)), P.en(s1, y(k + 1), d(k + 1)), P.en(s0, y(k + 1), d(k + 1)), canto, [P.nx * (d(k) + d(k + 1)) * 0.6, 1, P.nz * (d(k) + d(k + 1)) * 0.6]);
  }
  for (const g of [-1, 1]) m.quad(P.en(s0, y0, a * g), P.en(s1, y0, a * g), P.en(s1, y(g < 0 ? 0 : K), a * g), P.en(s0, y(g < 0 ? 0 : K), a * g), canto, [P.nx * g, 0, P.nz * g]);
}
/** Losa con el borde achaflanado: el canto coge luz y no parece un cajón. */
function tapa(m: Malla, P: Pared, s0: number, s1: number, y0: number, y1: number, w: number, c: C, canto: C) {
  const b = 0.025, a = w / 2;
  bloque(m, P, s0, s1, y0, y1 - b, -a, a, canto);
  const e = (s: number, d: number, y: number) => P.en(s, y, d), q: [number, number][] = [[s0, -a], [s1, -a], [s1, a], [s0, a]], r: [number, number][] = [[s0 + b, b - a], [s1 - b, b - a], [s1 - b, a - b], [s0 + b, a - b]];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, ms = (q[k][0] + q[n][0] - s0 - s1) / (s1 - s0), md = (q[k][1] + q[n][1]) / w; m.quad(e(...q[k], y1 - b), e(...q[n], y1 - b), e(...r[n], y1), e(...r[k], y1), canto, [P.ux * ms + P.nx * md, 1, P.uz * ms + P.nz * md]); }
  m.quad(e(...r[0], y1), e(...r[1], y1), e(...r[2], y1), e(...r[3], y1), c, ARRIBA);
}

function sepultura(m: Malla, suelo: Suelo, t: Tipo, x: number, z: number, segs: Segmento[]) {
  const r = (k: number) => azar(x * 7.3 + z * 3.1 + k), P = new Pared(x - U[0], z - U[1], U[0], U[1], 2), L = 2, w = 0.84 + r(1) * 0.08;
  const ys = [0, 1, 2].flatMap((s) => [-0.45, 0.45].map((e) => { const q = P.en(s, 0, e); return suelo(q[0], q[2]) + 0.045; })), lo = Math.min(...ys) - 0.15, g = Math.max(...ys);
  const tono = matiz(TONOS[t][Math.floor(r(2) * TONOS[t].length)], r(3), 0.05).clone(), canto = tono.clone().multiplyScalar(t === 'g' ? 1.35 : 0.86), sucio = tono.clone().lerp(new Color('#8d8570'), 0.35).multiplyScalar(0.85);
  const mate = t === 'm' || t === 'b' || t === 'c' ? MAT.enfoscado : t === 't' ? MAT.piedra : MAT.liso, blanco = matiz('#dcd9d1', r(4), 0.05).clone();
  if (t === 'c') {
    m.con(MAT.tierra, () => tapa(m, P, 0.25, 1.9, lo, g + 0.07, 0.72, '#9c8a72', '#8d7c66'));
    m.con(mate, () => { bloque(m, P, 0.02, 0.24, lo, g + 0.16, -0.2, 0.2, sucio, false); cruz(m, P, 0.13, 0, g + 0.16, 0.5, 0.07, blanco); });
    segs.push([x - U[0], z - U[1], x - U[0] * 0.7, z - U[1] * 0.7]); return;
  }
  // La pared con que se choca se queda corta en los extremos: así se pasa entre columna y columna.
  segs.push([x - U[0] * 0.8, z - U[1] * 0.8, x + U[0] * 0.8, z + U[1] * 0.8]);
  const alto = t === 't' ? 0.17 : t === 'b' ? 0.2 : 0.42 + r(5) * 0.08, y1 = g + alto;
  if (t === 't') m.con(MAT.piedra, () => {
    // Bordillo de piezas, con la tierra dentro algo más baja.
    bloque(m, P, 0.16, L, lo, y1, -w / 2, -w / 2 + 0.1, tono, false); bloque(m, P, 0.16, L, lo, y1 - 0.01, w / 2 - 0.1, w / 2, canto, false); bloque(m, P, L - 0.1, L, lo, y1 - 0.005, -w / 2 + 0.1, w / 2 - 0.1, tono, false);
    m.con(MAT.tierra, () => m.quad(P.en(0.16, g + 0.09, -w / 2 + 0.1), P.en(L - 0.1, g + 0.09, -w / 2 + 0.1), P.en(L - 0.1, g + 0.09, w / 2 - 0.1), P.en(0.16, g + 0.09, w / 2 - 0.1), '#9a8469', ARRIBA));
  });
  else m.con(mate, () => {
    // Zócalo manchado por la salpicadura, cuerpo y losa que vuela; unas llevan la losa partida en dos por su junta.
    bloque(m, P, 0, L, lo, g + 0.07, -w / 2 - 0.03, w / 2 + 0.03, sucio, false); bloque(m, P, 0.05, L - 0.05, g + 0.07, y1 - 0.05, -w / 2 + 0.03, w / 2 - 0.03, canto, false);
    if (r(6) < 0.4) { const j = 0.95 + r(7) * 0.3; tapa(m, P, 0.02, j - 0.004, y1 - 0.055, y1, w, tono, canto); tapa(m, P, j + 0.004, L - 0.01, y1 - 0.055, y1, w, tono, canto); } else tapa(m, P, 0.02, L - 0.01, y1 - 0.055, y1, w, tono, canto);
    if (t !== 'b' && r(8) < 0.45) tapa(m, P, 0.45, L - 0.3, y1, y1 + 0.05, w * 0.62, tono, canto);
  });
  // Cabecera, a poniente.
  const q = r(9), yb = t === 't' ? lo : y1, forma = Math.floor(r(10) * 4);
  if (t === 't' || q < 0.34) m.con(MAT.enfoscado, () => {
    // Cruz de piedra blanca sobre pedestal alto, como las que asoman por la verja.
    const h0 = 0.34 + r(11) * 0.24, p = t === 't' ? 0.2 : 0.25;
    bloque(m, P, 0.03, 0.03 + p * 1.6, yb, yb + 0.12, -p, p, sucio, false); bloque(m, P, 0.07, p * 1.6 - 0.01, yb + 0.12, yb + h0, -p * 0.8, p * 0.8, blanco, false); tapa(m, P, 0.04, 0.02 + p * 1.6, yb + h0, yb + h0 + 0.06, p * 1.9, blanco, blanco);
    cruz(m, P, 0.03 + p * 0.8, 0, yb + h0 + 0.06, 0.62 + r(12) * 0.25, 0.095, blanco);
  });
  else m.con(mate, () => {
    const h = 0.6 + r(11) * 0.35, a = 0.62 + r(12) * 0.2; bloque(m, P, 0.03, 0.27, yb, yb + 0.08, -a / 2 - 0.05, a / 2 + 0.05, canto, false); lapida(m, P, 0.08, 0.19, yb + 0.08, h, a, forma, tono, canto);
    const claro = t === 'g' || t === 'p' || t === 'a' ? '#b9b7b2' : '#8f897d';
    if (q < 0.72) { const y = yb + 0.08 + h * 0.42, k = h * 0.36; bloque(m, P, 0.19, 0.2, y, y + k, -0.017, 0.017, claro); bloque(m, P, 0.19, 0.2, y + k * 0.62, y + k * 0.62 + 0.034, -k * 0.3, k * 0.3, claro); }
    else if (forma !== 3) { const y = yb + 0.075 + h; cruz(m, P, 0.135, 0, y, 0.3, 0.05, q < 0.86 ? tono : claro); }
  });
}

// ---------- frente de la verja ----------
/** Pilares: distancia al rincón de la caseta del sur. Entre el 7,13 y el 9,58 queda la cancela. */
const PILARES = [3.77, 7.13, 9.58, 14.5, 19.0], SUR = 0.02, NORTE = 19.4;
function frente(suelo: Suelo, m: Malla, segs: Segmento[]) {
  const X0 = 73.5, Z0 = 380, L = Math.hypot(5.1, 25), P = new Pared(X0, Z0, 5.1 / L, -25 / L, L), g = (s: number, d = 0) => { const q = P.en(s, 0, d); return suelo(q[0], q[2]); };
  const bajo = (a: number, b: number, d: number) => Math.min(g(a, d), g(b, d), g((a + b) / 2, d));
  const tramo = (a: number, b: number) => {
    const s0 = a, s1 = b, G = (g(a) + g(b)) / 2, y = G + 1, pie = bajo(a, b, 0) - 0.4, n = Math.max(1, Math.round((s1 - s0) / 0.62));
    m.con(MAT.piedra, () => { for (let k = 0; k < n; k++) { const u = s0 + ((s1 - s0) * k) / n, v = s0 + ((s1 - s0) * (k + 1)) / n; bloque(m, P, u + 0.006, v - 0.006, pie, G + 0.26, -0.16, 0.16 + 0.012 * azar(u * 5), matiz(SILLAR, azar(u * 9), 0.08)); } bloque(m, P, s0, s1, pie, G + 0.25, -0.15, 0.15, '#7f6a55', false); });
    m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 3, L, g: G + 0.26 };
    for (const d of [0.14, -0.14]) m.quad(P.en(s0, G + 0.26, d), P.en(s1, G + 0.26, d), P.en(s1, y, d), P.en(s0, y, d), CAL, [P.nx * Math.sign(d), 0, P.nz * Math.sign(d)]);
    m.marco = null;
    // Albardilla redondeada y encalada, con la cara de arriba gris de la lluvia.
    m.con(MAT.enfoscado, () => { const F: [number, number][] = [[0.17, 0], [0.175, 0.05], [0.1, 0.1], [-0.1, 0.1], [-0.175, 0.05], [-0.17, 0]]; for (let k = 0; k + 1 < F.length; k++) m.quad(P.en(s0, y + F[k][1], F[k][0]), P.en(s1, y + F[k][1], F[k][0]), P.en(s1, y + F[k + 1][1], F[k + 1][0]), P.en(s0, y + F[k + 1][1], F[k + 1][0]), k === 2 ? '#c9c6be' : CAL, [P.nx * (F[k][0] + F[k + 1][0]), 0.15, P.nz * (F[k][0] + F[k + 1][0])]); });
    m.con(MAT.metal, () => {
      const y0 = y + 0.1, h = 1.02; bloque(m, P, s0, s1, y0 + 0.07, y0 + 0.1, -0.018, 0.018, FORJA); bloque(m, P, s0, s1, y0 + h - 0.13, y0 + h - 0.1, -0.018, 0.018, FORJA);
      const N = Math.round((s1 - s0) / 0.125); for (let k = 1; k < N; k++) barra(m, P, s0 + ((s1 - s0) * k) / N, y0 - 0.01, y0 + h, 0);
    });
    const A = P.en(s0, 0, 0), B = P.en(s1, 0, 0); segs.push([A[0], A[2], B[0], B[2]]);
  };
  const w = 0.2;
  tramo(SUR, PILARES[0] - w); tramo(PILARES[0] + w, PILARES[1] - w); tramo(PILARES[2] + w, PILARES[3] - w); tramo(PILARES[3] + w, PILARES[4] - w);
  if (NORTE - PILARES[4] - w > 0.05) tramo(PILARES[4] + w, NORTE);
  for (const s of PILARES) {
    const G = g(s), y = G + 2.05, pie = bajo(s - w, s + w, 0.2) - 0.4;
    m.con(MAT.piedra, () => bloque(m, P, s - w - 0.02, s + w + 0.02, pie, G + 0.26, -w - 0.02, w + 0.02, matiz(SILLAR, azar(s), 0.06), false));
    m.con(MAT.enfoscado, () => {
      bloque(m, P, s - w, s + w, G + 0.26, y, -w, w, CAL, false); bloque(m, P, s - w - 0.03, s + w + 0.03, y, y + 0.05, -w - 0.03, w + 0.03, CAL); bloque(m, P, s - w - 0.015, s + w + 0.015, y + 0.05, y + 0.12, -w - 0.015, w + 0.015, '#cbc6bb');
      // Remate en pirámide de dos pendientes, con la cal perdida arriba.
      const R: [number, number, C][] = [[w + 0.015, 0.12, '#c4beb1'], [0.12, 0.27, '#b3ab9a'], [0.035, 0.36, '#a39b88'], [0, 0.38, '#a39b88']];
      for (let k = 0; k + 1 < R.length; k++) { const [a, h0, c] = R[k], [b, h1] = R[k + 1], q: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const A = q[i], B = q[(i + 1) % 4], ms = (A[0] + B[0]) / 2, md = (A[1] + B[1]) / 2; m.quad(P.en(s + A[0] * a, y + h0, A[1] * a), P.en(s + B[0] * a, y + h0, B[1] * a), P.en(s + B[0] * b, y + h1, B[1] * b), P.en(s + A[0] * b, y + h1, A[1] * b), c, [P.ux * ms + P.nx * md, 0.7, P.uz * ms + P.nz * md]); } }
    });
    const A = P.en(s - w, 0, 0), B = P.en(s + w, 0, 0); segs.push([A[0], A[2], B[0], B[2]]);
  }
  // Rótulo pequeño del pilar, sin letra.
  m.con(MAT.metal, () => { const y = g(PILARES[1]) + 1.62; bloque(m, P, PILARES[1] - 0.09, PILARES[1] + 0.09, y, y + 0.055, w, w + 0.008, '#d8d5cf'); bloque(m, P, PILARES[1] - 0.09, PILARES[1] + 0.09, y + 0.012, y + 0.043, w + 0.004, w + 0.012, '#8e2a33'); });
  // Cancela de dos hojas, abierta hacia dentro para poder pasar.
  for (const [s, lado] of [[PILARES[1] + w + 0.03, 1], [PILARES[2] - w - 0.03, -1]]) {
    const b = P.en(s, 0, -0.05), a = 0.12 * lado, dx = -P.nx * Math.cos(a) + P.ux * Math.sin(a), dz = -P.nz * Math.cos(a) + P.uz * Math.sin(a), H = new Pared(b[0], b[2], dx, dz, 1); hoja(m, H, Math.max(suelo(b[0], b[2]), suelo(b[0] + dx, b[2] + dz)) + 0.09);
    segs.push([b[0], b[2], b[0] + dx, b[2] + dz]);
  }
  // Cartel de la caseta: panel blanco con una banda roja, sin texto.
  { const Q = new Pared(72, 386.3, 0.2316, -0.9728, 6.48), s = Q.L - 0.7, y = suelo(72.6, 380.5) + 0.35; m.con(MAT.metal, () => { bloque(m, Q, s - 0.43, s + 0.43, y, y + 1.32, 0.01, 0.035, '#e4e4e1'); bloque(m, Q, s - 0.43, s + 0.43, y + 0.93, y + 1.1, 0.036, 0.042, '#97303b'); }); }
  // Contenedor verde junto a la cancela, contra el murete.
  m.con(MAT.plastico, () => {
    const s = 6.2, d = 0.72, B = g(s, d) + 0.02, V = '#33593f'; const an = (e: number, y: number) => [[-0.6, -0.42], [0.6, -0.42], [0.6, 0.42], [-0.6, 0.42]].map(([i, j]) => P.en(s + i * e, B + y, d + j * e));
    for (const [y0, y1, e0, e1, c] of [[0.16, 0.95, 0.86, 1, V], [0.95, 1.01, 1.06, 1.06, '#2c4d37'], [1.01, 1.1, 1.06, 0.8, '#3a6347']] as [number, number, number, number, string][]) { const A = an(e0, y0), Z = an(e1, y1); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, c0 = P.en(s, 0, d); m.quad(A[k], A[n], Z[n], Z[k], c, [(A[k][0] + A[n][0]) / 2 - c0[0], 0.1, (A[k][2] + A[n][2]) / 2 - c0[2]]); } m.quad(Z[0], Z[1], Z[2], Z[3], c, ARRIBA); }
    for (const i of [-0.42, 0.42]) for (const j of [-0.26, 0.26]) bloque(m, P, s + i - 0.03, s + i + 0.03, B - 0.02, B + 0.16, d + j - 0.07, d + j + 0.07, '#26272a');
    for (const i of [-0.66, 0.6]) bloque(m, P, s + i, s + i + 0.06, B + 0.78, B + 0.84, d - 0.12, d + 0.12, '#2c4d37');
    const A = P.en(s - 0.6, 0, d), Z = P.en(s + 0.6, 0, d); segs.push([A[0], A[2], Z[0], Z[2]]);
  });
}
/** Barrote cuadrado acabado en punta de lanza. */
function barra(m: Malla, P: Pared, s: number, y0: number, y1: number, d: number) {
  const g = 0.008; bloque(m, P, s - g, s + g, y0, y1 - 0.09, d - g, d + g, FORJA, false);
  for (const [a, b] of [[1, 0], [0, 1]]) { const w = 0.02; m.quad(P.en(s, y1 - 0.1, d), P.en(s + w * a, y1 - 0.055, d + w * b), P.en(s, y1, d), P.en(s - w * a, y1 - 0.055, d - w * b), FORJA, a ? [P.nx, 0, P.nz] : [P.ux, 0, P.uz]); m.quad(P.en(s, y1 - 0.1, d), P.en(s + w * a, y1 - 0.055, d + w * b), P.en(s, y1, d), P.en(s - w * a, y1 - 0.055, d - w * b), FORJA, a ? [-P.nx, 0, -P.nz] : [-P.ux, 0, -P.uz]); }
}
/** Pletina entre dos puntos de la hoja, vista por las dos caras. */
function vara(m: Malla, P: Pared, a: [number, number], b: [number, number], y: number, g = 0.011) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (-(b[1] - a[1]) / l) * g, ey = ((b[0] - a[0]) / l) * g;
  for (const d of [0.007, -0.007]) m.quad(P.en(a[0] - ex, y + a[1] - ey, d), P.en(b[0] - ex, y + b[1] - ey, d), P.en(b[0] + ex, y + b[1] + ey, d), P.en(a[0] + ex, y + a[1] + ey, d), FORJA, [P.nx * Math.sign(d), 0, P.nz * Math.sign(d)]);
}
/** Hoja de la cancela: s = 0 en los goznes y 1 en el centro. Abajo, volutas y rombo; en medio, faja de chapa recortada; arriba, barrotes y remate que sube hacia el centro. */
function hoja(m: Malla, P: Pared, y: number) {
  const W = 0.99, cima = (s: number) => 1.52 + 0.5 * (s / W) ** 2.2;
  m.con(MAT.metal, () => {
    bloque(m, P, 0, 0.035, y - 0.02, y + 1.66, -0.018, 0.018, FORJA); bloque(m, P, W - 0.03, W, y, y + 2.04, -0.016, 0.016, FORJA);
    bloque(m, P, 0.035, W - 0.03, y + 0.02, y + 0.05, -0.014, 0.014, FORJA); bloque(m, P, 0.035, W - 0.03, y + 0.7, y + 0.8, -0.006, 0.006, FORJA); bloque(m, P, 0.035, W - 0.03, y + 1.38, y + 1.405, -0.012, 0.012, FORJA);
    for (let k = 0; k < 14; k++) { const a = 0.035 + ((W - 0.065) * k) / 14, b = a + (W - 0.065) / 14; for (const g of [1, -1]) m.tri(P.en(a, y + 0.7, 0.005 * g), P.en(b, y + 0.7, 0.005 * g), P.en((a + b) / 2, y + 0.665, 0.005 * g), FORJA, [P.nx * g, 0, P.nz * g]); }
    for (let k = 1; k < 8; k++) { const s = (W * k) / 8; bloque(m, P, s - 0.006, s + 0.006, y + 0.8, y + 1.38, -0.006, 0.006, FORJA, false); if (k % 2) vara(m, P, [s, 1.4], [s, cima(s)], y, 0.006); }
    let p: [number, number] = [0.02, cima(0)]; for (let k = 1; k <= 10; k++) { const s = (W * k) / 10, q: [number, number] = [s, cima(s)]; vara(m, P, p, q, y, 0.013); p = q; }
    const c = W / 2, R: [number, number][] = [[c - 0.24, 0.36], [c, 0.6], [c + 0.24, 0.36], [c, 0.12]]; R.forEach((q, k) => vara(m, P, q, R[(k + 1) % 4], y, 0.008)); vara(m, P, [c, 0.05], [c, 0.7], y, 0.007);
    const espiral = (x: number, h: number, r: number, gx: number, gy: number) => { let o: [number, number] | null = null; for (let k = 0; k <= 11; k++) { const a = k * 0.62, e = r * (1 - k / 15), q: [number, number] = [x + gx * Math.cos(a) * e, h + gy * Math.sin(a) * e]; if (o) vara(m, P, o, q, y, 0.006); o = q; } };
    for (const gx of [1, -1]) for (const gy of [1, -1]) { espiral(c + gx * 0.33, 0.36 + gy * 0.17, 0.11, -gx, gy); espiral(c + gx * 0.1, 0.36 + gy * 0.07, 0.065, gx, gy); }
    for (const gx of [1, -1]) espiral(c + gx * 0.2, 1.53, 0.09, gx, -1);
  });
}

/** Ladrillo de las dos ventanas de la caseta y cruz de forja del tejado. */
function caseta(suelo: Suelo, m: Malla) {
  const P = new Pared(72, 386.3, 0.2316, -0.9728, 6.48), G = suelo(72.7, 383.1), L = P.L;
  for (const [a, b, f0, f1] of [[1.56, 2.48, 1.18, 2.85], [4.37, 5.26, 3.98, 5.59]]) {
    const y0 = G + 1.15, y1 = G + 2.27, q0 = G + 0.98, q1 = G + 2.52; // s se cuenta desde el rincón de la verja
    m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 8, L };
    for (const [u, v, h0, h1] of [[f0, a, q0, q1], [b, f1, q0, q1], [a, b, y1, q1], [a, b, q0, y0]]) bloque(m, P, L - v, L - u, h0, h1, 0, 0.03, '#b98154');
    m.marco = null;
  }
  // Cadenas de sillar del rincón del sur, a dientes.
  m.con(MAT.piedra, () => { for (let k = 0, y = G + 0.3; y < G + 1.75; k++) { const h = 0.2 + azar(k * 3) * 0.08, w = k % 2 ? 0.16 : 0.34; bloque(m, P, -0.022, w, y, y + h - 0.01, 0, 0.022, matiz(SILLAR, azar(k), 0.08)); y += h; } });
  m.con(MAT.metal, () => {
    const x = 75.6, z = 382.9, y = G + 3.5, Q = new Pared(x, z, 0.2316, -0.9728, 1), v = (a: [number, number], b: [number, number], g = 0.012) => vara(m, Q, a, b, y, g);
    v([0, 0], [0, 0.95]); v([-0.3, 0.6], [0.3, 0.6]); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, b = a + Math.PI / 6; v([Math.cos(a) * 0.15, 0.6 + Math.sin(a) * 0.15], [Math.cos(b) * 0.15, 0.6 + Math.sin(b) * 0.15], 0.009); }
    for (const [s, h] of [[-0.3, 0.6], [0.3, 0.6], [0, 0.95]] as [number, number][]) { v([s - 0.045, h], [s, h + 0.045], 0.01); v([s, h + 0.045], [s + 0.045, h], 0.01); v([s + 0.045, h], [s, h - 0.045], 0.01); v([s, h - 0.045], [s - 0.045, h], 0.01); }
    prisma(m, x, z, 0.2316, -0.9728, 0.025, 0.025, y - 0.3, y + 0.5, FORJA);
  });
}

export function cementerio(suelo: Suelo, m: Malla, segs: Segmento[]) {
  frente(suelo, m, segs); caseta(suelo, m);
  for (const [t, x, z] of FILAS) sepultura(m, suelo, t, x, z, segs);
  const caja = (x: number, z: number, l: number, w: number, h: number, c: C, mat: number = MAT.hormigon, solido = true) => { m.con(mat, () => prisma(m, x, z, U[0], U[1], l, w, suelo(x, z) - 0.25, suelo(x, z) + h, c)); if (solido) segs.push([x - (U[0] * l) / 2, z - (U[1] * l) / 2, x + (U[0] * l) / 2, z + (U[1] * l) / 2]); };
  // Encintado blanco del paño claro de levante.
  { const N: [number, number] = [-0.2, 0.98]; m.con(MAT.enfoscado, () => { prisma(m, 113.35, 375.4, N[0], N[1], 4.5, 0.32, suelo(113.3, 375.4) - 0.2, suelo(113.3, 375.4) + 0.16, '#dcd8cd'); prisma(m, 111.4, 377.35, U[0], U[1], 3.1, 0.4, suelo(111.4, 377.3) - 0.2, suelo(111.4, 377.3) + 0.155, '#dcd8cd'); }); }
  // Pieza blanca del borde de la explanada y las dos claras del fondo del paseo: se ven en la aérea, sin foto que diga qué son.
  caja(80.3, 383.3, 1.05, 0.95, 0.38, '#e0ddd5', MAT.enfoscado); caja(119.2, 380.6, 2.3, 0.75, 0.46, '#b9bbb2'); caja(118.9, 382.9, 2, 0.7, 0.46, '#b4b2a8');
  // Losas lisas a ras de suelo.
  m.con(MAT.hormigon, () => { for (const [x, z, l, w] of [[94.6, 375.7, 2.1, 2.7], [101.4, 388.6, 1.9, 2.9]]) { const h = Math.max(suelo(x - 1, z), suelo(x + 1, z), suelo(x, z)) + 0.09; prisma(m, x, z, U[0], U[1], l, w, h - 0.4, h, '#b5b2a2'); } });
  // Murete corto del este, con albardilla.
  { const P = new Pared(128.3, 372.7, 0.9806, 0.1961, 4.7), G = Math.max(suelo(128.3, 372.7), suelo(133, 373.6)), b = Math.min(suelo(128.3, 372.7), suelo(133, 373.6)) - 0.3; m.con(MAT.enfoscado, () => { bloque(m, P, 0, 4.7, b, G + 0.95, -0.13, 0.13, '#b29a80', false); bloque(m, P, -0.04, 4.7, G + 0.95, G + 1.02, -0.18, 0.18, '#d5cbb8'); }); segs.push([128.3, 372.7, 132.9, 373.6]); }
  // Juntas de los paseos de hormigón: rayas finas y oscuras que siguen el suelo.
  m.con(MAT.hormigon, () => { for (const [x0, z0, x1, z1] of JUNTAS) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 0.8), ux = (x1 - x0) / L, uz = (z1 - z0) / L, e = (k: number, d: number): V3 => { const s = (L * k) / n, x = x0 + ux * s - uz * d, z = z0 + uz * s + ux * d; return [x, suelo(x, z) + 0.072, z]; }; for (let k = 0; k < n; k++) m.quad(e(k, -0.008), e(k + 1, -0.008), e(k + 1, 0.008), e(k, 0.008), '#6f675b', ARRIBA); } });
}
const JUNTAS: [number, number, number, number][] = [
  ...[363.5, 367, 370.5].map((z): [number, number, number, number] => [78.6 - (z - 355) * 0.204 + 0.35, z - 0.2, 80.5, z + 0.45]), [75.3, 374.5, 80.9, 375.6], [74.5, 378, 80.6, 379.3], [79, 382.6, 79.7, 382.8], [84.4, 372.7, 84.1, 374.1], [79.4, 370.6, 77.4, 380.6],
  ...[372, 375.2].map((z): [number, number, number, number] => [104.5, z, 106.3, z + 0.35]), [103.2, 378.6, 104.9, 379], [107.3, 377.5, 106.9, 379.2], [110.4, 378.2, 110.1, 379.9], [113.6, 378.7, 113.3, 380.6], ...[382.5, 385.7, 389].map((z): [number, number, number, number] => [106.9 - (z - 382.5) * 0.2, z, 109.2 - (z - 382.5) * 0.2, z + 0.46]),
  ...[365.5, 369, 372.5].map((z): [number, number, number, number] => [111.1 - (z - 365.5) * 0.2, z, 112.5 - (z - 365.5) * 0.2, z + 0.28]),
];
