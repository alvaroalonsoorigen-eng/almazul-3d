/** Zona 1 (manzanas 13304, 13299, 13294 y 12316): lo que enseñan Street View (abril de 2024) y las fotos del Catastro y el motor general no dibuja.
 *  u: metros desde la izquierda, vista la pared desde fuera; y: metros sobre la calle. Planta del Catastro; altos estimados con el alero o con una puerta de 2 m. */
import { azar } from '../datos';
import { bajante, caja_, type Hueco } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { arbusto, hojas, prisma } from './piezas';
import { nube, rasgado, rotura, suave, velo } from './revocos';

type Suelo = (x: number, z: number) => number;
type K = { m: Malla; d: Malla; P: Pared; L: number; g: (u: number) => number; ale: number; techo: (u: number) => number; cortes: Hueco[] };
type Pieza = (k: K) => void;
const en = (k: K, u: number, y: number, d: number): V3 => k.P.en(k.L - u, y, d);
const onda = (x: number) => { const a = Math.floor(x), t = x - a, s = t * t * (3 - 2 * t); return azar(a * 7.31) * (1 - s) + azar((a + 1) * 7.31) * s - 0.5; };

/** Paño de otro aparejo pegado a la pared entre dos cotas, que rodea los huecos. */
function capa(k: K, u0: number, u1: number, bajo: (u: number) => number, alto: (u: number) => number, tipo: number, c: string, d = 0.014) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 0.2)), us = Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n);
  for (const h of k.cortes) for (const s of [h.a, h.b]) { const u = k.L - s; if (u > u0 + 0.01 && u < u1 - 0.01) us.push(u); }
  us.sort((a, b) => a - b); const antes = k.d.marco;
  k.d.marco = { ox: k.P.x, oz: k.P.z, ux: k.P.ux, uz: k.P.uz, tipo, L: k.L, g: k.g(k.L) + 0.1, g1: k.g(0) + 0.1 };
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i], b = us[i + 1], s = k.L - (a + b) / 2; if (b - a < 0.004) continue;
    let p = bajo(a), q = bajo(b); const t0 = alto(a), t1 = alto(b);
    const tira = (s0: number, s1: number) => { if (s0 > p + 0.005 || s1 > q + 0.005) k.d.quad(en(k, a, p, d), en(k, b, q, d), en(k, b, Math.max(q, s1), d), en(k, a, Math.max(p, s0), d), c, [k.P.nx, 0, k.P.nz]); };
    for (const h of k.cortes.filter((x) => s > x.a && s < x.b).sort((x, y) => x.y0 - y.y0)) { tira(Math.min(h.y0, t0), Math.min(h.y0, t1)); p = Math.max(p, Math.min(h.y1, t0)); q = Math.max(q, Math.min(h.y1, t1)); }
    tira(t0, t1);
  }
  k.d.marco = antes;
}

/** Hueco de pajar sin carpintería: dintel de rollizo, fondo oscuro y, si se ve, malla de gallinero o tablero de madera. Cotas absolutas. */
function vacio(k: K, u: number, w: number, y0: number, y1: number, o: { malla?: boolean; tabla?: string; cegado?: string; dintel?: string } = {}) {
  const s = k.L - u, h: Hueco = { a: s - w / 2, b: s + w / 2, y0, y1 }, F = 0.34, D = o.dintel ?? '#8a6a4c';
  if (k.cortes.some((q) => q.a < h.b && q.b > h.a && q.y0 < h.y1 && q.y1 > h.y0)) return;
  k.cortes.push(h);
  const f = o.cegado ? 0.07 : o.tabla ? 0.16 : F;
  caja_(k.m, k.P, h, f, '#8f5f42', o.cegado ?? o.tabla ?? '#15110e', o.cegado ? MAT.barro : o.tabla ? MAT.madera : MAT.enfoscado, '#8c6a50');
  k.d.con(MAT.madera, () => { k.P.caja(k.d, h.a - 0.18, h.b + 0.18, y1 - 0.005, y1 + 0.11, -0.06, 0.03, D); if (o.tabla) for (const t of [0.2, 0.75]) k.P.caja(k.d, h.a + 0.03, h.b - 0.03, y0 + (y1 - y0) * t, y0 + (y1 - y0) * t + 0.06, -0.16, -0.135, D); });
  if (o.malla) k.d.con(MAT.metal, () => {
    const g = 0.004, c = '#6f6a62', n = Math.round(w / 0.11), v = Math.round((y1 - y0) / 0.11);
    for (let i = 1; i < n; i++) { const q = h.a + (w * i) / n; k.P.plano(k.d, q - g, q + g, y0, y1, -0.1, c); }
    for (let i = 1; i < v; i++) { const q = y0 + ((y1 - y0) * i) / v; k.P.plano(k.d, h.a, h.b, q - g, q + g, -0.1, c); }
  });
}

/** Cadena de esquina pintada: piezas largas y cortas alternas, desde el zócalo hasta el alero. */
function cadena(k: K, lado: 'izq' | 'der', y0: number, c: string) {
  const T = 0.36; k.d.con(MAT.enfoscado, () => { for (let i = 0, y = y0; y < k.ale - 0.05; i++, y += T) { const w = i % 2 ? 0.3 : 0.52, a = lado === 'izq' ? k.L - w : -0.012, b = lado === 'izq' ? k.L + 0.012 : w; k.P.caja(k.d, a, b, y, Math.min(k.ale - 0.02, y + T), 0, 0.012, matiz(c, azar(i * 3 + k.L), 0.04)); } });
}
/** Bajante de arriba abajo. */
const baja = (k: K, u: number, c: string) => bajante(k.d, k.P, k.L - u, k.g(u) + 0.05, k.ale - 0.12, c);

const OBRA: Record<string, [number, Pieza][] | undefined> = {
  // Real 15: piedra abajo y revoco crema arriba, con la pared alta a la calle del Hospital, y placa de azulejo sobre la puerta.
  '1330409WM7013S_part1': [
    [6.08, (k) => { capa(k, 0, k.L, (u) => k.g(3) + (u < 3.5 ? 2.42 : 2.12), k.techo, 3, '#d8bb8e'); const y = k.g(2.4) + 2.62, a = k.L - 2.62; k.d.con(MAT.baldosa, () => k.P.caja(k.d, a, a + 0.32, y, y + 0.36, 0.014, 0.034, '#e2d8c6')); k.d.con(MAT.enfoscado, () => { k.P.plano(k.d, a + 0.11, a + 0.23, y + 0.06, y + 0.2, 0.04, '#40382f'); k.P.plano(k.d, a + 0.07, a + 0.19, y + 0.18, y + 0.29, 0.039, '#40382f'); }); }],
    [2.65, (k) => capa(k, 0, k.L, (u) => k.g(1.3) + 2.14 + 0.03 * Math.sin(u * 3), k.techo, 3, '#dbc4a0')],
  ],
  // Hospital 20: ventana en el hastial (en la ficha) y esquina con cadena dentada blanca.
  '1330418WM7113S_part1': [[9.65, (k) => cadena(k, 'der', k.g(k.L - 0.3) + 0.85, '#e4ded7')], [11.21, (k) => cadena(k, 'izq', k.g(0.3) + 0.85, '#e4ded7')]],
  // Hospital 4: pajar con los huecos de arriba abiertos.
  '1330411WM7013S_part1': [[7.22, (k) => {
    const G = k.g(5.6), t = k.ale;
    vacio(k, 2.6, 0.5, k.g(2.6) + 1.1, k.g(2.6) + 1.72, { tabla: '#8a5f3e' }); vacio(k, 2.6, 0.62, G + 3.0, G + 4.15); vacio(k, 5.55, 0.95, G + 2.8, G + 4.35, { malla: true });
    vacio(k, 2.6, 0.62, t - 1.35, t - 0.7); vacio(k, 5.55, 0.95, t - 1.1, t - 0.5, { cegado: '#b5673f' });
  }]],
  // Hospital 10: lo mismo, con los dos huecos altos bajo el dintel de madera.
  '1330414WM7013S_part1': [[8.34, (k) => { const t = k.ale; vacio(k, 1.8, 0.5, k.g(1.8) + 1.35, k.g(1.8) + 1.9, { tabla: '#6f5641' }); vacio(k, 2.0, 0.7, t - 2.1, t - 1.1); vacio(k, 5.6, 0.95, t - 2.0, t - 1.05); }]],
  // Hospital 2: revoco caído y ladrillo hueco junto a la jamba derecha.
  '1330410WM7013S_part1': [[3.75, (k) => capa(k, 2.95, 3.5, (u) => k.g(3.2) + 0.35 + 0.3 * onda(u * 4), (u) => k.g(3.2) + 2.0 + 0.35 * onda(u * 5 + 3), 8, '#b4643f')]],
  // Hospital 6: jambas y dintel de cemento claro; en el costado del callejón, piedra abajo y barro donde falta el revoco.
  '1330412WM7013S_part1': [
    [4.01, (k) => capa(k, 0, k.L, (u) => k.g(u) - 0.1, () => k.g(2) + 3.35, 3, '#c6b79b')],
    [7.93, (k) => { const s = k.L - 0.55;
      rotura(k, [k.L - 3.2, 1.2, s, 3.6], (u, y) => { const x = (u - k.L + 1.75) / 1.2; return Math.min(3.05 * Math.sqrt(Math.max(0, 1 - Math.abs(x) ** 2.6)) - y, 1) + 0.75 * (nube(u * 1.3 + 5, y * 1.3) - 0.5) + 0.3 * (nube(u * 6, y * 6) - 0.5); }, '#8f705a', 47, 0.009, 0.05);
      velo(k, [k.L - 2.6, 1.4, k.L - 1.0, 2.7], (u, y) => suave(0.95, 0.6, Math.hypot((u - k.L + 1.8) / 0.62, (y - 2.0) / 0.62) + 0.5 * (nube(u * 4, y * 4) - 0.5)), '#b7957a', { d: 0.0135, E: 0.06, base: '#8f705a', tipo: 47 });
      rotura(k, [0, -0.2, k.L, 2.1], (u, y) => rasgado(k, u, y, 1.4), '#96705a', 2, 0.018); }],
  ],
  // Real 23: adobe pálido sobre la mampostería, con borde irregular.
  '1330419WM7013S_part1': [[5.27, (k) => capa(k, 0, k.L, (u) => k.g(u) + 1.45 + 0.5 * onda(u * 1.1), k.techo, 47, '#bd8a68')], [6.87, (k) => capa(k, 0, k.L, (u) => k.g(u) + 1.7 + 0.5 * onda(u * 1.1 + 4), k.techo, 47, '#b5704c')]],
  // Hastial de adobe del solar de Real 21: ciego, con su mechinal.
  '1330406WM7013S_part2': [[5.16, (k) => vacio(k, 1.9, 0.26, k.g(1.9) + 2.55, k.g(1.9) + 2.85, { dintel: '#a0603f' })]],
  // Pajar de Carralgarbe: hueco alto abierto con tela metálica y machón de ladrillo a su derecha.
  '1329902WM7012N_part1': [[4.54, (k) => { const G = k.g(3.4); vacio(k, 3.3, 0.8, G + 2.4, G + 3.75, { malla: true }); capa(k, 3.75, 4.2, () => G + 2.2, () => G + 4.2, 8, '#c27450'); }]],
  // Soledad 21: zócalo de piedra oscura, bajante negra en la esquina.
  '1329908WM7012N_part1': [[11.06, (k) => { capa(k, 0, k.L, (u) => k.g(u) - 0.1, (u) => k.g(u) + 0.82, 6, '#8a7966', 0.03); baja(k, 0.22, '#2c2928'); }]],
  // Soledad 19: bajantes negras y falta del zócalo con el ladrillo a la vista.
  '1329909WM7012N_part2': [[8.46, (k) => { capa(k, 2.45, 3.6, (u) => k.g(u) - 0.1, (u) => k.g(u) + 0.62 + 0.35 * onda(u * 3), 8, '#a9593f'); baja(k, 3.95, '#3a322e'); }]],
};

/** Se llama una vez por pared exterior, después de sus huecos y antes de levantarla. */
export function zona1(id: string, m: Malla, d: Malla, P: Pared, suelo: Suelo, ale: number, techo: (x: number, z: number) => number, cortes: Hueco[]) {
  for (const [l, f] of OBRA[id] ?? []) if (Math.abs(P.L - l) < 0.06) {
    const g = (u: number) => { const [x, , z] = P.en(P.L - u, 0, 0.6); return suelo(x, z); };
    f({ m, d, P, L: P.L, g, ale, cortes, techo: (u) => { const [x, , z] = P.en(P.L - u, 0, 0); return techo(x, z) - 0.03; } });
  }
}

/** Madero entre dos puntos. */
function viga(m: Malla, a: V3, b: V3, r: number, c: string) {
  const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t), h = Math.hypot(t[0], t[2]) || 1, u: V3 = [-t[2] / h, 0, t[0] / h], w: V3 = [(t[1] * u[2]) / l, (t[2] * u[0] - t[0] * u[2]) / l, (-t[1] * u[0]) / l];
  const e = (q: V3, i: number, j: number): V3 => [q[0] + (u[0] * i + w[0] * j) * r, q[1] + w[1] * j * r, q[2] + (u[2] * i + w[2] * j) * r];
  for (const [i, j, p, q] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) m.quad(e(a, i, j), e(a, p, q), e(b, p, q), e(b, i, j), c, [u[0] * (i + p) + w[0] * (j + q), w[1] * (j + q), u[2] * (i + p) + w[2] * (j + q)]);
  for (const [q, s] of [[a, -1], [b, 1]] as [V3, number][]) m.quad(e(q, -1, -1), e(q, 1, -1), e(q, 1, 1), e(q, -1, 1), c, [t[0] * s, t[1] * s, t[2] * s]);
}

/** Piezas sueltas de la zona. */
export function sueltos1(suelo: Suelo, m: Malla) {
  // Trepadora de Real 15: dos matas que cuelgan de la tapia hacia la calle.
  const A = [1.2, -71.7], B = [11, -74], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L;
  m.con(MAT.hoja, () => { for (const [q, w, cae] of [[1.5, 1.1, 0.55], [2.9, 1.2, 0.8], [4.3, 0.8, 0.4], [8.3, 1.1, 0.55]]) hojas(m, Math.round(330 * w), q * 17.3, 0.1, ['#3f5c2a', '#4f7034', '#5d7f3b'], (a, b) => {
    const t = (a - 0.5) * 2, f = Math.sqrt(1 - t * t), r = b * 3, s = q + t * w, x = A[0] + ux * s, z = A[1] + uz * s, y = suelo(x, z) + 2.4, fuera = r < 1.4 ? 0.3 + 0.12 * azar(a * 91) : 0.3 - (r - 1.4) * 0.42;
    return { p: [x - uz * fuera, r < 1.4 ? y - cae * f * (r / 1.4) + 0.1 : y + 0.1 + 0.34 * f * azar(b * 77 + a), z + ux * fuera], n: r < 1.4 ? [-uz, 0.35, ux] : [-uz * 0.3, 1, ux * 0.3] };
  }); });
  // Chimenea de obra de Real 15, con sombrerete.
  { const x = -1.55, z = -76.7, y = suelo(-3.2, -76.8) + 3.3; m.con(MAT.enfoscado, () => { prisma(m, x, z, 0.164, 0.986, 0.62, 0.5, y - 0.6, y + 0.85, '#d3b688'); for (const s of [-0.26, 0.26]) prisma(m, x + 0.164 * s, z + 0.986 * s, 0.164, 0.986, 0.1, 0.5, y + 0.85, y + 1.1, '#cdb083'); prisma(m, x, z, 0.164, 0.986, 0.42, 0.4, y + 0.85, y + 1.09, '#221d19'); }); m.con(MAT.barro, () => prisma(m, x, z, 0.164, 0.986, 0.8, 0.68, y + 1.1, y + 1.18, '#a87558')); }
  // Tubo de estufa de Soledad 21.
  { const x = -12.64, z = 60.4, y = suelo(-13.8, 60) + 3; m.con(MAT.metal, () => { prisma(m, x, z, 1, 0, 0.16, 0.16, y - 0.3, y + 1.25, '#4a4744'); prisma(m, x, z, 1, 0, 0.26, 0.26, y + 1.28, y + 1.34, '#3d3a38'); }); }
  // Rosal junto a la cochera de Hospital 16.
  { const x = 12.35, z = -120.1, y = suelo(x, z); m.con(MAT.hoja, () => { for (const [i, h, j, r] of [[0, 0.5, 0, 0.55], [0.28, 0.95, 0.2, 0.4], [-0.3, 0.8, -0.2, 0.42], [0.05, 1.35, -0.05, 0.3]]) arbusto(m, x + i, y + h, z + j, r, ['#34502a', '#4c6d38', '#5c7f42']); hojas(m, 40, 41, 0.08, ['#c2486e', '#d4688a'], (a, b) => { const t = a * 6.283, s = b * 1.3 - 0.3, k = Math.sqrt(1 - s * s), n: V3 = [Math.cos(t) * k, s, Math.sin(t) * k]; return { p: [x + n[0] * 0.68, y + 0.85 + n[1] * 0.78, z + n[2] * 0.6], n }; }); }); }
  // Maderos del tejado hundido de Real 25: dos van de muro a muro y dos están caídos, con un extremo en el suelo.
  { const y = suelo(46.5, -109.2), q = (x: number, h: number, z: number): V3 => [x, y + h, z]; m.con(MAT.madera, () => { for (const [a, b, r] of [[q(47.1, 2.45, -110.4), q(43.6, 2.3, -113.67), 0.085], [q(48.2, 2.5, -111.65), q(45.2, 2.3, -115.24), 0.075], [q(46.2, 2.4, -109.3), [43.7, suelo(43.7, -111.9) + 0.03, -111.9], 0.07], [q(46.9, 2.4, -110.1), [44.5, suelo(44.5, -113.1) + 0.03, -113.1], 0.06]] as [V3, V3, number][]) viga(m, a, b, r, '#8d7355'); }); }
}
