/** Almazul, manzana 12317: volúmenes y remates vistos en las fotos del Catastro y en Street View (abril de 2024) que la ficha no recoge.
 *  Sitios sacados de la foto corrigiendo la perspectiva y del Catastro; fondos y tamaños pequeños, estimados. */
import type { Datos } from '../datos';
import { alero, type Segmento } from './edificios';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const pared = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return new Pared(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L); };

export function zona9(d: Datos, suelo: Suelo, m: Malla, segs: Segmento[]) {
  const alto = (id: string) => { const e = d.edificios.find((q) => q.id === id); return e ? e.h1 + alero(e) : null; };
  /** Chimenea de obra a escuadra con la casa. `sube`: lo que asoma sobre el alero. */
  const chimenea = (id: string, x: number, z: number, u: P2, w: number, f: number, sube: number, c: string, caperuza: string) => {
    const y = alto(id); if (y === null) return;
    const P = pared([x - (u[0] * w) / 2, z - (u[1] * w) / 2], [x + (u[0] * w) / 2, z + (u[1] * w) / 2]);
    m.con(MAT.enfoscado, () => P.caja(m, 0, w, y - 0.8, y + sube, -f / 2, f / 2, c));
    m.con(MAT.barro, () => { P.caja(m, -0.05, w + 0.05, y + sube, y + sube + 0.07, -f / 2 - 0.05, f / 2 + 0.05, caperuza); for (const s of [0.02, w - 0.14]) P.caja(m, s, s + 0.12, y + sube + 0.07, y + sube + 0.27, -f / 2 + 0.03, f / 2 - 0.03, caperuza); P.caja(m, -0.04, w + 0.04, y + sube + 0.27, y + sube + 0.33, -f / 2 - 0.04, f / 2 + 0.04, caperuza); });
  };
  chimenea('1231722WM7013S_part2', -70.9, -71.3, [0.467, 0.884], 0.62, 0.55, 2.1, '#b3a58c', '#4a4540');
  chimenea('1231715WM7013S_part1', -57.7, -97.65, [0.726, -0.688], 1.15, 0.7, 1.5, '#b9ab98', '#9a5a42');
  chimenea('1231737WM7013S_part2', -61.75, -171.6, [0.2, 0.98], 0.75, 0.55, 1.6, '#c98a7d', '#9a5a42');
  chimenea('1231736WM7013S_part1', -56.8, -160.6, [0.4, 0.917], 0.8, 0.5, 1.5, '#a89a88', '#6e6258');

  // Castillo 5: portal verde que sale de la fachada, con puerta metálica de dos hojas y jamba de losa gris (foto del Catastro).
  { const P = pared([-62.3, -91.9], [-68.9, -85.6]), a = P.L - 3.4, b = P.L - 1.35, F = 0.5, en = (s: number) => { const [x, , z] = P.en(s, 0, F + 0.3); return suelo(x, z) + 0.17; }, g = Math.min(en(a), en(b)), g1 = Math.max(en(a), en(b)), top = g1 + 3.4, V = '#b4cf86', M = '#a3a8ab';
    m.con(MAT.enfoscado, () => { P.caja(m, a, b, g - 0.4, top, -0.05, F, V); });
    m.con(MAT.piedra, () => { P.caja(m, a - 0.03, b + 0.03, top, top + 0.06, -0.02, F + 0.04, '#8d8a84'); for (let k = 0; k < 11; k++) { const w = k % 2 ? 0.3 : 0.42, y = g1 + k * 0.2; P.caja(m, a - 0.01, a + w, y - (k ? 0 : 0.3), y + 0.19, F, F + 0.03, matiz('#84878a', (k * 0.37) % 1, 0.1)); } });
    const p0 = a + 0.48, p1 = b - 0.42; m.con(MAT.metal, () => { P.caja(m, p0 - 0.05, p1 + 0.05, g1 + 0.02, g1 + 2.22, F, F + 0.03, '#8b9094'); for (const [q, r] of [[p0, (p0 + p1) / 2 - 0.006], [(p0 + p1) / 2 + 0.006, p1]]) { P.caja(m, q, r, g1 + 0.05, g1 + 2.17, F + 0.03, F + 0.05, M); for (let s = q + 0.08; s < r - 0.05; s += 0.11) P.caja(m, s, s + 0.03, g1 + 0.12, g1 + 2.1, F + 0.05, F + 0.06, '#b5babd'); } P.caja(m, (p0 + p1) / 2 + 0.05, (p0 + p1) / 2 + 0.08, g1 + 0.95, g1 + 1.12, F + 0.06, F + 0.09, '#3c3f42'); });
    m.con(MAT.piedra, () => P.caja(m, p0 - 0.1, p1 + 0.1, g - 0.3, g1 + 0.02, F, F + 0.2, '#8f8d88'));
    // Cadenas de losa gris en las dos esquinas, con piezas desiguales.
    m.con(MAT.piedra, () => { for (const q of [0, 1]) { const s0 = q ? P.L : 0, [x, , z] = P.en(s0, 0, 0.5), y0 = suelo(x, z) + 0.9, fin = (alto('1231718WM7013S_part2') ?? y0 + 3.8) - 0.12; for (let y = y0, k = 0; y < fin; k++) { const h = 0.24 + 0.14 * ((k * 0.61 + q * 0.3) % 1), w = 0.28 + 0.4 * ((k * 0.43 + q * 0.5) % 1), e = Math.min(fin, y + h); P.caja(m, q ? s0 - w : -0.02, q ? s0 + 0.02 : w, y, e - 0.012, -0.02, 0.028, matiz('#84878a', (k * 0.37 + q * 0.2) % 1, 0.12)); y = e; } } });
    const A = P.en(a, 0, 0), B = P.en(a, 0, F), C = P.en(b, 0, F), D = P.en(b, 0, 0); segs.push([A[0], A[2], B[0], B[2]], [B[0], B[2], C[0], C[2]], [C[0], C[2], D[0], D[2]]); }

  // Colmenas 23: muro blanco que baja en curva desde la casa, con su puerta vieja de madera (foto del Catastro).
  { const P = pared([-48.5, -129.2], [-50.65, -128.33]), Q = pared([-50.65, -128.33], [-48.5, -129.2]), y = suelo(-49.6, -127.9), H = (s: number) => 2.25 + 2.7 * Math.pow(Math.max(0, 1 - s / P.L), 1.8), G = 0.3, N = 9, c = '#dfe6ea';
    // La cara de fuera mira a la calle; se elige por la normal, sea cual sea el sentido de la pared.
    const cara = P.nz > 0 ? P : Q, s_ = (s: number) => (cara === P ? s : P.L - s), v = (s: number, h: number, f: number): V3 => cara.en(s_(s), y + h, f), n: V3 = [cara.nx, 0, cara.nz];
    m.con(MAT.enfoscado, () => { for (let k = 0; k < N; k++) { const a = (P.L * k) / N, b = (P.L * (k + 1)) / N; m.quad(v(a, -0.6, 0), v(b, -0.6, 0), v(b, H(b), 0), v(a, H(a), 0), c, n); m.quad(v(a, -0.6, -G), v(b, -0.6, -G), v(b, H(b), -G), v(a, H(a), -G), c, [-n[0], 0, -n[2]]); m.quad(v(a, H(a), 0), v(b, H(b), 0), v(b, H(b), -G), v(a, H(a), -G), '#cdd3d5', [0, 1, 0]); }
      m.quad(v(P.L, -0.6, 0), v(P.L, -0.6, -G), v(P.L, H(P.L), -G), v(P.L, H(P.L), 0), c, [-cara.ux * Math.sign(s_(0) - s_(1)), 0, -cara.uz * Math.sign(s_(0) - s_(1))]); });
    const a = Math.min(s_(0.75), s_(1.65)), b = a + 0.9; m.con(MAT.madera, () => { cara.caja(m, a - 0.07, b + 0.07, y + 0.02, y + 1.97, 0, 0.025, '#8b8478'); for (let k = 0; k < 6; k++) cara.caja(m, a + k * 0.15 + 0.005, a + (k + 1) * 0.15 - 0.005, y + 0.05, y + 1.9, 0.025, 0.045, matiz('#a9a296', (k * 0.61) % 1, 0.16)); for (const h of [0.35, 1.5]) cara.caja(m, a + 0.02, b - 0.02, y + h, y + h + 0.1, 0.045, 0.062, '#948c80'); });
    segs.push([-48.5, -129.2, -50.65, -128.33]); }

  // Solar de Colmenas 19 y 21: postes de madera con alambre junto a la entrada (fotos del Catastro; sitio estimado).
  const cerca = (l: P2[], h: number, c: string, lona?: string) => { for (let k = 0; k < l.length; k++) { const [x, z] = l[k], y = suelo(x, z), r = 0.05, P = pared([x - r, z], [x + r, z]); m.con(MAT.madera, () => P.caja(m, 0, 2 * r, y - 0.3, y + h + ((k * 0.37) % 0.25), -r, r, matiz(c, (k * 0.43) % 1, 0.15))); if (!k) continue; const [a, b] = l[k - 1], ya = suelo(a, b), Q = pared([a, b], [x, z]);
      const v = (t: number, q: number, e: number): V3 => { const p = Q.en(Q.L * t, ya + (y - ya) * t + q, e); return p; };
      if (lona) m.con(MAT.tela, () => { const N = 5, sup = (t: number) => h - 0.12 - 0.22 * Math.sin(Math.PI * t); for (let i = 0; i < N; i++) { const t = i / N, w = (i + 1) / N, o = 0.03 * Math.sin(i * 2.1), q = 0.03 * Math.sin((i + 1) * 2.1); for (const g of [1, -1]) m.quad(v(t, 0.08, o + g * 0.004), v(w, 0.08, q + g * 0.004), v(w, sup(w), q + g * 0.004), v(t, sup(t), o + g * 0.004), lona, [Q.nx * g, 0, Q.nz * g]); } });
      else m.con(MAT.metal, () => { for (const q of [0.5, 0.95, 1.35]) Q.caja(m, 0, Q.L, Math.min(ya, y) + q, Math.min(ya, y) + q + 0.012, -0.006, 0.006, '#77736c'); });
      segs.push([a, b, x, z]); } };
  cerca([[-49.4, -122.2], [-51, -123.6], [-52.4, -125.2], [-53.3, -127]], 1.5, '#6b5a4a');
  // Trasera de Colmenas 40: lona oscura entre postes, a la derecha de la pared de piedra (Street View, 2024).
  cerca([[-64.4, -140.1], [-62.3, -139.3], [-60.2, -138.6]], 1.25, '#6b5a4a', '#23263a');
}
