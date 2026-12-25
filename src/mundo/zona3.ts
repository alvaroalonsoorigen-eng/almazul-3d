/** Zona 3 (manzanas 13293, 12315, 13282, 12319 y 13289): lo que se ve en las fotos del Catastro y en Street View y el motor general no dibuja.
 *  u: metros desde la izquierda, vista la pared desde fuera; y: metros sobre la calle. Planta del Catastro; altos estimados con el alero o con una puerta. */
import { azar } from '../datos';
import { entrante, metida, pano } from './casas';
import { bajante, type Hueco } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import { nube, rasgado, rotura, suave, velo } from './revocos';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
type K = { m: Malla; d: Malla; P: Pared; L: number; g: (u: number) => number; ale: number; vuelo: number; cortes: Hueco[]; suelo: Suelo };
type Pieza = (k: K) => void;

const en = (k: K, u: number, y: number, d: number): V3 => k.P.en(k.L - u, y, d);
const onda = (x: number) => { const a = Math.floor(x), t = x - a, s = t * t * (3 - 2 * t); return azar(a * 7.31) * (1 - s) + azar((a + 1) * 7.31) * s - 0.5; };

/** Pie de pared con piedra y tierra sueltas: un talud bajo e irregular, pegado a la casa y apoyado en la calle. */
function pedriza(k: K, u0: number, u1: number, alto: number, sale: number, c: string) {
  const n = Math.ceil((u1 - u0) / 0.22), F = 4, sem = k.P.x + k.P.z;
  const pt = (i: number, j: number): V3 => {
    const u = u0 + ((u1 - u0) * i) / n, f = Math.min(1, 3 * Math.min(i, n - i) / n + 0.05), t = j / F, w = (0.8 + 0.5 * onda(u * 0.9 + sem)) * f;
    const d = sale * w * t + (j && j < F ? 0.12 * onda(i * 0.9 + j * 9 + sem) * f : 0), q = en(k, u, 0, Math.max(0, d));
    return [q[0], k.suelo(q[0] + k.P.nx * 0.05, q[2] + k.P.nz * 0.05) - 0.02 + (j === F ? 0 : alto * w * (1 - t) ** 0.8 * (1 + 0.22 * onda(i * 0.7 + j * 5 + sem))), q[2]];
  };
  k.d.con(MAT.tierra, () => { for (let i = 0; i < n; i++) for (let j = 0; j < F; j++) { const a = pt(i, j), b = pt(i + 1, j), e = pt(i + 1, j + 1), f = pt(i, j + 1), t = matiz(c, azar(i * 5 + j * 11 + sem), 0.16), o: V3 = [k.P.nx, 0.8, k.P.nz]; k.d.tri(a, b, e, t, o); k.d.tri(a, e, f, matiz(c, azar(i * 7 + j * 3 + sem), 0.16), o); } });
}

/** Paño de otro aparejo pegado a la pared, del suelo hasta un borde irregular, rodeando los huecos. */
function parche(k: K, u0: number, u1: number, alto: (u: number) => number, tipo: number, c: string, d = 0.012) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 0.18)), v = (i: number) => u0 + ((u1 - u0) * i) / n, tope = (i: number) => k.g(v(i)) + alto(v(i)) + 0.28 * onda(v(i) * 1.9 + k.P.x) + 0.12 * onda(v(i) * 6.1 + k.P.z), antes = k.d.marco;
  k.d.marco = { ox: k.P.x, oz: k.P.z, ux: k.P.ux, uz: k.P.uz, tipo, L: k.L, g: k.g(k.L) + 0.1, g1: k.g(0) + 0.1 };
  for (let i = 0; i < n; i++) {
    const a = v(i), b = v(i + 1), m = k.L - (a + b) / 2; let p = k.g(a) - 0.1, q = k.g(b) - 0.1; const t0 = tope(i), t1 = tope(i + 1);
    const tira = (s0: number, s1: number) => { if (s0 > p + 0.005 || s1 > q + 0.005) k.d.quad(en(k, a, p, d), en(k, b, q, d), en(k, b, Math.max(q, s1), d), en(k, a, Math.max(p, s0), d), c, [k.P.nx, 0, k.P.nz]); };
    for (const h of k.cortes.filter((x) => m > x.a - 0.05 && m < x.b + 0.05).sort((x, y) => x.y0 - y.y0)) { tira(Math.min(h.y0, t0), Math.min(h.y0, t1)); p = Math.max(p, Math.min(h.y1, t0)); q = Math.max(q, Math.min(h.y1, t1)); }
    tira(t0, t1);
  }
  k.d.marco = antes;
}

/** Canalón y bajantes. */
function agua(k: K, c: string, us: number[]) {
  const ye = k.ale - 0.32 * k.vuelo - 0.16, v = k.vuelo;
  k.d.con(MAT.metal, () => k.P.caja(k.d, 0.03, k.L - 0.03, ye, ye + 0.11, v + 0.01, v + 0.12, c));
  for (const u of us) { bajante(k.d, k.P, k.L - u, k.g(u) + 0.06, ye - 0.3, c); k.d.con(MAT.plastico, () => { const s = k.L - u, a = (o: number, y: number, d: number) => k.P.en(s + o, y, d); for (const o of [-0.042, 0.042]) k.d.quad(a(o, ye - 0.36, 0.03), a(o, ye - 0.26, 0.03), a(o, ye + 0.05, v + 0.05), a(o, ye - 0.05, v + 0.05), c, [k.P.ux * Math.sign(o), 0, k.P.uz * Math.sign(o)]); k.d.quad(a(-0.042, ye - 0.36, 0.1), a(0.042, ye - 0.36, 0.1), a(0.042, ye - 0.05, v + 0.05), a(-0.042, ye - 0.05, v + 0.05), c, [k.P.nx, -1, k.P.nz]); }); }
}

/** Cerco dentado de ladrillo alrededor de cada hueco (Soledad 21, piedra rojiza). */
function dentado(k: K, c: string) {
  for (const h of k.cortes) {
    const T = 0.075, puerta = h.y1 - h.y0 > 1.7, y0 = h.y0 - (puerta ? 0 : 0.16), y1 = h.y1 + 0.24, n = Math.round((y1 - y0) / T);
    k.d.con(MAT.barro, () => {
      for (let i = 0; i < n; i++) { const a = y0 + ((y1 - y0) * i) / n + 0.005, b = y0 + ((y1 - y0) * (i + 1)) / n - 0.005, w = Math.floor(i / 4) % 2 ? 0.14 : 0.27; for (const l of [-1, 1]) { const e = l < 0 ? h.a : h.b; k.P.caja(k.d, Math.min(e, e + l * w), Math.max(e, e + l * w), a, b, 0, 0.03, matiz(c, azar(i * 3 + l + h.a * 9), 0.12)); } }
      const m = Math.round((h.b - h.a) / 0.08); for (let i = 0; i < m; i++) { const a = h.a + ((h.b - h.a) * i) / m + 0.004, b = h.a + ((h.b - h.a) * (i + 1)) / m - 0.004, t = matiz(c, azar(i * 7 + h.a * 5), 0.12); k.P.caja(k.d, a, b, h.y1, y1, 0, 0.035, t); if (!puerta) k.P.caja(k.d, a, b, y0, h.y0, 0, 0.035, t); }
    });
  }
}

const OBRA: Record<string, [number, Pieza][] | undefined> = {
  // Colmenas 22: contrafuerte revocado en el costado este.
  '1231903WM7013S_part3': [[8.83, (k) => { const u0 = 4.8, u1 = 6.0, y0 = k.g(5.4) - 0.4, y1 = Math.min(k.g(5.4) + 3.1, k.ale - 0.5), D = 0.62, C = '#bdb092', a = (u: number, y: number, d: number) => en(k, u, y, d);
    k.m.con(MAT.enfoscado, () => { k.m.quad(a(u0, y0, D), a(u1, y0, D), a(u1, y1, 0.12), a(u0, y1, 0.12), C, [k.P.nx, 0.2, k.P.nz]); k.m.quad(a(u0, y1, 0), a(u1, y1, 0), a(u1, y1, 0.12), a(u0, y1, 0.12), C, [0, 1, 0]); for (const [u, s] of [[u0, 1], [u1, -1]]) k.m.quad(a(u, y0, 0), a(u, y0, D), a(u, y1, 0.12), a(u, y1, 0), C, [k.P.ux * s, 0, k.P.uz * s]); }); }]],
  // Colmenas 21: escombro y roca al pie, en la esquina.
  '1231509WM7013S_part1': [[8.9, (k) => pedriza(k, 1.2, k.L - 0.02, 0.95, 0.8, '#80503f')], [3.13, (k) => pedriza(k, 0.02, 1.2, 0.7, 0.5, '#80503f')]],
  // Colmenas 24: costado a la calle con el revoco por capas: cemento gris en diagonal, junta blanca y pie rojizo gastado.
  '1231904WM7013S_part1': [[8.62, (k) => {
    velo(k, [0, 1.2, k.L, 5.4], (u, y) => suave(-0.1, 0.12, rasgado(k, u, y, 2.9 + 0.17 * u, 0.7, 0.3)) * (0.8 + 0.3 * nube(u * 1.3, y * 1.3)), '#9a8a74', { E: 0.1 });
    velo(k, [0, 0.2, k.L, 2.6], (u, y) => suave(-0.12, 0.12, rasgado(k, u + 20, y, 1.75, 0.6, 0.3)) * (0.75 + 0.35 * nube(u * 1.1 + 9, y * 1.1)), '#9a7763', { E: 0.1, d: 0.0125, base: '#9a8a74', tipo: 3 });
    rotura(k, [0, -0.2, k.L, 1.1], (u, y) => rasgado(k, u + 40, y, 0.55), '#8b7468', 2, 0.018); }]],

  // Carretera, casa amarilla: esquinas blancas en relieve y triángulos del cuerpo bajo.
  '1328202WM7012N_part1': [[12.65, (k) => k.d.con(MAT.enfoscado, () => { for (const [a, b] of [[0, 0.38], [k.L - 0.38, k.L]]) k.P.caja(k.d, a, b, k.g(k.L - (a + b) / 2) - 0.15, k.ale - 0.02, 0, 0.03, '#e9e6dd'); })]],
  '1328202WM7012N_part3': [[3.23, (k) => k.d.con(MAT.metal, () => { const y = k.g(1.6) + 2.75; for (let i = 0; i < 5; i++) { const u = 0.55 + i * 0.53; k.d.tri(en(k, u - 0.13, y, 0.02), en(k, u + 0.13, y, 0.02), en(k, u, y + 0.2, 0.02), '#4b4438', [k.P.nx, 0, k.P.nz]); } })]],
  // Plaza, 2: canalón y bajante negros y vierteaguas bajo de la obra nueva.
  '1329301WM7012N_part1': [[7.86, (k) => agua(k, '#2b2a2b', [7.7])]],
  // Plaza, casa ocre: bajantes oscuros en las dos esquinas del costado.
  '1329307WM7012N_part1': [[7.91, (k) => { for (const u of [0.14, k.L - 0.14]) bajante(k.d, k.P, k.L - u, k.g(u) + 0.06, k.ale - 0.3, '#3a2f2a'); }]],
  // Colmenas 23: cerco verde agua del portón.
  '1231508WM7013S_part1': [[5.24, (k) => { for (const h of k.cortes) k.d.con(MAT.metal, () => { const c = '#6fb3a6', w = 0.06; k.P.caja(k.d, h.a, h.a + w, h.y0, h.y1, -0.06, 0.012, c); k.P.caja(k.d, h.b - w, h.b, h.y0, h.y1, -0.06, 0.012, c); k.P.caja(k.d, h.a + w, h.b - w, h.y1 - w, h.y1, -0.06, 0.012, c); }); }]],
  // Pista 17: portal metido y forrado de ladrillo, canalón y bajantes negros.
  '1329306WM7012N_part2': [[11.74, (k) => {
    const u0 = 4.95, u1 = 6.9, y0 = k.g(5.9) + 0.16, y1 = y0 + 2.45, F = 1.15, C = '#8f6248'; k.cortes.push({ a: k.L - u1, b: k.L - u0, y0, y1 });
    entrante(k.m, k.P, u0, u1, y0, y1, F, 8, C, '#dcdad4', '#a5a29b'); pano(k.m, k.P, [u0, -F], [u1, -F], y0, y1, 8, C, [0, 1]);
    const Q = metida(k.P, -F + 0.01), s0 = k.L - u0 - 1.35, s1 = s0 + 0.95; k.d.con(MAT.madera, () => { Q.caja(k.d, s0 - 0.07, s1 + 0.07, y0, y0 + 2.17, 0, 0.03, '#4a2f20'); Q.caja(k.d, s0, s1, y0 + 0.02, y0 + 2.1, 0.03, 0.05, '#5d3b27'); for (const [a, b] of [[0.2, 0.9], [1.1, 1.9]]) Q.caja(k.d, s0 + 0.15, s1 - 0.15, y0 + a, y0 + b, 0.05, 0.062, '#6b4630'); });
    agua(k, '#2b2a2b', [0.12, 11.6]); }]],
  // Pajar de Carralgarbe 3: el pie es de piedra rojiza y el adobe va encima.
  '1329304WM7012N_part1': [[7.02, (k) => parche(k, 0, 4.25, (u) => 1.55 - 0.1 * u, 2, '#9c6248')]],
  '1329304WM7012N_part2': [[3.23, (k) => parche(k, 0, k.L, () => 1.0, 2, '#9c6248')]],
  '1328201WM7012N_part1': [[14.27, (k) => dentado(k, '#a14e35')]],
};

/** Piezas de una pared; se llama con sus huecos ya cortados. */
export function zona3(id: string, m: Malla, d: Malla, P: Pared, suelo: Suelo, ale: number, vuelo: number, cortes: Hueco[]) {
  for (const [l, f] of OBRA[id] ?? []) if (Math.abs(P.L - l) < 0.12) f({ m, d, P, L: P.L, ale, vuelo, cortes, suelo, g: (u) => { const [x, , z] = P.en(P.L - u, 0, 0.6); return suelo(x, z); } });
}

/** Piezas sueltas: puertas de tapia, tablas y chimeneas. */
export function sueltos3(suelo: Suelo, m: Malla) {
  const pared = (a: P2, b: P2) => { const L = Math.hypot(a[0] - b[0], a[1] - b[1]); return new Pared(b[0], b[1], (a[0] - b[0]) / L, (a[1] - b[1]) / L, L); }; // a izquierda y b derecha, vistas desde la calle
  { // Colmenas 27: puerta de chapa gris entre los dos cuerpos.
    const P = pared([-76.6, -174.1], [-75.6, -174.6]), [x, , z] = P.en(P.L / 2, 0, 0.5), g = suelo(x, z) + 0.03, a = 0.1, b = P.L - 0.1, d = 0.262;
    m.con(MAT.metal, () => { P.caja(m, a, b, g, g + 1.95, d, d + 0.02, '#8f9698'); const n = 7; for (let i = 0; i < n; i++) P.caja(m, a + 0.05 + ((b - a - 0.1) * i) / n + 0.006, a + 0.05 + ((b - a - 0.1) * (i + 1)) / n - 0.006, g + 0.04, g + 1.9, d + 0.02, d + 0.032, '#a9b0b2'); });
  }
  { // Colmenas 33: dos hojas viejas de tablas, vencidas, en el boquete de la tapia.
    const P = pared([-56.45, -181.45], [-55.05, -181.75]), [x, , z] = P.en(P.L / 2, 0, 0.3), g = suelo(x, z);
    m.con(MAT.madera, () => { const n = 9; for (let i = 0; i < n; i++) { const h = 1.35 + 0.35 * Math.sin(i * 0.9) + 0.18 * azar(i * 3), s = (P.L * i) / n, w = P.L / n - 0.012, v = 0.05 + 0.03 * azar(i), q = i < 4 ? -0.1 : 0.12, c = matiz('#8a7257', azar(i * 7), 0.16); const e = (u: number, y: number, d: number) => P.en(s + u + (q * y) / 1.5, g + y, d + 0.12 * (y / 1.5)); for (const o of [0, -0.03]) m.quad(e(0, 0, v + o), e(w, 0, v + o), e(w, h, v + o), e(0, h, v + o), c, [P.nx * (o ? -1 : 1), 0, P.nz * (o ? -1 : 1)]); for (const u of [0, w]) m.quad(e(u, 0, v), e(u, 0, v - 0.03), e(u, h, v - 0.03), e(u, h, v), c, [P.ux * (u ? 1 : -1), 0, P.uz * (u ? 1 : -1)]); }
      for (const y of [0.35, 1.05]) for (const [a, b] of [[0.02, P.L * 0.42], [P.L * 0.48, P.L - 0.02]]) P.caja(m, a, b, g + y, g + y + 0.1, 0.13 + 0.08 * y, 0.17 + 0.08 * y, '#6d5842'); });
  }
  { // Colmenas 20, ruina: hueco cegado con adobe bajo su viga.
    const P = pared([-90.8, -161.7], [-97, -160]), u = 2.05, s = P.L - u, [x, , z] = P.en(s, 0, 0.5), g = suelo(x, z);
    m.con(MAT.barro, () => { for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { const a = s - 0.85 + 1.7 * Math.max(0, (i - (j % 2) / 2) / 5.5), b = Math.min(s + 0.85, s - 0.85 + (1.7 * (i + 1 - (j % 2) / 2)) / 5.5); if (b - a > 0.02) P.caja(m, a, b - 0.012, g + 0.55 + j * 0.125, g + 0.665 + j * 0.125, 0.24, 0.266 + 0.012 * azar(i * 3 + j * 7), matiz('#94705c', azar(i * 5 + j * 3), 0.14)); } }); m.con(MAT.madera, () => P.caja(m, s - 1.15, s + 1.15, g + 2.3, g + 2.47, 0.25, 0.32, '#7a6a5a'));
  }
  { // Colmenas 22: chimenea ancha revocada, junto al cuerpo bajo.
    const x = -83.75, z = -144.4, y = suelo(-85, -137.5), P = new Pared(x, z + 0.45, 1, 0, 0.7);
    m.con(MAT.enfoscado, () => { P.caja(m, 0, 0.7, y + 5, y + 8.75, -0.95, 0, '#b09a78'); P.caja(m, -0.05, 0.75, y + 8.75, y + 8.83, -1, 0.05, '#9c8a6e'); });
  }
}
