/** Escalinata y porche del edificio público de la plaza (1231726) que se pisan de verdad: alturas de cada peldaño y paredes, pasamanos, pilares y jardinera por dentro.
 *  Mismas medidas que `pilares` en casas2.ts, que es quien lo dibuja; aquí no se dibuja nada. */
import { registrarSuelo, type Datos } from '../datos';
import { alero, type Segmento } from './edificios';
import { Pared } from './pared';

type P2 = [number, number];
const ID = '1231726WM7013S_part1', CARAS: [P2, P2][] = [[[-102, -98], [-98.5, -90.7]], [[-98.5, -90.7], [-97, -86.2]]];
const F = 3.5, D = 1.95;

/** Las dos paredes del frente están abiertas: no chocan enteras, sino por dentro, con lo que hay de verdad. */
export const frenteAbierto = (id: string, p: number[], q: number[]) => id === ID && CARAS.some(([a, b]) => Math.min(Math.hypot(p[0] - a[0], p[1] - a[1]) + Math.hypot(q[0] - b[0], q[1] - b[1]), Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.hypot(p[0] - b[0], p[1] - b[1])) < 0.6);

export function escalinata(d: Datos, suelo: (x: number, z: number) => number, segs: Segmento[]) {
  const ed = d.edificios.find((q) => q.id === ID); if (!ed) return;
  const yp = ed.h1 + alero(ed) - 3.1;
  CARAS.forEach(([a, b], k) => {
    const izq = k === 0, L = Math.hypot(b[0] - a[0], b[1] - a[1]), P = new Pared(b[0], b[1], (a[0] - b[0]) / L, (a[1] - b[1]) / L, L), en = (u: number, q: number): P2 => { const [x, , z] = P.en(L - u, 0, -q); return [x, z]; };
    const pie = (u: number) => { const [x, z] = en(u, -0.6); return suelo(x, z); }, g = Math.min(pie(0.2), pie(L - 0.2)), n = Math.max(2, Math.round((yp - g) / 0.165)), h = (yp - g) / n, w = Math.min(0.3, D / n);
    const a0 = izq ? 0.35 : 0, a1 = L - 0.75, ar = izq ? L + 0.126 * F : L - 1.5, FO = F - 0.25, muro = (...p: P2[]) => { for (let i = 0; i + 1 < p.length; i++) segs.push([...en(...p[i]), ...en(...p[i + 1])]); };
    if (izq) { muro([0, 0], [a0, 0], [a0, FO], [ar, FO]); for (const u of [2.6, 5.35]) muro([u, 0.15], [u, D + 0.25]); }
    else { const j = L - 2.1; muro([0, FO], [ar, FO], [ar, D + 0.3], [j, D], [j, 0.03], [a1, 0.03], [a1, 0], [L, 0]); }
    for (const u of izq ? [2.6, 5.35, L - 0.05] : [2.55]) { const r = 0.14, q = D + 0.25; muro([u - r, q - r], [u + r, q - r], [u + r, q + r], [u - r, q + r], [u - r, q - r]); }
    const xs = [en(0, 0), en(L + 0.5, 0), en(L + 0.5, F), en(0, F)], X = xs.map((p) => p[0]), Z = xs.map((p) => p[1]);
    const uq = (x: number, z: number): P2 => { const dx = x - P.x, dz = z - P.z; return [L - (dx * P.ux + dz * P.uz), -(dx * P.nx + dz * P.nz)]; };
    registrarSuelo(d, { encima: true, x0: Math.min(...X), x1: Math.max(...X), z0: Math.min(...Z), z1: Math.max(...Z), dentro: (x, z) => { const [u, q] = uq(x, z); return q > 0 && q < F && u > -0.02 && u < (izq ? L + 0.126 * q : L - 0.7); },
      y: (x, z) => { const q = uq(x, z)[1], p = Math.ceil((D - q) / w); return q >= D ? yp : p >= n ? g + 0.02 : yp - h * p; } });
  });
}
