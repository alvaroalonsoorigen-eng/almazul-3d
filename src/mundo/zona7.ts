/** Zona 7: San Pedro bajo, Carralgarbe y las cochiqueras de poniente. Leído en Street View (abril de 2024) y en las fotos del Catastro (otoño de 2017).
 *  `s` va de izquierda a derecha visto desde la calle; las alturas salen de cruzar la foto con el alero del modelo. */
import { azar } from '../datos';
import { bajante, teja } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { prisma } from './piezas';
import { cable, Cara } from './plazadetalle';

type Suelo = (x: number, z: number) => number;
const LADRILLO = ['#aa6a4e', '#a06047', '#b17355', '#985b45'];

/** Hiladas de ladrillo a ras de muro, con el canto dentado. `hacia`: lado por el que asoman las llaves. */
function machon(d: Malla, C: Cara, a: number, b: number, y0: number, y1: number, llave: number, hacia: 1 | -1, sem: number) {
  d.con(MAT.enfoscado, () => C.caja(d, a, b, y0, y1, -0.02, 0.008, '#b08a6c'));
  d.con(MAT.piedra, () => { for (let k = 0, y = y0; y + 0.055 < y1; k++, y += 0.068) {
    const l = k % 4 < 2 ? llave : 0;
    C.caja(d, a - (hacia < 0 ? l : 0) + 0.004, b + (hacia > 0 ? l : 0) - 0.004, y, y + 0.055, -0.02, 0.016 + 0.004 * azar(sem + k), matiz(LADRILLO[k % 4], azar(sem * 3 + k), 0.06).getStyle());
  } });
}
/** Hueco cegado: relleno algo distinto del muro y, si lo hay, su cargadero de madera. */
function cegado(d: Malla, C: Cara, a: number, b: number, y0: number, y1: number, c: string, dintel = 0) {
  d.con(MAT.enfoscado, () => C.plano(d, a, b, y0, y1, 0.012, c));
  if (dintel) d.con(MAT.madera, () => C.caja(d, a - dintel, b + dintel, y1, y1 + 0.11, -0.02, 0.03, '#6b503c'));
}

export function zona7(id: string, d: Malla, P: Pared, g: (s: number) => number, ale: number) {
  if (id < '13301' || id > '14310') return;
  const L = P.L, C = (s: number) => new Cara(P, g(L - s));
  // San Pedro, costado de Carralgarbe 22: bajante, cable, alero del cuerpo bajo y revoco picado de la esquina.
  if (id === '1330701WM7013S_part2' && L > 15) {
    bajante(d, P, L - 4.64, g(L - 4.64) + 0.02, g(L - 4.64) + 5.5, '#d2c7a0');
    const K = C(0), y = (s: number, h: number): [number, number] => [s, g(L - s) + h - K.g];
    cable(d, K, [y(0.04, 4), y(1.4, 3.9), y(4.5, 3.75), y(8, 3.8), y(12, 3.85), y(L - 0.05, 3.9)], 7, 0.009, 0.02);
    const Y = g(L - 6.7) + 5.72;
    d.con(MAT.barro, () => { for (let s = 4.75, k = 0; s < 8.75; s += 0.2, k++) teja(d, P.en(L - s, Y - 0.09, 0.26 + 0.03 * azar(k)), P.en(L - s, Y + 0.04, -0.03), 0.095, matiz('#8f7258', azar(k * 3.1), 0.12)); });
    d.con(MAT.enfoscado, () => { P.caja(d, L - 8.8, L - 4.68, Y - 0.13, Y - 0.06, -0.02, 0.17, '#c9b88f'); C(1).poli(d, [[0.03, 0.86], [1.75, 0.86], [1.95, 1.3], [1.5, 1.75], [1.1, 1.6], [0.7, 1.7], [0.45, 1.25], [0.03, 1.4]], 0.012, '#b3a58d'); });
  }
  // Trasera de Carralgarbe: dos huecos cegados de adobe a la calle San Pedro.
  if (id === '1330702WM7013S_part1' && P.nx > 0.8 && L > 8) { const K = C(6.7); cegado(d, K, 6.2, 7.2, 1.3, 2.9, '#6d4a39', 0.12); const t = Math.min(4.2, ale - K.g - 0.35); cegado(d, K, 6.85, 7.25, t - 0.6, t, '#7a5442'); }
  // Cochera de Carralgarbe: machones de ladrillo hueco en la esquina y junto al portón.
  if (id === '1330708WM7012N_part1') {
    if (P.nx < -0.5 && P.nz < -0.5) { const a = C(L - 0.1), b = C(0.15); machon(d, a, L - 0.2, L, -0.15, ale - a.g - 0.12, 0, -1, 5); machon(d, b, 0.1, 0.28, -0.15, ale - b.g - 0.12, 0.08, -1, 9); }
    if (P.nx < -0.9 && Math.abs(P.z + 19.3) < 0.3) { const a = C(0.1); machon(d, a, 0, 0.14, -0.15, ale - a.g - 0.12, 0.11, 1, 5); }
  }
  // Cochiquera larga: dos huecos cegados a la izquierda de la puerta blanca.
  if (id === '1430904WM7013S_part1' && P.nx > 0.9 && L > 8) {
    const K = C(4.3), t = Math.min(1.9, ale - K.g - 0.3);
    machon(d, K, 3.86, 4.24, t - 1, t, 0, 1, 13); cegado(d, K, 4.36, 4.72, t - 1, t, '#c39b76');
    d.con(MAT.madera, () => C(4.3).caja(d, 3.76, 4.84, t, t + 0.1, -0.02, 0.03, '#705540'));
  }
}

/** Tejadillo sobre la puerta de la tapia de la Soledad 9, con sus dos machones y el dintel. */
export function zona7Suelo(suelo: Suelo, m: Malla) {
  const a = [-19.8, -28.2], b = [-21.9, -17.9], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]], q = 2.55;
  const en = (s: number, v: number, y: number): V3 => [a[0] + u[0] * s + n[0] * v, y, a[1] + u[1] * s + n[1] * v], G = suelo(a[0] + u[0] * q, a[1] + u[1] * q);
  const caja = (s: number, w: number, y0: number, y1: number, g: number, c: string) => prisma(m, a[0] + u[0] * s, a[1] + u[1] * s, u[0], u[1], w, g, y0, y1, c);
  m.con(MAT.enfoscado, () => { for (const s of [q - 0.6, q + 0.6]) caja(s, 0.26, G - 0.3, G + 2.06, 0.56, '#a08466'); });
  m.con(MAT.madera, () => caja(q, 1.5, G + 2.06, G + 2.17, 0.6, '#7a6450'));
  m.con(MAT.enfoscado, () => caja(q, 1.46, G + 2.17, G + 2.26, 0.5, '#94765c')); // asiento de las tejas
  m.con(MAT.barro, () => { for (let s = q - 0.7, k = 0; s < q + 0.75; s += 0.19, k++) for (const v of [1, -1]) teja(m, en(s, 0.44 * v, G + 2.18), en(s, 0.02 * v, G + 2.36), 0.095, matiz('#977a62', azar(k + v), 0.12)); for (let s = q - 0.75; s < q + 0.6; s += 0.36) teja(m, en(s, 0, G + 2.36), en(s + 0.42, 0, G + 2.35), 0.1, '#8c705a', 5); });
}
