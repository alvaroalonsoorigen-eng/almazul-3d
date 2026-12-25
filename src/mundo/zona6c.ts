/** Manzana 13305, parcelas 1330514 a 1330525 salvo Real 30 y Real 34: lo que las fichas no saben decir.
 *  Leído en Street View (abril de 2024) y en las fotos del Catastro. u es la distancia a la esquina izquierda vista desde la calle. */
import { azar } from '../datos';
import { bajante, type Hueco } from './carpinteria';
import { barra } from './casas';
import { type Malla, MAT, matiz } from './malla';
import type { Pared } from './pared';
import { hojas } from './piezas';

type Obra = { g: (s: number) => number; ale: number; vuelo: number; segs: [number, number, number, number][]; cortes: Hueco[]; alto: (x: number, z: number) => number };
type Pieza = (m: Malla, d: Malla, P: Pared, o: Obra) => void;
type Alto = (s: number) => number;

/** Real 40: tejado de un agua que cae hacia Real 38 (foto del Catastro). Mismo significado que UN_AGUA en edificios.ts. */
export const AGUAS6C: Record<string, { tx: number; tz: number; centro: number; semi: number; en: [number, number]; bajo: number; sube: number } | undefined> = {
  '1330524WM7013S_part1': { tx: 0.519, tz: -0.855, centro: 152.4, semi: 5.6, en: [69.7, -130.2], bajo: 2.75, sube: 1.15 },
};

const esPared = (P: Pared, ax: number, az: number, bx: number, bz: number) => { const [ex, , ez] = P.en(P.L, 0, 0), c = (x: number, z: number, X: number, Z: number) => Math.hypot(x - X, z - Z) < 0.35; return (c(P.x, P.z, ax, az) && c(ex, ez, bx, bz)) || (c(P.x, P.z, bx, bz) && c(ex, ez, ax, az)); };
/** Segundo acabado sobre un paño sin tapar los huecos. */
function capa(m: Malla, P: Pared, o: Obra, y0: Alto, y1: Alto, tipo: number, c: string, s0 = 0, s1 = P.L, dd = 0.012) {
  const xs = [s0, s1]; for (const h of o.cortes) for (const v of [h.a, h.b]) if (v > s0 && v < s1) xs.push(v);
  const n = Math.max(1, Math.round((s1 - s0) / 0.7)); for (let i = 1; i < n; i++) xs.push(s0 + ((s1 - s0) * i) / n);
  xs.sort((a, b) => a - b); const antes = m.marco;
  m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L: P.L, g: o.g(0.2) + 0.1, g1: o.g(P.L - 0.2) + 0.1 };
  const pinta = (a: number, b: number, ya: number, yb: number, Ya: number, Yb: number) => { if (Ya > ya + 1e-3 || Yb > yb + 1e-3) m.quad(P.en(a, ya, dd), P.en(b, yb, dd), P.en(b, Math.max(yb, Yb), dd), P.en(a, Math.max(ya, Ya), dd), c, [P.nx, 0, P.nz]); };
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], b = xs[i + 1]; if (b - a < 1e-3) continue; let ya = y0(a), yb = y0(b); const Ya = y1(a), Yb = y1(b), k = (a + b) / 2;
    for (const h of o.cortes.filter((q) => k > q.a && k < q.b).sort((p, q) => p.y0 - q.y0)) { pinta(a, b, ya, yb, Math.min(h.y0, Ya), Math.min(h.y0, Yb)); ya = Math.max(ya, Math.min(h.y1, Ya)); yb = Math.max(yb, Math.min(h.y1, Yb)); }
    pinta(a, b, ya, yb, Ya, Yb);
  }
  m.marco = antes;
}
const pie = (o: Obra): Alto => (s) => o.g(s) - 0.6;
const roto = (o: Obra, h: number, k = 0.09, q = 0): Alto => (s) => o.g(s) + h + k * (Math.sin(s * 1.9 + q) + 0.6 * Math.sin(s * 4.3 + q * 2));
const tejas = (P: Pared, o: Obra, baja = 0.02): Alto => (s) => { const [x, , z] = P.en(s, 0, 0); return o.alto(x, z) - baja; };
/** Caja medida desde la izquierda (a, b) y sobre la acera en su centro. */
const pon = (d: Malla, P: Pared, o: Obra, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) => { const g = o.g(P.L - (a + b) / 2); P.caja(d, P.L - b, P.L - a, g + y0, g + y1, d0, d1, c); };
function canal(d: Malla, P: Pared, o: Obra, c: string, us: number[]) {
  const ye = o.ale - 0.32 * o.vuelo - 0.16, v = o.vuelo;
  d.con(MAT.metal, () => P.caja(d, 0.03, P.L - 0.03, ye, ye + 0.11, v + 0.01, v + 0.12, c));
  for (const u of us) { const s = P.L - u; bajante(d, P, s, o.g(s) + 0.06, ye - 0.3, c); d.con(MAT.plastico, () => barra(d, P, [u, 0.065, ye - 0.33], [u, v + 0.06, ye + 0.03], 0.042, c)); }
}
/** Hoja de chapa de nervios verticales, a haces de la pared. */
function chapa(d: Malla, P: Pared, o: Obra, a: number, b: number, y0: number, y1: number, c: string, f = 0.03) {
  const n = Math.max(4, Math.round((b - a) / 0.1)), g = o.g(P.L - (a + b) / 2);
  d.con(MAT.metal, () => { for (let i = 0; i < n; i++) P.caja(d, P.L - b + ((b - a) * i) / n + 0.005, P.L - b + ((b - a) * (i + 1)) / n - 0.005, g + y0, g + y1, 0, f + (i % 2) * 0.008, c); });
}
/** Hilada de ladrillos de canto sobre un hueco. */
function sardinel(d: Malla, P: Pared, o: Obra, a: number, b: number, y: number, c: string) {
  const n = Math.round((b - a) / 0.085), g = o.g(P.L - (a + b) / 2);
  d.con(MAT.piedra, () => { for (let i = 0; i < n; i++) P.caja(d, P.L - b + ((b - a) * i) / n + 0.006, P.L - b + ((b - a) * (i + 1)) / n - 0.006, g + y, g + y + 0.24, 0, 0.026, matiz(c, azar(i * 3.1 + y), 0.14)); });
}

/** San Pedro 31: canalón gris con su bajante a la izquierda, jambas claras y piedra roja a la derecha del portón. */
const sanPedro31: Pieza = (m, d, P, o) => {
  if (!esPared(P, 71.4, -63.5, 74.1, -67.4)) return;
  capa(m, P, o, pie(o), tejas(P, o, 0.1), 2, '#b8755a', 0, 0.32);
  canal(d, P, o, '#9da09f', [0.14]);
  const h = o.cortes[0]; if (h) d.con(MAT.metal, () => { for (const s of [h.a - 0.09, h.b]) P.caja(d, s, s + 0.09, h.y0, h.y1 + 0.02, 0, 0.03, '#c3c8cb'); });
};
/** San Pedro 29: cable negro de la fachada. */
const sanPedro29: Pieza = (_m, d, P, o) => {
  if (!esPared(P, 60.4, -58.1, 67.5, -57)) return;
  const g = o.g(P.L - 1), c = '#26241f', p: [number, number][] = [[0.02, 2.82], [0.62, 2.8], [0.76, 2.95], [0.78, 3.95], [0.9, 4.02], [2.6, 3.68], [5.4, 3.72], [5.6, 4.3]];
  d.con(MAT.metal, () => { for (let i = 0; i + 1 < p.length; i++) barra(d, P, [p[i][0], 0.02, g + p[i][1]], [p[i + 1][0], 0.02, g + p[i + 1][1]], 0.012, c); });
};
/** San Pedro 27: canalón y bajante grises, dos tubos de humos, caja de luz, contador y rejillas. */
const sanPedro27: Pieza = (_m, d, P, o) => {
  if (!esPared(P, 55.4, -59.2, 60.4, -58.1)) return;
  canal(d, P, o, '#8f9798', [0.1]);
  d.con(MAT.plastico, () => { pon(d, P, o, 4.76, 5.0, 2.3, 2.55, 0, 0.13, '#cfccc2'); pon(d, P, o, 3.08, 3.2, 2.32, 2.44, 0, 0.02, '#b9b6ae'); pon(d, P, o, 3.05, 3.19, 0.13, 0.27, 0, 0.02, '#c9c7c0'); });
  d.con(MAT.metal, () => { for (const [u, q] of [[1.95, -2.5], [2.25, -2.75]]) { const [x, , z] = P.en(P.L - u, 0, q), y = o.alto(x, z); barra(d, P, [u, q, y - 0.1], [u, q, y + 0.42], 0.06, '#7d8486'); barra(d, P, [u, q, y + 0.44], [u, q, y + 0.5], 0.13, '#6d7476'); } });
};
/** San Pedro 23: adobe visto, dintel de madera en el portón, piedra en la esquina y hiedra en el costado del solar. */
const sanPedro23: Pieza = (m, d, P, o) => {
  if (esPared(P, 35.3, -62.5, 45.1, -60.9)) {
    capa(m, P, o, pie(o), tejas(P, o, 0.05), 47, '#b9826a'); capa(m, P, o, pie(o), roto(o, 1.7, 0.2, 2), 2, '#b58a72', 0, 1.05, 0.026);
    d.con(MAT.madera, () => { pon(d, P, o, 6.15, 9.15, 2.72, 2.86, 0, 0.05, '#7d6a55'); pon(d, P, o, 1.45, 2.45, 2.12, 2.2, 0, 0.035, '#7a6048'); });
  } else if (esPared(P, 45.1, -60.9, 47, -67.4)) {
    capa(m, P, o, pie(o), tejas(P, o, 0.03), 47, '#b9826a'); capa(m, P, o, pie(o), roto(o, 0.9, 0.2, 3), 2, '#b58a72', 0, P.L, 0.02);
    hojas(d, 1500, 518, 0.27, ['#2f431c', '#3b5222', '#475f2a', '#273718'], (a, b) => {
      const u = 1.5 + 5.2 * a, s = P.L - u, g = o.g(s), [x, , z] = P.en(s, 0, 0), tope = Math.min(o.alto(x, z) - g + 0.1, 1.5 + 2.6 * Math.min(1, a * 1.7) + 0.35 * Math.sin(a * 17));
      return { p: P.en(s, g + tope * Math.sqrt(b), 0.05 + 0.1 * azar(a * 991 + b * 77)), n: [P.nx, 0.25, P.nz] };
    });
  }
};
/** Real 32: por detrás, revoco salmón con dos ventanucos y una ventana (se ven desde San Pedro, por encima del solar). Peldaños ante la puerta. */
const real32: Pieza = (m, d, P, o) => {
  if (esPared(P, 38.3, -70, 42.7, -78.1)) capa(m, P, o, pie(o), tejas(P, o, 0.05), 3, '#d0957a');
  if (!esPared(P, 35, -82.4, 30.1, -74.7)) return;
  d.con(MAT.piedra, () => { for (let k = 0; k < 2; k++) pon(d, P, o, 3.9 - k * 0.12, 5.4 + k * 0.12, -0.3, 0.3 - k * 0.15, 0, 0.32 + k * 0.28, matiz('#b9ac9b', k / 2, 0.05).getStyle()); });
};
/** Real 36: carril galvanizado del portón corredero y puerta de paso marcada en la chapa. */
const real36: Pieza = (_m, d, P, o) => {
  if (!esPared(P, 52.3, -107.1, 45.5, -98)) return;
  const h = o.cortes[0]; if (!h) return;
  d.con(MAT.metal, () => { P.caja(d, Math.max(0.05, h.a - 3), h.b + 0.35, h.y1 + 0.02, h.y1 + 0.2, 0, 0.12, '#a9afbb'); });
  chapa(d, P, o, P.L - h.b, P.L - h.a, 0.06, h.y1 - o.g((h.a + h.b) / 2) + 0.03, '#8c443c', 0.05);
  const a = P.L - h.b + 3.45, g = o.g(P.L - a); d.con(MAT.metal, () => { for (const [q, r, y, Y] of [[a, a + 0.02, 0.1, 2.0], [a + 0.85, a + 0.87, 0.1, 2.0], [a, a + 0.87, 2.0, 2.02]]) P.caja(d, P.L - r, P.L - q, g + y, g + Y, 0.05, 0.066, '#4d2224'); });
};
/** Real 38: barro y piedra abajo, ladrillo hueco arriba con un paño amarillo, trampilla azul, dintel de hormigón y caja del agua. */
const real38: Pieza = (m, d, P, o) => {
  if (!esPared(P, 70.3, -129.9, 61.6, -117.6)) return;
  capa(m, P, o, pie(o), roto(o, 1.95, 0.05), 47, '#b8946c'); capa(m, P, o, roto(o, 1.95, 0.05), tejas(P, o), 4, '#cc9074');
  capa(m, P, o, (s) => o.g(s) + 2.55, (s) => o.g(s) + 3.5, 4, '#d0b585', P.L - 10.4, P.L - 6.1, 0.019);
  chapa(d, P, o, 4.05, 4.95, 2.05, 3.85, '#2f3668'); sardinel(d, P, o, 3.85, 5.15, 3.93, '#a9553b');
  const h = o.cortes.find((q) => q.b - q.a > 3); if (h) d.con(MAT.hormigon, () => P.caja(d, Math.max(0.05, h.a - 0.95), h.b + 0.75, h.y1 + 0.02, h.y1 + 0.24, 0, 0.05, '#b3a48c'));
  d.con(MAT.enfoscado, () => pon(d, P, o, 9.55, 10.25, 1.35, 2.1, 0, 0.03, '#b89f78')); d.con(MAT.metal, () => pon(d, P, o, 9.7, 10.1, 1.5, 1.92, 0.03, 0.045, '#9a7a5c'));
};
/** Real 40: ladrillo sobre barro, contraventana de chapa, sardineles y un boquete junto al alero. */
const real40: Pieza = (m, d, P, o) => {
  if (!esPared(P, 72.1, -134.2, 70.3, -129.9)) return;
  capa(m, P, o, pie(o), roto(o, 1.75, 0.05, 1), 47, '#b8946c'); capa(m, P, o, roto(o, 1.75, 0.05, 1), tejas(P, o), 4, '#cc9074');
  chapa(d, P, o, 0.98, 1.68, 0.92, 2.0, '#2f3668'); sardinel(d, P, o, 0.8, 1.86, 2.02, '#a9553b'); sardinel(d, P, o, 3.1, 4.5, 2.1, '#a9553b');
  d.con(MAT.piedra, () => pon(d, P, o, 0.75, 1.9, 0.8, 0.9, 0, 0.09, '#a58c6c')); d.con(MAT.enfoscado, () => pon(d, P, o, 0.98, 1.22, 2.5, 2.8, 0.0, 0.03, '#241a14'));
};
/** Real 42: revoco ocre arriba y mampostería con mortero sucio abajo, con dos puertas tapiadas a la calle. */
const real42: Pieza = (m, d, P, o) => {
  if (esPared(P, 87, -150.4, 82.3, -153.7)) {
    const h = o.cortes[0]; if (!h) return; const y = h.y1 - 0.62;
    d.con(MAT.plastico, () => { for (let i = 0; i < 4; i++) { const w = (h.b - h.a - 0.12) / 4, a = h.a + 0.06 + i * w; P.caja(d, a + 0.03, a + w - 0.03, y, h.y1 - 0.1, -0.13, -0.11, i % 2 ? '#d9dcd8' : '#b9c0be'); } });
    d.con(MAT.metal, () => P.caja(d, h.a + 0.02, h.b - 0.02, y - 0.06, y, -0.17, -0.09, '#3f8f8a'));
  } else if (esPared(P, 82.3, -153.7, 72.1, -134.2)) {
    capa(m, P, o, pie(o), roto(o, 2.75, 0.13), 2, '#93836e'); capa(m, P, o, pie(o), roto(o, 0.6, 0.18, 2), 2, '#77706a', 0, P.L, 0.02);
    d.con(MAT.enfoscado, () => {
      pon(d, P, o, 4.05, 5.15, 0.9, 3.0, 0.0, 0.03, '#6f5f4d'); pon(d, P, o, 3.95, 5.25, 3.0, 3.16, 0.0, 0.05, '#cbc3b5'); pon(d, P, o, 3.9, 5.4, 0.25, 0.9, 0.0, 0.036, '#c4bfb6');
      pon(d, P, o, 9.55, 11.15, 0.75, 3.05, 0.0, 0.03, '#b5925f'); pon(d, P, o, 10.05, 10.85, 0.8, 2.85, 0.03, 0.038, '#8d7c64'); pon(d, P, o, 9.55, 11.2, 0.4, 0.75, 0.0, 0.036, '#c9c5bd');
    });
  }
};

const OBRAS: Record<string, Pieza | undefined> = {
  '1330514WM7013S_part1': sanPedro31, '1330515WM7013S_part1': sanPedro29, '1330516WM7013S_part1': sanPedro27, '1330518WM7013S_part1': sanPedro23, '1330520WM7013S_part1': real32,
  '1330522WM7013S_part1': real36, '1330523WM7013S_part1': real38, '1330524WM7013S_part1': real40, '1330525WM7013S_part1': real42,
};
export function zona6c(id: string, m: Malla, d: Malla, P: Pared, o: Obra) { OBRAS[id]?.(m, d, P, o); }
