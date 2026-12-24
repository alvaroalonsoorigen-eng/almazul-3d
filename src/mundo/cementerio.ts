/** Sepulturas y paseos del cementerio, sobre las filas que se ven en la foto aérea del IGN. Son genéricas y no llevan nombres; las alturas son estimadas.
 *  La tapia va en scripts/muros.json y la caseta en scripts/street_view.json. */
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import type { Segmento } from './edificios';

/** Filas: x, z de la primera, cuántas, y si son claras (1) u oscuras (0). Avanzan hacia el sur cada 1,28 m. */
const FILAS: [number, number, number, number][] = [
  [83.2, 374.2, 10, 0], [86, 374.8, 10, 0], [88.7, 375.6, 9, 0], [91.4, 380, 6, 0], [94.2, 378.2, 7, 1], [97, 383, 4, 1],
  [109.4, 363.7, 5, 0], [107.6, 371.6, 5, 0], [105.7, 379.8, 9, 0], [112, 371.6, 5, 1], [110.4, 381, 8, 0], [98.4, 361.6, 1, 0], [98.6, 365, 1, 0], [100.6, 365.4, 1, 0], [100, 368.6, 1, 0],
];
const PASEOS: [number, number][][] = [[[79.4, 361.5], [82, 362], [80.6, 373], [79.6, 380.6], [75.4, 379.8]], [[111.6, 361.6], [113.4, 362], [107.8, 391.6], [106, 391.2]], [[104.2, 375.6], [113, 377.6], [112.7, 379], [103.9, 377]]];
export function cementerio(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  const u = [0.975, 0.223];
  m.con(MAT.hormigon, () => { for (const p of PASEOS) for (let k = 1; k + 1 < p.length; k++) {
    // Se parte en trozos cortos para que siga el terreno.
    const [a, b, c] = [p[0], p[k], p[k + 1]], n = 8, q = (i: number, j: number): V3 => { const s = i / n, t = j / n, x = a[0] + (b[0] - a[0]) * s + (c[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * s + (c[1] - a[1]) * t; return [x, suelo(x, z) + 0.05, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { m.tri(q(i, j), q(i + 1, j), q(i, j + 1), '#b9aea0', [0, 1, 0]); if (i + j < n - 1) m.tri(q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), '#b9aea0', [0, 1, 0]); }
  } });
  m.con(MAT.piedra, () => { for (const [x0, z0, n, claro] of FILAS) for (let k = 0; k < n; k++) {
    const x = x0 - u[1] * k * 1.28, z = z0 + u[0] * k * 1.28, r = azar(x * 7 + z), P = new Pared(x - u[0], z - u[1], u[0], u[1], 2);
    // Cada losa apoya en su propio suelo: el pie baja hasta el punto más bajo de su base y la tapa sale del más alto.
    const ys = [0, 0.5, 1, 1.5, 2].flatMap((s) => [-0.45, 0, 0.45].map((e) => { const q = P.en(s, 0, e); return suelo(q[0], q[2]); })), lo = Math.min(...ys), g = Math.max(...ys);
    const c = matiz(claro ? '#d8d4cb' : ['#6f6d6e', '#837f7c', '#5f5d60'][Math.floor(r * 3)], r, 0.06).getStyle();
    P.caja(m, 0, 2, lo - 0.15, g + 0.3 + r * 0.1, -0.45, 0.45, c, false); P.caja(m, 0, 0.14, g + 0.2, g + 0.85 + r * 0.2, -0.4, 0.4, c, false);
    segs.push([x - u[0], z - u[1], x + u[0], z + u[1]]);
  } });
}
