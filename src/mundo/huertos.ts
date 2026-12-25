/** Huertos pequeños de poniente, leídos en la foto aérea del IGN: bancales de tierra labrada y, solo donde se ven, líneos de hortaliza.
 *  La clase de hortaliza no se distingue: son matas bajas de hoja, sin especie. */
import { alturaFirme, azar, caja, dentro, type Datos } from '../datos';
import { manto } from './calles';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { hojas } from './piezas';

/** Contorno, color de la tierra y dirección de los surcos. */
const BANCALES: { p: number[]; c: string; u: [number, number]; matas?: number[][] }[] = [
  { p: [-131.6, 68.8, -111, 66.4, -110.6, 71.6, -131.2, 74.5], c: '#a08a6e', u: [0.993, -0.116] },
  { p: [-104.8, 54.4, -92.9, 53.4, -92.4, 61.1, -104.3, 66.1], c: '#98796a', u: [0.996, -0.084] },
  { p: [-104.3, 76.4, -91.4, 73.6, -89, 84.5, -103.9, 85.7], c: '#9d8070', u: [0.98, -0.2] },
  { p: [-105.4, 90.5, -91, 88, -96.7, 97.7, -105.3, 99.2], c: '#9d8070', u: [0.985, -0.17] },
  { p: [-105.2, 100.1, -93.8, 98.7, -92.9, 103.5, -105, 105.4], c: '#77654f', u: [0.993, -0.12], matas: [[-105.2, 100.1, -93.8, 98.7, -92.9, 103.5, -105, 105.4]] },
  { p: [-124.5, 123.6, -106.4, 120.8, -105, 132.2, -123.5, 134.6], c: '#a08468', u: [0.99, -0.14], matas: [[-122.6, 125.5, -115.4, 125, -115.4, 129.8, -120.6, 130.7], [-114.4, 126, -106.8, 126, -106.8, 130.7, -113.9, 131.7]] },
  { p: [-94.3, 142.2, -89, 141.8, -88.6, 147, -93.8, 148], c: '#77654f', u: [0.1, 0.995], matas: [[-94.3, 142.2, -89, 141.8, -88.6, 147, -93.8, 148]] },
];
const PASO = 0.85;

/** Recorre los surcos de un bancal y da cada tramo de un metro que cae dentro. */
function surcos(p: number[], [ux, uz]: [number, number], hace: (ax: number, az: number, bx: number, bz: number, n: number) => void) {
  const b = caja(p), cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
  for (let s = -R, n = 0; s < R; s += PASO, n++) for (let t = -R; t < R; t += 1) {
    const ax = cx + ux * t - uz * s, az = cz + uz * t + ux * s, bx = ax + ux, bz = az + uz;
    if ([[ax, az], [bx, bz], [ax - uz * 0.3, az + ux * 0.3], [bx + uz * 0.3, bz - ux * 0.3]].every(([x, z]) => dentro(x, z, p))) hace(ax, az, bx, bz, n);
  }
}

export function huertos(d: Datos, m: Malla) {
  const y = (x: number, z: number) => alturaFirme(d, x, z);
  for (const { p, c, u, matas } of BANCALES) {
    m.con(MAT.tierra, () => {
      manto(m, d, p, [], 0.05, matiz(c, 0.5, 0));
      surcos(p, u, (ax, az, bx, bz, n) => {
        const w = 0.27, nx = -u[1] * w, nz = u[0] * w, P = (x: number, z: number, h: number): V3 => [x, y(x, z) + h, z], col = matiz(c, azar(n * 3.7 + ax), 0.05);
        const A = P(ax, az, 0.17), B = P(bx, bz, 0.17);
        for (const s of [1, -1]) m.quad(P(ax + nx * s, az + nz * s, 0.04), P(bx + nx * s, bz + nz * s, 0.04), B, A, col, [nx * s, 0.35, nz * s]);
      });
    });
    m.con(MAT.hoja, () => surcos(p, u, (ax, az, bx, bz, n) => {
      const x0 = (ax + bx) / 2, z0 = (az + bz) / 2;
      if (!matas?.some((q) => dentro(x0, z0, q))) return;
      for (const f of [0.25, 0.75]) {
        const e = azar(ax * 5.3 + f * 9 + n), x = ax + (bx - ax) * f + (e - 0.5) * 0.12, z = az + (bz - az) * f + (azar(az + f) - 0.5) * 0.1, g = y(x, z) + 0.13;
        // Roseta: hojas que salen del pie, tendidas abajo y más derechas arriba.
        hojas(m, 13, ax * 13 + az * 7 + f, 0.17 + 0.09 * e, ['#4d6237', '#5d7340', '#435732'], (a, b) => { const k = a * 6.283; return { p: [x + Math.cos(k) * 0.05, g + b * 0.13, z + Math.sin(k) * 0.05], n: [Math.cos(k), 0.45 + b * 0.9, Math.sin(k)] }; });
      }
    }));
  }
}
