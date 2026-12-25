/** Zona 1, segunda parte: bajantes y tubos de humo que se ven en las fotos del Catastro. u: metros desde la izquierda, vista la pared desde fuera. */
import { bajante } from './carpinteria';
import { MAT, type Malla } from './malla';
import type { Pared } from './pared';
import { prisma } from './piezas';

/** Largo de la pared, y bajantes: sitio, color y arranque sobre la calle. */
const BAJANTES: Record<string, [number, [number, string, number][]] | undefined> = {
  '1329910WM7012N_part2': [9.23, [[4.25, '#6b5443', 0.05], [8.3, '#6b5443', 0.05]]],
  '1329904WM7012N_part1': [9.98, [[9.8, '#2f2c2a', 3.35]]],
  '1330405WM7013S_part2': [7.03, [[0.16, '#d9d7d0', 0.05]]],
};
/** Tubos de humo junto a la fachada: largo de la pared y sitio. */
const TUBOS: Record<string, [number, number] | undefined> = { '1329901WM7012N_part1': [8.17, 7.5] };

export function zona1b(id: string, d: Malla, P: Pared, suelo: (x: number, z: number) => number, ale: number, techo: (x: number, z: number) => number) {
  const b = BAJANTES[id], t = TUBOS[id];
  if (b && Math.abs(P.L - b[0]) < 0.06) for (const [u, c, y] of b[1]) { const [x, , z] = P.en(P.L - u, 0, 0.6); bajante(d, P, P.L - u, suelo(x, z) + y, ale - 0.12, c); }
  if (t && Math.abs(P.L - t[0]) < 0.06) { const [x, , z] = P.en(P.L - t[1], 0, -0.55), y = techo(x, z); d.con(MAT.metal, () => { prisma(d, x, z, P.ux, P.uz, 0.18, 0.18, y - 0.25, y + 1.0, '#a9aaa6'); prisma(d, x, z, P.ux, P.uz, 0.3, 0.3, y + 1.03, y + 1.1, '#8f908c'); }); }
}
