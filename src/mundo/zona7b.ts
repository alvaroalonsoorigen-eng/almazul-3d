/** Zona 7, segunda parte: casetas de 14319 y 13295. Leído en las fotos del Catastro (otoño de 2017). */
import { barra } from './carpinteria';
import { azar } from '../datos';
import { MAT, matiz, type Malla } from './malla';
import type { Pared } from './pared';
import { Cara } from './plazadetalle';

export function zona7b(id: string, d: Malla, P: Pared, g: (s: number) => number) {
  // Caseta enfoscada junto a la ruina de la puerta verde: barrotes del ventanuco y losas toscas ante la puerta.
  if (id === '1431905WM7013S_part1' && P.nz > 0.9 && P.L > 8) {
    const s = P.L - 5.54, y = g(s);
    d.con(MAT.metal, () => { for (const k of [-0.13, 0, 0.13]) barra(d, P, s + k, y + 0.95, y + 1.95, -0.06, 0.009, '#3b3733'); });
    d.con(MAT.piedra, () => [[3.2, 0.75, 0.3], [4.02, 0.85, 0.42], [4.85, 0.7, 0.28], [5.5, 0.55, 0.34]].forEach(([c, w, f], k) => { const q = P.L - c, G = g(q); P.caja(d, q - w / 2, q + w / 2, G - 0.25, G + 0.05 + 0.025 * azar(k), 0.02, f + 0.12, matiz('#a99a86', azar(k * 3), 0.08).getStyle()); }));
  }
  // Caseta de piedra de las Eras: dintel de madera sobre la puerta.
  if (id === '1329503WM7012N_part1' && P.nx > 0.9) { const C = new Cara(P, g(P.L - 3.7)); d.con(MAT.madera, () => C.caja(d, 3.05, 4.3, 1.67, 1.83, -0.02, 0.05, '#7d6650')); }
}
