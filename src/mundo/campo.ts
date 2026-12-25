/** Piezas sueltas de las afueras y de los solares: silos de la granja del oeste y montones de tierra o escombro.
 *  Silos: Street View de 2024 desde el camino (tres cámaras) y foto aérea del IGN. Diámetros medidos en la aérea; alturas, por el ángulo en la foto. */
import { Color } from 'three';
import { azar } from '../datos';
import type { Segmento } from './edificios';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { prisma } from './piezas';

type Suelo = (x: number, z: number) => number;
/** x, z, radio, alto hasta el alero. */
const SILOS: [number, number, number, number][] = [[-410.1, -98.1, 4.1, 8.3], [-404.2, -114.9, 3.1, 8], [-409.3, -111.3, 3.1, 8], [-411.9, -105.1, 1.7, 11], [-416, -102.8, 1.15, 6.5], [-403.7, -94.6, 1.2, 5.5]];
/** Tolvas blancas de pienso entre las naves. */
const TOLVAS: [number, number, number, number][] = [[-381.8, -103.5, 1.15, 4.2], [-374.4, -98.4, 1.05, 4.2]];

export function silo(m: Malla, suelo: Suelo, segs: Segmento[], [x, z, r, h]: [number, number, number, number], claro: boolean, gris = false) {
  const g = suelo(x, z), n = 20, y0 = g + (claro ? 1.1 : 0.25), P = (a: number, k: number, y: number): V3 => [x + Math.cos(a) * r * k, y, z + Math.sin(a) * r * k], col = gris ? '#a2a7a8' : claro ? '#d9d8d2' : '#8b949b';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, c = (a + b) / 2, N: V3 = [Math.cos(c), 0, Math.sin(c)];
    // Chapa ondulada en anillos: un tono por anillo basta para que se lean las juntas.
    const an = Math.max(3, Math.round(h / 1.15));
    m.con(MAT.metal, () => {
      for (let j = 0; j < an; j++) { const u = y0 + (h * j) / an, v = y0 + (h * (j + 1)) / an; m.quad(P(a, 1, u), P(b, 1, u), P(b, 1, v), P(a, 1, v), matiz(col, ((i * 3 + j * 5) % 7) / 7, 0.05), N); }
      const T = y0 + h, C: V3 = [x, T + r * 0.52, z]; m.tri(P(a, 1.04, T), P(b, 1.04, T), C, matiz(claro ? '#d4d3cd' : '#a4adb3', (i % 4) / 4, 0.06), [N[0], 1, N[2]]);
      if (claro) m.tri(P(a, 1, y0), P(b, 1, y0), [x, g + 0.35, z], '#bdbcb6', [N[0], -1, N[2]]);
    });
    if (!claro) m.con(MAT.hormigon, () => { m.quad(P(a, 1.12, g - 0.3), P(b, 1.12, g - 0.3), P(b, 1.12, y0), P(a, 1.12, y0), '#a59d90', N); m.tri(P(a, 1.12, y0), P(b, 1.12, y0), [x, y0, z], '#a59d90', [0, 1, 0]); });
  }
  m.con(MAT.metal, () => {
    if (claro) for (const a of [0.8, 2.37, 3.94, 5.5]) { const q = P(a, 0.9, 0); prisma(m, q[0], q[2], 1, 0, 0.08, 0.08, g - 0.1, y0 + 0.4, '#a7a8a5'); }
    // Escalera de gato, en el lado del camino.
    else if (r > 2) { const a = -1.9, t = [-Math.sin(a), Math.cos(a)], q = [x + Math.cos(a) * (r + 0.16), z + Math.sin(a) * (r + 0.16)]; for (const s of [-0.22, 0.22]) prisma(m, q[0] + t[0] * s, q[1] + t[1] * s, 1, 0, 0.05, 0.05, g + 0.6, y0 + h + 0.9, '#6d757b'); for (let y = g + 0.9; y < y0 + h + 0.6; y += 0.45) prisma(m, q[0], q[1], t[0], t[1], 0.44, 0.03, y, y + 0.03, '#6d757b'); }
  });
  const k = r * 1.05; for (let i = 0; i < 8; i++) { const a = i * 0.7854, b = a + 0.7854; segs.push([x + Math.cos(a) * k, z + Math.sin(a) * k, x + Math.cos(b) * k, z + Math.sin(b) * k]); }
}

/** Tubo recto entre dos puntos. */
function tubo(m: Malla, a: V3, b: V3, g: number, c: string) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1, u: V3 = [-d[2] / h, 0, d[0] / h], v: V3 = [(-d[1] * d[0]) / (h * L), h / L, (-d[1] * d[2]) / (h * L)];
  const p = (o: V3, s: number, t: number): V3 => [0, 1, 2].map((k) => o[k] + (u[k] * s + v[k] * t) * g) as V3, E = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let k = 0; k < 4; k++) { const [s, t] = E[k], [q, w] = E[(k + 1) % 4]; m.quad(p(a, s, t), p(a, q, w), p(b, q, w), p(b, s, t), c, [u[0] * (s + q) + v[0] * (t + w), v[1] * (t + w), u[2] * (s + q) + v[2] * (t + w)]); }
}

function granja(m: Malla, suelo: Suelo, segs: Segmento[]) {
  SILOS.forEach((s) => silo(m, suelo, segs, s, false)); TOLVAS.forEach((s) => silo(m, suelo, segs, s, true));
  // Torre del elevador, con sus bajantes a los silos.
  const x = -413.4, z = -108, g = suelo(x, z), H = 18.6, top: V3 = [x, g + H - 0.6, z];
  m.con(MAT.metal, () => {
    for (const [a, b] of [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]]) prisma(m, x + a, z + b, 1, 0, 0.09, 0.09, g - 0.1, g + H - 1.2, '#7d7a76');
    for (let y = g + 1.2, k = 0; y < g + H - 1.4; y += 1.3, k++) { const E = [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]]; for (let i = 0; i < 4; i++) { const p = E[i], q = E[(i + 1) % 4], s = (k + i) % 2; tubo(m, [x + p[0], y + (s ? 1.3 : 0), z + p[1]], [x + q[0], y + (s ? 0 : 1.3), z + q[1]], 0.025, '#7d7a76'); } }
    prisma(m, x, z, 1, 0, 0.3, 0.3, g, g + H, '#8f8a83'); prisma(m, x, z, 1, 0, 1.3, 0.8, g + H - 1.2, g + H, '#7a5a4a');
    for (const [a, b, r, h] of SILOS.slice(0, 5)) tubo(m, top, [a, suelo(a, b) + 0.25 + h + r * 0.5, b], 0.11, '#99a0a5');
  });
  segs.push([x - 0.5, z, x + 0.5, z], [x, z - 0.5, x, z + 0.5]);
  // Caseta blanca de teja junto a los silos.
  const cx = -416.2, cz = -111, u = [0.86, -0.51], q = suelo(cx, cz), W = (s: number, t: number, y: number): V3 => [cx + u[0] * s - u[1] * t, y, cz + u[1] * s + u[0] * t], a = 2.3, b = 1.5;
  m.con(MAT.enfoscado, () => { const E = [[-a, -b], [a, -b], [a, b], [-a, b]], al = (t: number) => q + 2.5 + (t > 0 ? 0 : 0.75); for (let k = 0; k < 4; k++) { const [s, t] = E[k], [v, w] = E[(k + 1) % 4]; m.quad(W(s, t, q - 0.3), W(v, w, q - 0.3), W(v, w, al(w)), W(s, t, al(t)), '#d9dbd9', [W(s + v, t + w, 0)[0] - cx, 0, W(s + v, t + w, 0)[2] - cz]); const A = W(s, t, 0), B = W(v, w, 0); segs.push([A[0], A[2], B[0], B[2]]); } });
  m.con(MAT.teja, () => { m.quad(W(-a - 0.2, -b - 0.2, q + 3.4), W(a + 0.2, -b - 0.2, q + 3.4), W(a + 0.2, b + 0.2, q + 2.52), W(-a - 0.2, b + 0.2, q + 2.52), '#a8654a', [0, 1, 0]); });
}

/** Montones vistos en la foto aérea: x, z, radio, alto, giro, alargamiento y color. La altura es estimada por su sombra. */
const MONTONES: [number, number, number, number, number, number, string][] = [
  [9.5, -142.2, 2.4, 0.9, 0.3, 1.1, '#c2ab8c'], // tierra clara del solar de Hospital y Colmenas
  [12, -173.8, 1.8, 0.75, 0.2, 1.3, '#b8966f'], [16.2, -172.9, 1.5, 0.6, 0.9, 1.2, '#b8966f'], [22, -172.8, 1.6, 0.65, 0.1, 1.4, '#b28d67'],
  [34.4, 87.2, 2, 0.9, -0.25, 1.9, '#a99c8c'], // piedra apilada del corral de la nave, al sur
  [-38, 42.6, 1.1, 0.6, 0.2, 1.1, '#bdb8ae'], [-32.2, 42.8, 1.2, 0.5, 0.5, 1.5, '#b3aa9c'], [-33.4, 37.6, 1.3, 0.55, 1.1, 1.3, '#aea596'], // escombro del corral de 1229407
];
const PIE = new Color('#a48f76');
function monton(m: Malla, suelo: Suelo, [x, z, r, h, g, l, c]: (typeof MONTONES)[number]) {
  // El montón claro de Hospital y Colmenas se funde con el solar: más caras y el pie del color del suelo.
  const fino = x === 9.5, n = fino ? 30 : 12, k = fino ? 7 : 4, u = [Math.cos(g), Math.sin(g)];
  const p = (i: number, j: number): V3 => {
    const a = ((i % n) / n) * 6.2832, t = j / k, q = r * t * (fino ? 0.98 + 0.09 * Math.sin(a * 2 + 1) + 0.05 * Math.sin(a * 5) : 0.86 + 0.28 * azar(x * 3 + (i % n) * 1.7)), s = Math.cos(a) * q * l, w = Math.sin(a) * q, X = x + u[0] * s - u[1] * w, Z = z + u[1] * s + u[0] * w;
    return [X, suelo(X, Z) + (j === k ? -0.03 : h * Math.pow(Math.cos((t * Math.PI) / 2), 1.3) * (fino ? 0.95 + 0.08 * Math.sin(a * 3 + j) * t : 0.82 + 0.36 * azar(x + (j ? i % n : 0) * 5.3 + j * 2.9))), Z];
  };
  const giro = m.giro; if (fino) m.giro = 0.14;
  m.con(fino ? MAT.parcela : MAT.tierra, () => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), fino ? new Color('#b39c80').lerp(PIE, (j + 0.5) / k) : matiz(c, azar(i * 7 + j * 3 + x), 0.09), [0, 1, 0]); });
  m.giro = giro;
  m.con(MAT.piedra, () => { for (let i = 0; i < 16; i++) {
    const a = azar(x + i * 3.1) * 6.2832, q = r * (0.15 + 0.8 * azar(z + i * 1.9)), s = Math.cos(a) * q * l, w = Math.sin(a) * q, X = x + u[0] * s - u[1] * w, Z = z + u[1] * s + u[0] * w, e = 0.06 + 0.13 * azar(i * 11 + x), t = Math.min(1, q / r), y = suelo(X, Z) + h * Math.pow(Math.max(0, Math.cos((t * Math.PI) / 2)), 1.3) * 0.9;
    prisma(m, X, Z, Math.cos(a * 2), Math.sin(a * 2), e * 1.5, e, y - 0.08, y + e * 0.55, matiz('#9d9488', azar(i + z), 0.2));
  } });
}

export function campo(suelo: Suelo, m: Malla, segs: Segmento[]) { granja(m, suelo, segs); MONTONES.forEach((q) => monton(m, suelo, q)); }
