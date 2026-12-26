/** Macetas y jardineras reales de Almazul, sitio por sitio (Street View, abril de 2024; Carralgarbe 12, foto del Catastro). La forma común está en maceteros.ts. */
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { barra } from './casas';
import { floresVentana, jardinera, maceta, mata } from './maceteros';
import { Pared } from './pared';
import type { Segmento } from './edificios';

type Suelo = (x: number, z: number) => number;
const tope = (segs: Segmento[], x: number, z: number, r: number) => { segs.push([x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]); };

/** San Pedro, tapia reformada junto a la cochera: zócalo de canto, dos entrantes grises, bajante negra, planta en el alféizar y seis macetas al pie. u: metros desde la esquina de la cochera. */
function sanPedro(suelo: Suelo, m: Malla, segs: Segmento[]) {
  const A = [21.3, -64.3], B = [27.1, -61.5], L = Math.hypot(B[0] - A[0], B[1] - A[1]), P = new Pared(B[0], B[1], (A[0] - B[0]) / L, (A[1] - B[1]) / L, L); P.nx = -P.uz; P.nz = P.ux;
  const S = (u: number) => L - u, piso = (u: number) => { const p = P.en(S(u), 0, 0.7); return suelo(p[0], p[2]); }, g0 = piso(0.1), g1 = piso(L - 0.1), g = (u: number) => g0 + ((g1 - g0) * u) / L;
  // Bloque que sigue la cuesta: alturas sobre la calle, salientes desde el eje de la tapia.
  const bloque = (u0: number, u1: number, h0: number, h1: number, d0: number, d1: number, c: string) => {
    const q = (u: number, h: number, d: number) => P.en(S(u), g(u) + h, d) as V3, n: V3 = [P.nx, 0, P.nz];
    m.quad(q(u0, h0, d1), q(u1, h0, d1), q(u1, h1, d1), q(u0, h1, d1), c, n); m.quad(q(u0, h1, d0), q(u1, h1, d0), q(u1, h1, d1), q(u0, h1, d1), c, [0, 1, 0]); m.quad(q(u0, h0, d0), q(u1, h0, d0), q(u1, h0, d1), q(u0, h0, d1), c, [0, -1, 0]);
    for (const [u, s] of [[u0, 1], [u1, -1]]) m.quad(q(u, h0, d0), q(u, h0, d1), q(u, h1, d1), q(u, h1, d0), c, [P.ux * s, 0, P.uz * s]);
  };
  const D = 0.25, F = 0.38, N: [number, number][] = [[0.4, 0.97], [2.65, 3.57]], T = 2.3, Z = 0.98, a = 0.03, b = L - 0.03;
  m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L, g: g(L) + 0.1, g1: g(0) + 0.1 }; bloque(a, b, -0.35, Z, D - 0.03, F, '#9a7a5c'); m.marco = null;
  m.con(MAT.enfoscado, () => {
    const cal = '#dedbd4', gris = '#8d8983'; let u = a; for (const [n0, n1] of [...N, [b, b]]) { bloque(u, n0, Z, T, D - 0.03, F - 0.01, cal); u = n1; }
    for (const [n0, n1] of N) { bloque(n0, n1, Z, T, D - 0.03, D + 0.012, gris); bloque(n0, n1, T - 0.12, T, D, F - 0.012, cal); }
    bloque(N[1][0], N[1][1], Z, 1.24, D, F - 0.03, gris); bloque(a, N[1][0] - 0.002, Z, Z + 0.06, F - 0.02, F + 0.03, '#cfc2a8'); bloque(N[1][0], N[1][1], 1.24, 1.28, D, F + 0.02, '#e4ddcc'); bloque(N[1][1] + 0.002, b, Z, Z + 0.06, F - 0.02, F + 0.03, '#cfc2a8');
    for (const [x0, x1] of [[N[0][1], N[1][0]], [N[1][1], b]]) bloque(x0 + 0.005, x1 - 0.005, 1.86, 1.875, F - 0.012, F - 0.004, '#8b8780');
  });
  m.con(MAT.metal, () => { const y = g(1.2), c = '#26262a'; barra(m, P, [1.2, F + 0.045, y + 1.2], [1.2, F + 0.045, y + 2.36], 0.036, c); barra(m, P, [1.2, F + 0.045, y + 1.2], [1.31, F + 0.075, y + 1.04], 0.036, c); barra(m, P, [1.31, F + 0.075, y + 1.04], [1.31, F + 0.075, y + 0.02], 0.036, c); });
  // La planta del alféizar cae por delante; no se le ve el recipiente.
  jardinera(m, m, P.en(S(3.02), g(3.02) + 1.282, F - 0.06) as V3, [P.nx, P.nz], { w: 0.42, f: 0.1, h: 0.05, c: '#e0dccf' }, { planta: 'colgante', flor: [], porte: 0.12, cae: 0.2, densidad: 1.1, sem: 4 });
  // Seis macetas, de la cochera hacia arriba.
  const R = '#a8553f', V = ['#5b8a3c', '#6fa048', '#4a7432', '#86b558'], pon = (u: number, r: number, h: number, c: string, plato: boolean, porte: number, n: number, sem: number) => { const p = P.en(S(u), 0, F + 0.06 + r) as V3; p[1] = suelo(p[0], p[2]) + 0.01; maceta(m, m, p, { r, h, c, mat: 'plastico', plato, giro: sem }, { planta: 'largas', verde: V, porte, densidad: n, sem }); tope(segs, p[0], p[2], r); };
  pon(3.95, 0.14, 0.24, R, true, 0.28, 0.3, 11); pon(3.42, 0.15, 0.27, R, true, 0.34, 0.42, 12); pon(2.86, 0.16, 0.3, '#2b2a2c', false, 0.34, 0.7, 13); pon(2.14, 0.17, 0.3, R, true, 0.24, 0.3, 14); pon(1.67, 0.18, 0.3, R, true, 0.36, 0.28, 15);
  { const p = P.en(S(0.76), 0, F + 0.26) as V3; p[1] = suelo(p[0], p[2]) + 0.01; maceta(m, m, p, { r: 0.2, h: 0.3, c: '#7a6a5c', mat: 'plastico' }, { planta: 'ninguna' }); for (const [k, h, v] of [[1.6, 0.72, 0], [2.2, 0.55, 1]] as const) mata(m, m, [p[0], p[1] + 0.26, p[2]], [1, 0], 0.18 * k, 0.18 * k, { planta: 'largas', porte: h, densidad: 1.5, verde: v ? ['#5d6b40', '#6f7a4a', '#4a5a34'] : ['#46602f', '#58723c', '#384e28', '#7a7a50'], sem: 21 + v }); tope(segs, p[0], p[2], 0.2); }
}

/** Carralgarbe 12: tiestos al pie del arbusto y de la puerta, y otro pasada la cochera. */
function carralgarbe(suelo: Suelo, m: Malla, segs: Segmento[]) {
  for (const [x, z, r, h, planta, porte, sem] of [[39.74, 11.38, 0.15, 0.26, 'cipres', 0.42, 31], [39.1, 13.7, 0.13, 0.22, 'arbusto', 0.24, 32], [38.75, 13.95, 0.14, 0.24, 'arbusto', 0.2, 33], [34.72, 14.98, 0.13, 0.23, 'arbusto', 0.3, 34], [34.3, 14.62, 0.12, 0.21, 'arbusto', 0.24, 35]] as const) { maceta(m, m, [x, suelo(x, z) + 0.01, z], { r, h, plato: true }, { planta, porte, sem }); tope(segs, x, z, r); }
}
export function macetas(suelo: Suelo, m: Malla, segs: Segmento[]) { sanPedro(suelo, m, segs); carralgarbe(suelo, m, segs); }

/** Real 30, dentro del porche de los arcos: jardinera morada en la ventana, tres tiestos junto a la pared izquierda, uno al lado de la puerta y un arbusto al fondo a la derecha. */
export function porcheReal30(m: Malla, d: Malla, P: Pared, yp: number, fondo: number) {
  const L = P.L, en = (u: number, q: number, y = 0.005) => P.en(L - u, yp + y, -q) as V3;
  floresVentana(m, d, en(1.02, fondo - 0.1, 0.92), [P.nx, P.nz], 0.95, 0.17, { planta: 'colgante', flor: [], verde: ['#4b2c50', '#5e3a66', '#3a2340', '#6f4a72'], porte: 0.2, cae: 0.18, sem: 41 });
  maceta(m, d, en(0.42, 0.45), { r: 0.14, plato: true }, { planta: 'arbusto', porte: 0.2, sem: 42 }); maceta(m, d, en(0.38, 0.8), { r: 0.1, mat: 'ceramica' }, { planta: 'arbusto', porte: 0.16, sem: 43 }); maceta(m, d, en(0.38, 1.08), { r: 0.1, mat: 'ceramica' }, { planta: 'arbusto', porte: 0.22, sem: 44 });
  maceta(m, d, en(2.28, fondo - 0.18), { r: 0.12, c: '#5a4a40', mat: 'plastico' }, { planta: 'arbusto', porte: 0.3, sem: 45 }); maceta(m, d, en(3.34, 0.85), { r: 0.17 }, { planta: 'arbusto', porte: 0.75, sem: 46 });
}
/** Murete de piedra tosca de una jardinera: cantos irregulares en cuatro hiladas, de `u0` a `u1`, con la cara a `sale` metros de la pared. */
export function muretePiedra(m: Malla, P: Pared, u0: number, u1: number, g: (u: number) => number, alto: number, sale: number) {
  const C = ['#b9aa8e', '#c4ab84', '#a79a80', '#b8926a', '#cbbda2', '#9f8f76'];
  m.con(MAT.piedra, () => { for (let f = 0; f < 4; f++) for (let u = u0 - (f % 2) * 0.1, i = 0; u < u1; i++) {
    const s = f * 57.3 + i * 3.7, w = 0.17 + 0.17 * azar(s), a = Math.max(u0, u), b = Math.min(u1, u + w), y = g((a + b) / 2) - 0.04 + (f * alto) / 4, h = alto / 4 + 0.03 + 0.04 * azar(s + 1), z = (k: number) => (azar(s + k) - 0.5) * 0.045; u += w; if (b - a < 0.08) continue;
    const q = (x: number, v: number, o: number, k: number) => P.en(P.L - x - z(k) * 0.6, y + v + z(k + 7), o + z(k + 13)) as V3, r = 0.045, col = matiz(C[Math.floor(azar(s + 2) * 5.99)], azar(s + 5), 0.08);
    // Cara abombada: marco hundido y centro saliente.
    const e = [q(a, 0, sale - r, 1), q(b, 0, sale - r, 2), q(b, h, sale - r, 3), q(a, h, sale - r, 4)], c = [q(a + 0.05, h * 0.22, sale + 0.03, 5), q(b - 0.05, h * 0.2, sale + 0.03, 6), q(b - 0.06, h * 0.8, sale + 0.03, 7), q(a + 0.05, h * 0.78, sale + 0.03, 8)], n: V3 = [P.nx, 0, P.nz];
    m.quad(c[0], c[1], c[2], c[3], col, n); const N: V3[] = [[P.nx, -0.7, P.nz], [P.nx - P.ux, 0, P.nz - P.uz], [P.nx, 0.9, P.nz], [P.nx + P.ux, 0, P.nz + P.uz]]; for (let k = 0; k < 4; k++) m.quad(e[k], e[(k + 1) % 4], c[(k + 1) % 4], c[k], col, N[k]);
    if (f === 3) { const t = [q(a, h, sale - 0.24, 9), q(b, h, sale - 0.24, 10)]; m.quad(e[3], e[2], t[1], t[0], col, [0, 1, 0]); m.quad(t[0], t[1], P.en(P.L - b, y, sale - 0.24) as V3, P.en(P.L - a, y, sale - 0.24) as V3, col, [-P.nx, 0, -P.nz]); }
  } });
}
/** Centro Social, jardinera de la derecha: albardilla de piedra por los bordes vistos y tuya de copa redonda con dos pies. s0 a s1: tramo de pared; `fondo`: borde de dentro; `y`: cota de la tierra. */
export function tuyaSocial(m: Malla, d: Malla, P: Pared, s0: number, s1: number, fondo: number, y: number) {
  m.con(MAT.piedra, () => { P.caja(m, s0, s1 + 0.05, y - 0.01, y + 0.07, -0.24, 0.04, '#cfc6b3'); P.caja(m, s1 - 0.21, s1 + 0.05, y - 0.01, y + 0.07, fondo, -0.24, '#c9c0ad'); });
  const v = Math.max(fondo / 2, -0.85); for (const [k, a, h] of [[0.31, 0.5, 1.75], [0.69, 0.47, 1.6]]) mata(m, d, P.en(s0 + (s1 - 0.2 - s0) * k, y - 0.03, v) as V3, [P.ux, P.uz], a / 1.15, a / 1.15, { planta: 'tuya', porte: h, densidad: 1.15, sem: 60 + k * 10 });
}
/** Centro Social: macetón de ladrillo con un arbusto suelto, al pie de la esquina izquierda. */
export function macetonSocial(m: Malla, d: Malla, P: Pared, gs: (s: number) => number) {
  const u = 0.34, y = gs(P.L - u); jardinera(m, d, P.en(P.L - u, y - 0.02, 0.33) as V3, [P.nx, P.nz], { w: 0.56, f: 0.52, h: 0.5, c: '#a4543c', mat: 'barro', grueso: 0.05 }, { planta: 'ninguna' });
  mata(m, d, P.en(P.L - u, y + 0.42, 0.36) as V3, [P.ux, P.uz], 0.42, 0.25, { planta: 'arbusto', porte: 1.2, densidad: 1.7, verde: ['#34492b', '#435b35', '#2a3c24', '#54693f'], sem: 53 });
}
