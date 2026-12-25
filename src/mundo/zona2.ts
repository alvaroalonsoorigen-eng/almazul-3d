/** Zona 2 del repaso final (manzanas 13317, 12294, 13319, 11305, 14302 y 11304): lo que las fichas no saben decir.
 *  Leído en Street View (abril de 2024) y en las fotos del Catastro. u es la distancia a la esquina izquierda vista desde la calle. */
import { azar } from '../datos';
import { bajante, type Hueco } from './carpinteria';
import { barra } from './casas';
import { type Malla, MAT, matiz } from './malla';
import { Pared } from './pared';

type Obra = { g: (s: number) => number; ale: number; vuelo: number; segs: [number, number, number, number][]; cortes: Hueco[]; alto: (x: number, z: number) => number };
type Pieza = (m: Malla, d: Malla, P: Pared, o: Obra) => void;
type Alto = (s: number) => number;

/** Tejados de un agua vistos en Street View: mismo significado que UN_AGUA en edificios.ts. */
export const AGUAS2: Record<string, { tx: number; tz: number; centro: number; semi: number; en: [number, number]; bajo: number; sube: number } | undefined> = {
  '1331702WM7013S_part2': { tx: 0.78, tz: -0.627, centro: 157.4, semi: 4.4, en: [74.2, -159.4], bajo: 3.1, sube: 1.3 },
  '1331708WM7013S_part3': { tx: 0.618, tz: -0.786, centro: 163.6, semi: 5.4, en: [65, -149], bajo: 3.3, sube: 2.6 },
  '1331708WM7013S_part5': { tx: -0.882, tz: -0.472, centro: 12.7, semi: 8.6, en: [71, -137.5], bajo: 3.75, sube: 3.0 },
  '1331704WM7013S_part1': { tx: -0.882, tz: -0.472, centro: 12.7, semi: 8.6, en: [71, -137.5], bajo: 3.75, sube: 3.0 },
  '1331901WM7013S_part1': { tx: 0.495, tz: 0.869, centro: -122.3, semi: 5.1, en: [41.4, -163.4], bajo: 2.35, sube: 1.05 },
  '1331902WM7013S_part3': { tx: -0.552, tz: -0.834, centro: 119.9, semi: 11.5, en: [36.3, -153.4], bajo: 3.75, sube: 0.7 },
};

const esPared = (P: Pared, ax: number, az: number, bx: number, bz: number) => { const [ex, , ez] = P.en(P.L, 0, 0), c = (x: number, z: number, X: number, Z: number) => Math.hypot(x - X, z - Z) < 0.35; return (c(P.x, P.z, ax, az) && c(ex, ez, bx, bz)) || (c(P.x, P.z, bx, bz) && c(ex, ez, ax, az)); };

/** Segundo acabado sobre un paño, sin tapar los huecos: zócalo de otra piedra, faja, adobe a la vista. */
function capa(m: Malla, P: Pared, o: Obra, y0: Alto, y1: Alto, tipo: number, c: string, s0 = 0, s1 = P.L, dd = 0.012) {
  const xs = [s0, s1]; for (const h of o.cortes) for (const v of [h.a, h.b]) if (v > s0 && v < s1) xs.push(v);
  const n = Math.max(1, Math.round((s1 - s0) / 0.7)); for (let i = 1; i < n; i++) xs.push(s0 + ((s1 - s0) * i) / n);
  xs.sort((a, b) => a - b); const antes = m.marco, g0 = o.g(0.2) + 0.1, g1 = o.g(P.L - 0.2) + 0.1;
  m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L: P.L, g: g0, g1 };
  const pinta = (a: number, b: number, ya: number, yb: number, Ya: number, Yb: number) => { if (Ya > ya + 1e-3 || Yb > yb + 1e-3) m.quad(P.en(a, ya, dd), P.en(b, yb, dd), P.en(b, Math.max(yb, Yb), dd), P.en(a, Math.max(ya, Ya), dd), c, [P.nx, 0, P.nz]); };
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], b = xs[i + 1]; if (b - a < 1e-3) continue; let ya = y0(a), yb = y0(b); const Ya = y1(a), Yb = y1(b), k = (a + b) / 2;
    for (const h of o.cortes.filter((q) => k > q.a && k < q.b).sort((p, q) => p.y0 - q.y0)) { pinta(a, b, ya, yb, Math.min(h.y0, Ya), Math.min(h.y0, Yb)); ya = Math.max(ya, Math.min(h.y1, Ya)); yb = Math.max(yb, Math.min(h.y1, Yb)); }
    pinta(a, b, ya, yb, Ya, Yb);
  }
  m.marco = antes;
}
const pie = (o: Obra): Alto => (s) => o.g(s) - 0.6;
/** Borde de arriba de una fábrica vieja: ondula poco y siempre igual. */
const roto = (o: Obra, h: number, k = 0.09, q = 0): Alto => (s) => o.g(s) + h + k * (Math.sin(s * 1.9 + q) + 0.6 * Math.sin(s * 4.3 + q * 2));
const tejas = (P: Pared, o: Obra, baja = 0): Alto => (s) => { const [x, , z] = P.en(s, 0, 0); return o.alto(x, z) - baja; };

function canal(d: Malla, P: Pared, o: Obra, c: string, us: number[]) {
  const ye = o.ale - 0.32 * o.vuelo - 0.16, v = o.vuelo;
  d.con(MAT.metal, () => P.caja(d, 0.03, P.L - 0.03, ye, ye + 0.11, v + 0.01, v + 0.12, c));
  for (const u of us) { const s = P.L - u; bajante(d, P, s, o.g(s) + 0.06, ye - 0.3, c); d.con(MAT.plastico, () => barra(d, P, [u, 0.065, ye - 0.33], [u, v + 0.06, ye + 0.03], 0.042, c)); }
}

const GRIS = '#9b9ba6', TUBO = '#cfcfca';
/** Boquete sin carpinteria en un muro viejo: fondo oscuro y, si se pide, el churrete de debajo. */
function boquete(d: Malla, P: Pared, o: Obra, u: number, w: number, a: number, b: number, c = '#231b16', chorro = '') {
  const s = P.L - u, g = o.g(s), r = [[-0.5, 0.05], [-0.1, 0], [0.42, 0.03], [0.5, 0.45], [0.44, 0.97], [0.05, 1], [-0.46, 0.94], [-0.52, 0.5]].map(([x, y]) => P.en(s + x * w, g + a + (b - a) * y, 0.03));
  d.con(MAT.enfoscado, () => { for (let k = 1; k + 1 < r.length; k++) d.tri(r[0], r[k], r[k + 1], c, [P.nx, 0, P.nz]); if (chorro) d.quad(P.en(s - w * 0.4, g + a - 0.75, 0.018), P.en(s + w * 0.35, g + a - 0.75, 0.018), P.en(s + w * 0.5, g + a, 0.018), P.en(s - w * 0.5, g + a, 0.018), chorro, [P.nx, 0, P.nz]); });
}
/** Hospital 32 (1331707): piedra gris irregular, esquinas y faja grises, canalón, bajantes y banco de tronco. */
const hospital32: Pieza = (m, d, P, o) => {
  const calle = esPared(P, 43.1, -151.2, 34.7, -141.6), frente = esPared(P, 34.7, -141.6, 40.7, -136.3), norte = esPared(P, 49.4, -145.5, 43.1, -151.2);
  if (!calle && !frente && !norte) return;
  // En la fachada, la piedra sube hasta el balcón en la mitad de la puerta (foto del Catastro).
  const sube: Alto = (s) => o.g(s) + (frente && P.L - s > 4.45 ? 2.78 : 1.6);
  if (frente) { capa(m, P, o, pie(o), sube, 6, '#8d8a87', 0, P.L - 4.46, 0.008); capa(m, P, o, pie(o), (s) => o.g(s) + 1.6, 6, '#8d8a87', P.L - 4.46, P.L, 0.008); }
  else capa(m, P, o, pie(o), sube, 6, '#8d8a87');
  d.con(MAT.enfoscado, () => {
    for (const [a, b] of [[0, 0.24], [P.L - 0.24, P.L]]) P.caja(d, a, b, o.g((a + b) / 2) + (frente && a === 0 ? 2.8 : 1.62), o.ale - 0.02, -0.01, 0.022, GRIS);
    if (calle) P.caja(d, 0.24, P.L - 0.24, o.ale - 0.36, o.ale - 0.02, -0.01, 0.02, GRIS);
  });
  if (calle) {
    canal(d, P, o, TUBO, [P.L - 0.95]);
    // Banco: medio tronco sobre dos tacos.
    const a = P.L - 3.98, b = P.L - 1.95, g = Math.max(o.g(P.L - a), o.g(P.L - b));
    d.con(MAT.madera, () => { P.caja(d, P.L - b, P.L - a, g + 0.36, g + 0.5, 0.12, 0.44, '#6d4433'); for (const u of [a + 0.18, b - 0.3]) P.caja(d, P.L - u - 0.18, P.L - u, g - 0.2, g + 0.36, 0.16, 0.4, '#8b7f70'); });
  }
  if (frente) canal(d, P, o, TUBO, [P.L - 0.42]);
  if (norte) canal(d, P, o, TUBO, [0.35, P.L - 0.3]);
};

/** Hospital 34 (1331708), a la calle: enfoscado de barro pardo arriba y piedra roja abajo. */
const pajar34: Pieza = (m, d, P, o) => { if (esPared(P, 54.1, -158.3, 46.3, -152.4)) { const s = Math.hypot(P.x - 46.3, P.z + 152.4) < 0.4 ? 0.14 : P.L - 0.14; bajante(d, P, s, o.g(s) + 0.06, o.ale - 0.34, '#d6d3cc'); }
  if (esPared(P, 58.8, -161.9, 54.1, -158.3) || esPared(P, 54.1, -158.3, 46.3, -152.4)) capa(m, P, o, pie(o), roto(o, 1.15, 0.1), 2, '#94735f'); };
/** Lados de 1331708 y 1331704 a la huerta de la calle Real: ladrillo macizo sobre mampostería. */
const huerta: Pieza = (m, _d, P, o) => {
  if (esPared(P, 69.1, -153.8, 65.4, -150.2)) capa(m, P, o, pie(o), roto(o, 2.75, 0.05, 1), 2, '#c4a793');
  else if (esPared(P, 66.7, -142.2, 70.1, -139.8) || esPared(P, 63.6, -144.4, 66.7, -142.2) || esPared(P, 57.8, -149.4, 63.6, -144.4)) capa(m, P, o, pie(o), roto(o, 1.95, 0.11, 2), 2, '#b08a70');
};
/** Hospital 36 (1331702): zócalo de mampostería clara, costado de adobe sobre piedra y sillar por escalón. */
const casa36: Pieza = (m, d, P, o) => {
  if (esPared(P, 65.5, -169.6, 57.3, -163.5)) {
    capa(m, P, o, pie(o), roto(o, 1.02, 0.05), 2, '#b3a797');
    const s = P.L - 2.88, g = o.g(s); d.con(MAT.piedra, () => { P.caja(d, s - 0.62, s + 0.62, g - 0.4, g + 0.46, 0, 0.5, '#a39c90', false); P.caja(d, s - 1.35, s - 0.63, g - 0.4, g + 0.2, 0, 0.42, '#998f82', false); });
    // Hueco alto y estrecho, sin ventana, con su cerco liso.
    { const u = 7.95, q = P.L - u, b = o.g(q); d.con(MAT.enfoscado, () => P.caja(d, q - 0.33, q + 0.33, b + 1.3, b + 3.02, 0, 0.022, '#b99a80')); boquete(d, P, o, u, 0.42, 1.42, 2.95, '#3d2e26', '#a5714f'); }
  } else if (esPared(P, 65.5, -169.6, 68.6, -165.7) || esPared(P, 68.6, -165.7, 73.7, -159.4)) {
    capa(m, P, o, pie(o), tejas(P, o, 0.02), 47, '#c79c86'); capa(m, P, o, pie(o), roto(o, 1.35, 0.14, 1), 2, '#c0a08c', 0, P.L, 0.022);
  }
};
/** Hospital 27 (1331901): pie de piedra y jambas de ladrillo en la puerta. */
const caseta27: Pieza = (m, d, P, o) => {
  const frente = esPared(P, 37, -161.9, 44.9, -166.4), fin = esPared(P, 44.9, -166.4, 43.1, -170.7); if (!frente && !fin) return;
  capa(m, P, o, pie(o), roto(o, fin ? 1.0 : 0.5, 0.12, 3), 2, '#b98a68');
  if (frente) { boquete(d, P, o, 1.1, 0.34, 1.75, 2.45); boquete(d, P, o, 6.1, 0.42, 2.3, 2.62, '#2a1f18', '#b5653f'); }
  if (frente) { const h = o.cortes.find((q) => q.y1 - q.y0 > 1.6); if (h) d.con(MAT.piedra, () => { for (const v of [0, 1]) for (let k = 0; k < 16; k++) { const w = k % 2 ? 0.13 : 0.24, a = v ? h.b : h.a - w, y = h.y0 + k * 0.078; P.caja(d, a, a + w, y + 0.005, y + 0.072, 0, 0.026, matiz('#a3543d', azar(k * 7 + v), 0.12)); } }); }
};
/** Soledad 10 (1229406): escalera de tres peldaños con pasamanos ante la puerta. */
const soledad10: Pieza = (_m, d, P, o) => {
  if (!esPared(P, -36.5, 35, -39.2, 24.6)) return;
  const u = 4.63, g = o.g(P.L - u), c = '#a49a8b';
  d.con(MAT.hormigon, () => { for (let k = 0; k < 3; k++) { const w = 0.72 + k * 0.3; P.caja(d, P.L - u - w, P.L - u + w, g - 0.4, g + 0.46 - k * 0.155, 0, 0.75 + k * 0.3, matiz(c, k / 3, 0.06), false); } });
  d.con(MAT.metal, () => { barra(d, P, [u - 0.75, 0.07, g + 1.35], [u - 1.75, 0.07, g + 0.92], 0.02, '#6a4a3a'); for (const [a, y] of [[0.8, 1.33], [1.7, 0.94]]) barra(d, P, [u - a, 0.0, g + y], [u - a, 0.07, g + y], 0.014, '#6a4a3a'); });
  d.con(MAT.metal, () => { P.caja(d, P.L - 5.75, P.L - 5.4, g + 0.95, g + 1.4, 0, 0.05, '#8d8a80'); P.caja(d, P.L - 1.1, P.L - 0.72, g + 2.35, g + 2.85, 0, 0.14, '#d8d6cf'); });
  const p = (v: number, q: number): [number, number] => { const w = P.en(P.L - v, 0, q); return [w[0], w[2]]; };
  o.segs.push([...p(u - 0.72, 0), ...p(u - 0.72, 0.75)], [...p(u - 0.72, 0.75), ...p(u + 0.72, 0.75)], [...p(u + 0.72, 0.75), ...p(u + 0.72, 0)]);
};
/** Camino de la Soledad 14 (1229408): zócalo de piedra gris a la calle y rosado en el hastial. */
const soledad14: Pieza = (m, _d, P, o) => {
  if (esPared(P, -15.7, 67.7, -21.8, 51)) capa(m, P, o, pie(o), (s) => o.g(s) + 1.02, 6, '#837b72');
  else if (esPared(P, -23.8, 69.5, -15.7, 67.7)) capa(m, P, o, pie(o), (s) => o.g(s) + 1.02, 3, '#ab7276');
};
/** Hospital 21 (1331904): hastial al solar. Pie de piedra y barro sin revoco, boquete con cerco claro y chorretones rojizos en los cantos. */
const hastial21: Pieza = (m, d, P, o) => {
  if (!esPared(P, 14.3, -151.2, 21.2, -143.6)) return;
  capa(m, P, o, pie(o), roto(o, 0.62, 0.17, 2), 2, '#b08a70');
  const s = P.L - 7.2, g = o.g(s); d.con(MAT.enfoscado, () => P.caja(d, s - 0.27, s + 0.27, g + 1.2, g + 1.78, 0, 0.022, '#c9b8a2')); boquete(d, P, o, 7.2, 0.28, 1.28, 1.7);
};
/** Soledad 6 (1229404) y la tapia alta que sigue a su izquierda: puerta vieja de tablas en alto, dintel de madera y pilar de piedra. */
const soledad6: Pieza = (_m, d, P) => {
  if (!esPared(P, -54.5, 1.9, -59.8, -8.8)) return;
  const L = Math.hypot(2.5, 5.3), T = new Pared(-54.5, 1.9, 2.5 / L, 5.3 / L, L), g = -3.42, a = 2.1, b = 3.35, y0 = g + 0.42, y1 = g + 2.35, F = 0.25;
  d.con(MAT.piedra, () => {
    T.caja(d, a - 0.35, b + 0.3, g - 0.5, y0, F, F + 0.16, '#a87860'); T.caja(d, a - 0.5, b + 0.2, g - 0.5, g + 0.2, F + 0.16, F + 0.42, '#9c705a');
    T.caja(d, a - 0.2, a, y0, y1, F, F + 0.08, '#b5846a'); T.caja(d, b, b + 0.18, y0, y1, F, F + 0.08, '#a97a62');
  });
  d.con(MAT.madera, () => {
    T.caja(d, a - 0.42, b + 0.5, y1 + 0.02, y1 + 0.24, F, F + 0.11, '#8f7d68'); T.caja(d, a, b, y1 - 0.09, y1 + 0.02, F, F + 0.07, '#8a7258');
    const n = 8; for (let i = 0; i < n; i++) T.caja(d, a + ((b - a) * i) / n + 0.006, a + ((b - a) * (i + 1)) / n - 0.006, y0 + 0.02, y1 - 0.1, F, F + 0.04 + 0.006 * (i % 2), matiz('#5a4531', azar(i * 5 + 1), 0.16));
  });
};
/** Colmenas 3 (1130503): el costado norte no esta encalado, es un revoco pardo a pegotes. */
const colmenas3: Pieza = (m, _d, P, o) => { if (esPared(P, -115, -112.2, -123, -109.4)) capa(m, P, o, pie(o), tejas(P, o, 0.02), 67, '#a0958a'); };
/** Consultorio (1229414): canalon y bajante marrones a la carretera. */
const consultorio: Pieza = (_m, d, P, o) => { if (esPared(P, -111.3, -32.9, -109.9, -20.2)) canal(d, P, o, '#4a3a33', [P.L - 0.14]); };

const OBRAS: Record<string, Pieza | undefined> = {
  '1331707WM7013S_part1': hospital32, '1331708WM7013S_part1': pajar34, '1331708WM7013S_part2': pajar34, '1331708WM7013S_part3': huerta, '1331708WM7013S_part4': huerta, '1331708WM7013S_part5': huerta, '1331704WM7013S_part1': huerta,
  '1331702WM7013S_part1': casa36, '1331702WM7013S_part2': casa36, '1331901WM7013S_part1': caseta27, '1229406WM7012N_part1': soledad10, '1229408WM7012N_part1': soledad14, '1331904WM7013S_part1': hastial21, '1229404WM7012N_part1': soledad6, '1130503WM7013S_part2': colmenas3, '1229414WM7018S_part1': consultorio,
};
export function zona2(id: string, m: Malla, d: Malla, P: Pared, o: Obra) { OBRAS[id]?.(m, d, P, o); }
