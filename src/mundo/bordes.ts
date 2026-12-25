/** Bordes naturales de los suelos y registro de cables. Común a todos los pueblos. */
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';

type Suelo = (x: number, z: number) => number;
type P2 = [number, number];
/** Color, material y parte de hierba del suelo al que baja un arcén. */
export type Orilla = (x: number, z: number) => [string, number, number] | null;

/** Cables tendidos entre dos apoyos: `scripts/revisar.mjs` comprueba que cada extremo llega a una pared o a un poste. */
export const CABLES: { a: V3; b: V3; flecha: number }[] = [];
export const anotaCable = (a: V3, b: V3, flecha: number) => { CABLES.push({ a, b, flecha }); };

/** Remate de un firme: canto gastado y arcén de tierra que baja hasta meterse en el terreno.
 *  `arriba` es el borde del firme ya colocado; `fuera(k)`, hacia dónde cae; `salta(x, z)`, dónde no hace falta. */
export function faldon(m: Malla, arriba: V3[], fuera: (k: number) => P2, suelo: Suelo, color: string, mat: number, sem = 0, salta?: (x: number, z: number) => boolean, tierra = '#80766a', orilla?: Orilla) {
  const f = arriba.map((p, k) => {
    const [nx, nz] = fuera(k), r = azar(sem * 13 + k * 7), a = 0.05 + 0.07 * r, w = 0.55 + 0.4 * azar(sem * 5 + k * 3) + Math.max(0, p[1] - suelo(p[0], p[2]) - 0.1) * 2.5, x = p[0] + nx * w, z = p[2] + nz * w, s = suelo(x, z);
    return { p, me: [p[0] + nx * a, p[1] - 0.025, p[2] + nz * a] as V3, pie: [x, Math.min(p[1] - 0.03, s - 0.03), z] as V3, no: p[1] - s > 0.9 || !!salta?.(x, z) };
  });
  for (let k = 0; k + 1 < f.length; k++) {
    let a = f[k], b = f[k + 1]; if (a.no && b.no) continue;
    // Donde el borde entra en otro firme se corta justo ahí: el arcén seguía hasta la muestra siguiente y dejaba una tira suelta encima.
    if (a.no !== b.no && salta) { const mez = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], en = (t: number) => ({ p: mez(a.p, b.p, t), me: mez(a.me, b.me, t), pie: mez(a.pie, b.pie, t), no: false }); let t0 = 0, t1 = 1; for (let i = 0; i < 5; i++) { const t = (t0 + t1) / 2, q = en(t).pie; if (salta(q[0], q[2]) === a.no) t0 = t; else t1 = t; } const c = en((t0 + t1) / 2); if (a.no) a = c; else b = c; }
    m.con(mat, () => m.quad(a.p, b.p, b.me, a.me, matiz(color, azar(sem + k), 0.1), [0, 1, 0]));
    // El arcén toma el suelo que toca (hierba, solar u hormigón): con la tierra oscura de siempre parecía una zanja.
    const o = orilla?.((a.pie[0] + b.pie[0]) / 2, (a.pie[2] + b.pie[2]) / 2), giro = m.giro; if (o) m.giro = o[2];
    m.con(o ? o[1] : MAT.tierra, () => m.quad(a.me, b.me, b.pie, a.pie, matiz(o ? o[0] : tierra, azar(sem * 3 + k), o ? 0.05 : 0.12), [0, 1, 0])); m.giro = giro;
  }
}

/** El mismo remate para un suelo de contorno cerrado, colocado `sobre` metros por encima del terreno. */
export function faldonCerrado(m: Malla, r: P2[], suelo: Suelo, sobre: number, color: string, mat: number, recto = false, salta?: (x: number, z: number) => boolean, hueco = false, orilla?: Orilla) {
  let area = 0; r.forEach((a, k) => { const b = r[(k + 1) % r.length]; area += a[0] * b[1] - b[0] * a[1]; });
  const s = area > 0 === hueco ? -1 : 1, l: V3[] = [], n: P2[] = [];
  r.forEach((a, k) => { const b = r[(k + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) return; const c = Math.max(1, Math.round(L / 1.2)), z0 = r[(k + r.length - 1) % r.length], M = Math.hypot(a[0] - z0[0], a[1] - z0[1]) || 1; for (let i = 0; i < c; i++) { const x = a[0] + ((b[0] - a[0]) * i) / c, z = a[1] + ((b[1] - a[1]) * i) / c; l.push([x, suelo(x, z) + sobre, z]); 
    // En la esquina, la normal es la media de los dos lados: el arcén gira seguido, sin abrirse ni montarse.
    let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; if (!i && !recto) { nx += (a[1] - z0[1]) / M; nz -= (a[0] - z0[0]) / M; const q = Math.hypot(nx, nz); if (q > 0.35) { nx /= q; nz /= q; } else { nx = (b[1] - a[1]) / L; nz = -(b[0] - a[0]) / L; } } n.push([nx * s, nz * s]); } });
  l.push(l[0]); n.push(n[0]);
  if (!recto) { faldon(m, l, (k) => n[k], suelo, color, mat, Math.round(r[0][0] * 3), salta, undefined, orilla); return; }
  // Canto de obra: baja en vertical hasta enterrarse, para que la acera sea un cuerpo macizo.
  m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1]; m.quad(a, b, [b[0], b[1] - sobre - 0.2, b[2]], [a[0], a[1] - sobre - 0.2, a[2]], matiz(color, 0.2, 0.2), [n[k][0], 0, n[k][1]]); } });
}
