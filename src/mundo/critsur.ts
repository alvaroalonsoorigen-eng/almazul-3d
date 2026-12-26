/** Recorrido crítico de la mitad sur: lo que enseña Street View (abril de 2024) y el motor general no dibujaba.
 *  `u`: metros desde la esquina izquierda, vista la pared desde la calle. Medidas por proporción sobre la foto, con la planta del Catastro. */
import { azar } from '../datos';
import { teja, type Hueco } from './carpinteria';
import { barra } from './casas';
import { type Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';
import { arbusto } from './piezas';

type Suelo = (x: number, z: number) => number;
type Obra = { g: (s: number) => number; ale: number; vuelo: number; segs: [number, number, number, number][]; cortes: Hueco[]; alto: (x: number, z: number) => number; suelo: Suelo };
type Pieza = (m: Malla, d: Malla, P: Pared, o: Obra) => void;
type Alto = (s: number) => number;

/** Tejados de un agua vistos en la foto. Mismo significado que UN_AGUA en edificios.ts. */
export const AGUASCS: Record<string, { tx: number; tz: number; centro: number; semi: number; en: [number, number]; bajo: number; sube: number } | undefined> = {
  '1330116WM7013S_part1': { tx: 0.795, tz: -0.6067, centro: 20.2, semi: 6, en: [6.3, -17], bajo: 1.65, sube: 1.75 },
  '1330115WM7013S_part1': { tx: 0.8786, tz: -0.4775, centro: 27.6, semi: 10.6, en: [13.5, -22.1], bajo: 0.75, sube: 2.75 },
  '1330118WM7012N_part1': { tx: -0.42, tz: -0.907, centro: 15.6, semi: 4.3, en: [-10.5, -7.2], bajo: 2.45, sube: 1.05 },
  '1330110WM7013S_part1': { tx: -0.269, tz: 0.963, centro: -59.6, semi: 5.9, en: [55.5, -53], bajo: 2.85, sube: 1.45 },
  '1229409WM7012N_part1': { tx: 0.409, tz: 0.9125, centro: 52.1, semi: 11.3, en: [-57.3, 70.5], bajo: 4.35, sube: 1.75 },
  '1229409WM7012N_part2': { tx: 0.409, tz: 0.9125, centro: 44, semi: 11.3, en: [-60.6, 63.3], bajo: 2.95, sube: 1.7 },
};

const esPared = (P: Pared, ax: number, az: number, bx: number, bz: number) => { const [ex, , ez] = P.en(P.L, 0, 0), c = (x: number, z: number, X: number, Z: number) => Math.hypot(x - X, z - Z) < 0.35; return (c(P.x, P.z, ax, az) && c(ex, ez, bx, bz)) || (c(P.x, P.z, bx, bz) && c(ex, ez, ax, az)); };
/** Segundo acabado sobre un paño sin tapar los huecos. */
function capa(m: Malla, P: Pared, o: Obra, y0: Alto, y1: Alto, tipo: number, c: string, s0 = 0, s1 = P.L, dd = 0.012) {
  const xs = [s0, s1]; for (const h of o.cortes) for (const v of [h.a, h.b]) if (v > s0 && v < s1) xs.push(v);
  const n = Math.max(1, Math.round((s1 - s0) / 0.45)); for (let i = 1; i < n; i++) xs.push(s0 + ((s1 - s0) * i) / n);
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
const tejas = (P: Pared, o: Obra, baja = 0.05): Alto => (s) => { const [x, , z] = P.en(s, 0, 0); return o.alto(x, z) - baja; };
/** Viga vieja de madera sobre un hueco. */
const viga = (d: Malla, P: Pared, h: Hueco, a: number, b: number, c = '#7d6047') => d.con(MAT.enfoscado, () => { for (let i = 0; i < 3; i++) P.caja(d, h.a - a, h.b + b, h.y1 + 0.055 * i, h.y1 + 0.055 * i + 0.053, 0, 0.034 - 0.006 * Math.abs(i - 1), matiz(c, azar(i * 3.7 + h.a), 0.12)); });

/** San Pedro 5: adobe y piedra abajo con revoco viejo encima, viga de madera en el portón y costados de adobe visto. */
const sanPedro5: Pieza = (m, d, P, o) => {
  if (esPared(P, -0.3, -13, 3.6, -15.7)) {
    capa(m, P, o, pie(o), roto(o, 2.55, 0.05), 47, '#ab7f63'); capa(m, P, o, pie(o), roto(o, 0.75, 0.2, 1), 2, '#b28a70', 0, P.L, 0.022);
    const h = o.cortes.find((q) => q.b - q.a > 1.8); if (h) viga(d, P, h, 0.55, 0.45);
  } else capa(m, P, o, pie(o), tejas(P, o), 47, '#ab7f63');
};
/** Mampostería al pie de los muros de San Pedro 7 y 9 (sus puntos y puertas están en muros.json), con el borde de arriba roto. */
const pieDeMuro = (ax: number, az: number, bx: number, bz: number, a: number, b: number, k: number, [pc, pw, p0, p1]: number[], tabla: string): Pieza => (m, d, P, o) => {
  if (Math.abs(P.L - (k === 1 ? 4.78 : 5.24)) > 0.1 || P.nz < 0.5) return;
  const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, C = new Pared(bx - uz * 0.25, bz + ux * 0.25, -ux, -uz, L), g0 = o.suelo(ax, az), g1 = o.suelo(bx, bz), q: Obra = { ...o, g: (s) => g1 + ((g0 - g1) * s) / L, cortes: [] };
  capa(m, C, q, pie(q), roto(q, 0.55, 0.22, k), 2, '#a98672', L - b, L - a, 0.014);
  // Puerta de tablas viejas, metida en el hueco del muro y por delante de la pared de la casa.
  const s0 = L - pc - pw / 2, y = q.g(L - pc), n = 7, w = pw / n;
  d.con(MAT.madera, () => { for (let i = 0; i < n; i++) C.caja(d, s0 + i * w + 0.004, s0 + (i + 1) * w - 0.004, y + p0 + 0.03 * azar(i * 3.3 + k), y + p1, -0.06, -0.036 + 0.006 * azar(i * 1.9 + k), matiz(tabla, azar(i * 5.7 + k), 0.16)); C.caja(d, s0 - 0.02, s0 + pw + 0.02, y + p0 - 0.09, y + p0, -0.07, 0.01, matiz('#9c7d5f', 0.5, 0.05)); });
};
/** San Pedro 11: tejadillo de teja sobre el portón verde y pilares de cemento. */
const sanPedro11: Pieza = (m, _d, P, o) => { if (esPared(P, 17.7, -25, 20.7, -26.7)) capa(m, P, o, pie(o), tejas(P, o, 0.12), 4, '#a59a88'); };
/** San Pedro 19: tubo de la antigua acometida, sujeto con dos bridas al costado de Real. */
const sanPedro19: Pieza = (_m, d, P, o) => {
  if (!esPared(P, 56, -52.2, 40.6, -56.5)) return;
  const u = 0.75, g = o.g(P.L - u), c = '#8f959a';
  d.con(MAT.metal, () => { barra(d, P, [u, 0.42, g + 2.0], [u, 0.42, g + 5.7], 0.03, c); for (const y of [2.1, 2.5]) barra(d, P, [u, 0, g + y], [u, 0.42, g + y], 0.014, c); P.caja(d, P.L - u - 0.045, P.L - u + 0.045, g + 5.7, g + 5.78, 0.375, 0.465, '#6f757a'); });
};
/** Nave de la carretera (1229409): piedra y adobe con restos de mortero, faja alta de cemento, ventana de chapa verde y ventanal nuevo encima. */
const carretera9: Pieza = (m, d, P, o) => {
  if (!esPared(P, -56.7, 70.3, -52.8, 79)) return;
  capa(m, P, o, (s) => o.g(s) + 4.32, tejas(P, o, 0.04), 3, '#aea48f', 0, P.L, 0.016);
  const [baja, alta] = [...o.cortes].sort((a, b) => a.y0 - b.y0); if (!baja || !alta || baja === alta) return;
  const n = 9, w = (baja.b - baja.a) / n;
  d.con(MAT.metal, () => { for (let i = 0; i < n; i++) P.caja(d, baja.a + i * w + 0.004, baja.a + (i + 1) * w - 0.004, baja.y0 + 0.01, baja.y1 - 0.01, -0.05, -0.025 + (i % 2) * 0.012, matiz('#5f9a76', azar(i * 2.7), 0.1)); });
  viga(d, P, baja, 0.18, 0.18, '#a0907a');
};
/** Cochera de la misma nave: dos hojas de chapa verde nervada. */
const cochera9: Pieza = (_m, d, P, o) => {
  if (!esPared(P, -60, 63, -56.7, 70.3)) return; const h = o.cortes.find((q) => q.b - q.a > 3); if (!h) return;
  const n = 34, w = (h.b - h.a) / n;
  d.con(MAT.metal, () => { for (let i = 0; i < n; i++) { const c = matiz('#6a9a5e', azar(i * 2.7), 0.08).getStyle(), a = h.a + i * w + (i === n / 2 ? 0.012 : 0.003), b = h.a + (i + 1) * w - (i === n / 2 - 1 ? 0.012 : 0.003); P.caja(d, a, b, h.y0 + 0.01, h.y1 - 0.01, -0.05, -0.024 + (i % 2) * 0.012, c); } });
};
/** San Pedro 3: chimenea de obra en el lomo del tejado. */
const sanPedro3: Pieza = (_m, d, P, o) => {
  if (!esPared(P, -12.8, -6.8, -8.7, -8.7)) return;
  const s = P.L - 3.15, [x, , z] = P.en(s, 0, -3.3), y = o.alto(x, z);
  d.con(MAT.enfoscado, () => P.caja(d, s - 0.24, s + 0.24, y - 0.35, y + 1.05, -3.54, -3.06, '#c2a57f'));
  d.con(MAT.barro, () => P.caja(d, s - 0.3, s + 0.3, y + 1.05, y + 1.12, -3.6, -3.0, '#8a6552'));
};

/** Hospital 30: puerta de chapa parda con cristal, abierta después de la foto del Catastro, bajo un tejadillo de teja a dos aguas (Street View, abril de 2024). */
const hospital30: Pieza = (_m, d, P, o) => {
  if (!esPared(P, 41.3, -135.8, 48.3, -130.2)) return;
  const h = o.cortes.find((q) => Math.abs(P.L - (q.a + q.b) / 2 - 5.28) < 0.3 && q.y1 - q.y0 > 1.6); if (!h) return;
  const { a, b, y0, y1 } = h, c = (a + b) / 2, F = 0.55, B = 0.84, yc = y1 + 0.52, ye = y1 + 0.12, N: V3 = [P.nx, 0, P.nz], MAD = '#6e402d';
  // Hoja: cristal oscuro con barrotes, y chapa abajo.
  d.con(MAT.metal, () => { P.caja(d, a + 0.06, b - 0.06, y0 + 0.62, y1 - 0.08, -0.172, -0.166, '#201b19'); for (let i = 0; i < 7; i++) { const s = a + 0.13 + ((b - a - 0.26) * i) / 6; P.caja(d, s - 0.008, s + 0.008, y0 + 0.6, y1 - 0.06, -0.166, -0.15, i === 3 || i === 4 ? '#a8a4a0' : '#5a3527'); } P.caja(d, a + 0.02, b - 0.02, y0 + 0.03, y0 + 0.62, -0.172, -0.158, '#4a2c22'); });
  // Jamba izquierda chapada en baldosa rosada, con sus juntas.
  d.con(MAT.enfoscado, () => { P.caja(d, b - 0.012, b - 0.001, y0, y1, -0.165, 0.004, '#b98472'); for (let y = y0 + 0.4; y < y1 - 0.1; y += 0.42) P.caja(d, b - 0.015, b - 0.001, y, y + 0.012, -0.165, 0.005, '#d8c6b8'); });
  // Dintel, dos canes y viga de cumbre de madera.
  d.con(MAT.madera, () => { P.caja(d, a - 0.24, b + 0.24, y1 + 0.005, y1 + 0.1, 0, 0.07, MAD); for (const s of [a - 0.2, b + 0.2]) P.caja(d, s - 0.05, s + 0.05, y1 + 0.03, y1 + 0.12, 0, F - 0.04, MAD); P.caja(d, c - 0.045, c + 0.045, yc - 0.12, yc - 0.035, 0, F - 0.04, MAD); });
  // Faldones: tablero pardo por debajo, canto de mortero y tejas encima.
  for (const l of [-1, 1]) {
    const e = (t: number, y: number, v: number) => P.en(c + l * B * t, yc + (ye - yc) * t + y, v), U: V3 = [P.ux * l, 0, P.uz * l], q = 0.05;
    d.con(MAT.madera, () => d.quad(e(0, -q, 0), e(1, -q, 0), e(1, -q, F), e(0, -q, F), '#5f3a2b', [0, -1, 0]));
    d.con(MAT.enfoscado, () => { d.quad(e(0, 0, 0), e(1, 0, 0), e(1, 0, F), e(0, 0, F), '#cdbfa9', [0, 1, 0]); d.quad(e(0, -q, F), e(1, -q, F), e(1, 0, F), e(0, 0, F), '#d3c7b4', N); d.quad(e(1, -q, 0), e(1, -q, F), e(1, 0, F), e(1, 0, 0), '#d3c7b4', U); });
    d.con(MAT.barro, () => { for (let i = 0; i < 3; i++) for (const [t0, t1, y] of [[1.03, 0.45, 0], [0.56, 0.02, 0.022]]) teja(d, e(t0, y, 0.1 + i * 0.175), e(t1, y, 0.1 + i * 0.175), 0.082, matiz('#b0745a', azar(i * 3.7 + l + t0), 0.12)); });
  }
  d.con(MAT.barro, () => { for (const v of [0.02, 0.29]) teja(d, P.en(c, yc + 0.055 + v * 0.03, v + 0.31), P.en(c, yc + 0.05 + v * 0.03, v), 0.1, matiz('#a86c54', azar(v * 9), 0.1), 5); });
};

const OBRAS: Record<string, Pieza | undefined> = {
  '1331706WM7013S_part4': hospital30,
  '1330116WM7013S_part1': pieDeMuro(3.51, -15.82, 9.71, -20.42, 1.15, 5.7, 1, [6.35, 1.0, 0.06, 1.88], '#8d6f55'), '1330115WM7013S_part1': pieDeMuro(9.7, -20.47, 17.6, -25.17, 2.1, 7.2, 4, [7.85, 0.95, 0.22, 1.95], '#75685a'),
  '1330117WM7013S_part1': sanPedro5, '1330114WM7013S_part2': sanPedro11, '1330110WM7013S_part1': sanPedro19, '1229409WM7012N_part1': carretera9, '1229409WM7012N_part2': cochera9, '1330118WM7012N_part1': sanPedro3,
};
export function critsur(id: string, m: Malla, d: Malla, P: Pared, o: Obra) { OBRAS[id]?.(m, d, P, o); }

/** Lo que no cuelga de ninguna casa: postes de la puerta de malla de la carretera y maleza al pie de la nave. */
export function sueltosCS(suelo: Suelo, m: Malla) {
  m.con(MAT.metal, () => { for (const t of [0.01, 0.5, 0.99]) { const x = -104.55 + 2.15 * t, z = -10.8 + 5.0 * t, y = suelo(x, z), r = 0.045, e = (a: number, b: number, h: number): V3 => [x + a * r, y + h, z + b * r], K: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    K.forEach(([a, b], i) => { const [c, f] = K[(i + 1) % 4]; m.quad(e(a, b, -0.3), e(c, f, -0.3), e(c, f, 1.55), e(a, b, 1.55), '#2f4a3a', [(a + c) / 2, 0, (b + f) / 2]); }); m.quad(e(-1, -1, 1.55), e(1, -1, 1.55), e(1, 1, 1.55), e(-1, 1, 1.55), '#2f4a3a', [0, 1, 0]); } });
  m.con(MAT.hoja, () => { for (let i = 0; i < 16; i++) { const t = azar(i * 4.1), a = 0.35 + 1.5 * azar(i * 2.9), x = -56.7 + 3.9 * t - 0.9125 * a, z = 70.3 + 8.7 * t + 0.409 * a, r = 0.13 + 0.13 * azar(i * 6.7); arbusto(m, x, suelo(x, z) + r * 0.45, z, r, ['#6d7a45', '#8a8a55', '#9c8f63']); } });
}
