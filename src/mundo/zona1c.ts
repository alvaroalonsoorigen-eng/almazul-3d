/** Zona 1, manzanas 13294 y 12316: lo que enseñan Street View (abril de 2024) y las fotos del Catastro y el motor general no dibuja.
 *  `u`: metros desde la izquierda, vista la pared desde la calle. Medidas por proporción sobre la foto, con la planta del Catastro. */
import { azar } from '../datos';
import type { Hueco } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { arbusto } from './piezas';
import { cable, Cara } from './plazadetalle';

type Suelo = (x: number, z: number) => number;
type P2 = [number, number];
const FIRME = 0.175; // cota del firme sobre el terreno, como en detalles.ts
type K = { d: Malla; P: Pared; L: number; g: (u: number) => number; ale: number; cortes: Hueco[] };
const en = (k: K, u: number, y: number, d: number): V3 => k.P.en(k.L - u, y, d);
const onda = (x: number) => { const a = Math.floor(x), t = x - a, s = t * t * (3 - 2 * t); return azar(a * 7.31) * (1 - s) + azar((a + 1) * 7.31) * s - 0.5; };

/** Paño de otro acabado pegado al pie de la pared, que rodea los huecos. Alturas absolutas. */
function pie(k: K, alto: (u: number) => number, tipo: number, c: string, d: number, u0 = 0, u1 = k.L, bajo?: (u: number) => number) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 0.2)), us = Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n), N: V3 = [k.P.nx, 0, k.P.nz];
  for (const h of k.cortes) for (const s of [h.a, h.b]) { const u = k.L - s; if (u > u0 + 0.01 && u < u1 - 0.01) us.push(u); }
  us.sort((a, b) => a - b); const antes = k.d.marco, b0 = bajo ?? ((u: number) => k.g(u) - 0.15);
  k.d.marco = { ox: k.P.x, oz: k.P.z, ux: k.P.ux, uz: k.P.uz, tipo, L: k.L, g: k.g(k.L) + 0.1, g1: k.g(0) + 0.1 };
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i], b = us[i + 1], s = k.L - (a + b) / 2; if (b - a < 0.004) continue;
    let p = b0(a), q = b0(b); const t0 = alto(a), t1 = alto(b);
    const tira = (s0: number, s1: number) => { if (s0 > p + 0.005 || s1 > q + 0.005) k.d.quad(en(k, a, p, d), en(k, b, q, d), en(k, b, Math.max(q, s1), d), en(k, a, Math.max(p, s0), d), c, N); };
    for (const h of k.cortes.filter((x) => s > x.a && s < x.b).sort((x, y) => x.y0 - y.y0)) { tira(Math.min(h.y0, t0), Math.min(h.y0, t1)); p = Math.max(p, Math.min(h.y1, t0)); q = Math.max(q, Math.min(h.y1, t1)); }
    tira(t0, t1);
    // Canto de arriba, para que el paño tenga grueso.
    if (d > 0.02 && p < t0 && q < t1) k.d.quad(en(k, a, t0, d), en(k, b, t1, d), en(k, b, t1, 0), en(k, a, t0, 0), c, [0, 1, 0]);
  }
  k.d.marco = antes;
}

/** Recercado de sillería con arco rebajado sobre un hueco recto: jambas a hiladas, dovelas y las enjutas que cierran las dos esquinas. */
function arcoRebajado(k: K, h: Hueco, conPie: boolean, sem: number) {
  const W = 0.29, D = 0.036, F = 0.12, a = k.L - h.b, b = k.L - h.a, w = b - a, r = Math.min(0.24, w * 0.14), R = (w * w) / (8 * r) + r / 2, uc = (a + b) / 2, yc = h.y1 - R, N: V3 = [k.P.nx, 0, k.P.nz];
  const T = Math.asin(w / 2 / R), ys = h.y1 - r, pt = (t: number, q: number): P2 => [uc + Math.sin(t) * q, yc + Math.cos(t) * q], v = (p: P2, d: number) => en(k, p[0], p[1], d);
  const JUNTA = '#7d674d', tono = (i: number) => matiz('#a28460', azar(sem * 7.7 + i * 3.1), 0.09).getStyle();
  k.d.con(MAT.piedra, () => {
    const n = Math.max(5, Math.round((w + 0.3) / 0.27)) | 1, Q = 3;
    for (let i = 0; i < n; i++) for (let j = 0; j < Q; j++) {
      const f = (e: number) => -T + (2 * T * (i + 0.02 + (0.96 * e) / Q)) / n, t0 = f(j), t1 = f(j + 1), c = tono(i);
      k.d.quad(v(pt(t0, R), D), v(pt(t1, R), D), v(pt(t1, R + W), D), v(pt(t0, R + W), D), c, N);
      k.d.quad(v(pt(t0, R + W), 0), v(pt(t1, R + W), 0), v(pt(t1, R + W), D), v(pt(t0, R + W), D), c, [0, 1, 0]);
    }
    for (let i = 0; i < 12; i++) { // junta, intradós y enjuta
      const t0 = -T + (2 * T * i) / 12, t1 = -T + (2 * T * (i + 1)) / 12, A = pt(t0, R), B = pt(t1, R);
      k.d.quad(v(A, D - 0.007), v(B, D - 0.007), v(pt(t1, R + W - 0.01), D - 0.007), v(pt(t0, R + W - 0.01), D - 0.007), JUNTA, N);
      k.d.quad(v(A, D), v(B, D), v(B, -F), v(A, -F), JUNTA, [-Math.sin((t0 + t1) / 2), -1, -Math.cos(0) * 0]);
      k.d.quad(v(A, -0.02), v(B, -0.02), en(k, B[0], h.y1 + 0.01, -0.02), en(k, A[0], h.y1 + 0.01, -0.02), JUNTA, N);
    }
    for (const g of [-1, 1]) {
      const u0 = g < 0 ? a - W : b, u1 = u0 + W, y0 = h.y0 - (conPie ? 0.05 : 0.1), hil = Math.max(1, Math.round((ys - y0) / 0.42)), H = (ys - y0) / hil, C = new Cara(k.P, 0);
      C.caja(k.d, u0 + 0.008, u1 - 0.008, y0, ys + 0.02, 0, D - 0.007, JUNTA);
      for (let i = 0; i < hil; i++) C.caja(k.d, u0 + (i % 2 && g < 0 ? 0.03 : 0), u1 - (i % 2 && g > 0 ? 0.03 : 0), y0 + H * i + 0.006, y0 + H * (i + 1) - 0.006, 0, D, tono(30 + i + g * 9));
      // Salmer: remate del pilar hasta el arranque del arco.
      const o = pt(g * T, R + W), e = pt(g * T, R), x = g < 0 ? u0 : u1;
      k.d.quad(v(e, D), en(k, x, ys, D), v([g < 0 ? Math.min(o[0], x + 0.12) : Math.max(o[0], x - 0.12), o[1]], D), v(o, D), tono(50 + g), N);
    }
  });
}

/** Tubo ovalado o recto, por puntos. */
function trazo(k: K, l: P2[], r: number, d: number, c: string) {
  k.d.con(MAT.metal, () => { for (let i = 0; i + 1 < l.length; i++) barraEntre(k, l[i], l[i + 1], r, d, c); });
}
function barraEntre(k: K, a: P2, b: P2, r: number, d: number, c: string) {
  const du = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(du, dy) || 1, nu = (-dy / l) * r, ny = (du / l) * r, N: V3 = [k.P.nx, 0, k.P.nz];
  k.d.quad(en(k, a[0] - nu, a[1] - ny, d), en(k, b[0] - nu, b[1] - ny, d), en(k, b[0] + nu, b[1] + ny, d), en(k, a[0] + nu, a[1] + ny, d), c, N);
}
const caja = (k: K, u: number, w: number, y: number, h: number, sale: number, c: string, mat: number = MAT.plastico) => k.d.con(mat, () => k.P.caja(k.d, k.L - u - w / 2, k.L - u + w / 2, y, y + h, 0, sale, c));
const hilo = (k: K, l: P2[], sem: number, r = 0.009) => cable(k.d, new Cara(k.P, 0), l, sem, r, 0.024);

const OBRA: Record<string, [number, (k: K) => void][] | undefined> = {
  // Carralgarbe 5: huecos bajos con arco rebajado de sillería, zócalo de sillares rojizos a nivel, aro de hierro, cables y registro.
  '1329403WM7012N_part1': [[18.1, (k) => {
    const nivel = k.g(2.4) + 1.08, HB = k.cortes.filter((h) => h.y0 < k.g(k.L - (h.a + h.b) / 2) + 1.6).sort((a, b) => b.a - a.a), y1 = k.g(11.6) + 3.38;
    pie(k, () => nivel, 1, '#a88470', 0.03);
    HB.forEach((h, i) => arcoRebajado(k, h, h.y1 - h.y0 > 2.2, i + 1));
    // Los dos ventanales de la derecha: carpintería blanca de tres hojas con travesaño.
    k.d.con(MAT.plastico, () => { for (const h of HB.slice(-2)) { const w = h.b - h.a, t = h.y1 - 0.5; for (const f of [0, 1, 2, 3]) { const c = h.a + 0.03 + ((w - 0.06) * f) / 3; k.P.caja(k.d, c - 0.03, c + 0.03, h.y0 + 0.01, h.y1, -0.13, -0.075, '#dedfdc'); } for (const y of [h.y0 + 0.04, t]) k.P.caja(k.d, h.a, h.b, y - 0.03, y + 0.03, -0.13, -0.07, '#d6d8d5'); } });
    trazo(k, Array.from({ length: 21 }, (_, i): P2 => { const t = (i / 20) * Math.PI * 2; return [8.87 + 0.32 * Math.cos(t), y1 + 0.52 + 0.48 * Math.sin(t)]; }), 0.012, 0.03, '#4b4640');
    hilo(k, [[0.05, y1 + 0.02], [4, y1 - 0.03], [8.2, y1], [9.95, y1 - 0.02], [16.2, y1 - 0.02], [16.45, y1 + 0.1], [16.5, k.ale - 0.7]], 3); hilo(k, [[9.98, y1 - 0.02], [9.95, y1 - 0.9], [9.98, k.g(9.9) + 1.75]], 5);
    caja(k, 9.98, 0.26, k.g(9.9) + 1.4, 0.36, 0.05, '#8d8576', MAT.metal); caja(k, 16.45, 0.34, k.ale - 0.75, 0.42, 0.16, '#dcdad2');
  }]],
  // Nave de San Pedro 14: verdín al pie, canalón blanco sobre el portón y caja de acometida.
  '1329401WM7012N_part1': [
    [4.18, (k) => { verdin(k, 1); }],
    [4.42, (k) => { verdin(k, 2); const y = Math.min(k.ale - 0.2, k.g(2.4) + 3.55); k.d.con(MAT.metal, () => { k.P.caja(k.d, k.L - 4.3, k.L - 0.35, y, y + 0.09, 0.02, 0.13, '#dfe0dc'); }); caja(k, 4.22, 0.22, k.g(4.2) + 2.75, 0.34, 0.13, '#d8d8d2'); hilo(k, [[0.4, y - 0.12], [1.5, y - 0.02], [3.4, y - 0.02], [4.2, y - 0.08], [4.22, k.g(4.2) + 3.05]], 8); }],
    [1.03, (k) => verdin(k, 3)],
    [7.97, (k) => verdin(k, 4)],
  ],
  // San Pedro 12: mampostería rojiza al pie, como quedó en la reforma, y registro junto a la puerta.
  '1329406WM7012N_part1': [[7.78, (k) => { pie(k, (u) => k.g(u) + 1.12, 2, '#a98970', 0.022); caja(k, 2.05, 0.24, k.g(2) + 1.28, 0.36, 0.02, '#8f8a80', MAT.metal); }]],
  // San Pedro 10: el cable que cruza la fachada.
  '1329405WM7012N_part1': [[6.99, (k) => hilo(k, [[1.38, k.g(1.4) + 2.25], [1.42, k.g(1.4) + 2.95], [2.2, k.g(2) + 3.02], [3.4, k.g(3.4) + 2.75], [5, k.g(5) + 2.78], [6.97, k.g(6.9) + 2.75]], 11)]],
  // Casa blanca de la esquina: costado de San Pedro ciego, con zócalo de cemento, y frente encalado con cables, desconchones y escalón.
  '1329404WM7012N_part4': [
    [6.29, (k) => { pie(k, (u) => k.g(u) + 1.05 + 0.03 * onda(u), 3, '#77756f', 0.036); hilo(k, [[0.03, k.g(0) + 3.0], [2.2, k.g(2) + 3.05], [4.2, k.g(4) + 3.35], [5.2, k.g(5) + 3.5], [6.27, k.g(6.2) + 4.0]], 13); hilo(k, [[4.95, k.ale - 0.5], [4.9, k.g(5) + 4.6], [4.98, k.g(5) + 3.55]], 14); }],
    [10.29, (k) => {
      hilo(k, [[0.03, k.g(0) + 4.15], [2.5, k.g(2.5) + 3.75], [4.6, k.g(4.6) + 3.05], [6.6, k.g(6.6) + 2.85], [8.6, k.g(8.6) + 2.8], [10.2, k.g(10.2) + 3.0]], 15); hilo(k, [[1.55, k.g(1.5) + 2.3], [1.25, k.g(1.3) + 2.75], [1.5, k.g(1.5) + 3.75], [4.2, k.g(4.2) + 3.2]], 16);
      hilo(k, [[0.4, k.ale - 0.75], [3, k.ale - 0.95], [6, k.ale - 0.9], [10.2, k.ale - 0.85]], 17); caja(k, 4.2, 0.2, k.g(4.2) + 2.5, 0.3, 0.1, '#8f9290');
      const C = new Cara(k.P, 0); k.d.con(MAT.enfoscado, () => { for (const [u, y, r] of [[2.35, 1.55, 0.09], [2.45, 1.2, 0.07], [1.45, 1.3, 0.05], [2.7, 1.72, 0.05]]) C.poli(k.d, Array.from({ length: 7 }, (_, i): P2 => { const t = (i / 7) * Math.PI * 2, q = r * (0.7 + 0.6 * azar(i * 3 + u)); return [u + q * Math.cos(t), k.g(u) + y + 1.4 * q * Math.sin(t)]; }), 0.005, '#8f8371'); });
      k.d.con(MAT.piedra, () => { const G = Math.max(k.g(2.7), k.g(3.9)); k.P.caja(k.d, k.L - 3.95, k.L - 2.6, k.g(2.6) - 0.3, G + 0.04, 0, 0.36, '#a39d92'); });
    }],
  ],
};
/** Franja de verdín y mugre al pie, de borde irregular. */
const verdin = (k: K, s: number) => pie(k, (u) => k.g(u) + 0.36 + 0.26 * onda(u * 1.6 + s * 3) + 0.1 * onda(u * 6 + s), 3, '#93896f', 0.006);

/** Se llama una vez por pared exterior, después de sus huecos y antes de levantarla. */
export function zona1c(id: string, d: Malla, P: Pared, suelo: Suelo, ale: number, cortes: Hueco[]) {
  for (const [l, f] of OBRA[id] ?? []) if (Math.abs(P.L - l) < 0.06) f({ d, P, L: P.L, ale, cortes, g: (u) => { const [x, , z] = P.en(P.L - u, 0, 0.6); return suelo(x, z); } });
}

/** Piezas sueltas de las dos manzanas. */
export function sueltos1c(suelo: Suelo, m: Malla) {
  // Acera en alto de San Pedro 10 a 14, con su bordillo tosco: cae hacia las puertas y queda a ras de ellas. Ancho y alto estimados en Street View.
  const F: P2[] = [[37.4, -21.63], [30.2, -19.3], [23.6, -17], [21.7, -16.3], [15.75, -14.42]], W = 1.1, H = 0.15, up: V3 = [0, 1, 0], l: { p: P2; n: P2 }[] = [];
  const nor = F.slice(1).map((q, i): P2 => { const u = [q[0] - F[i][0], q[1] - F[i][1]], e = Math.hypot(u[0], u[1]); return [-u[1] / e, u[0] / e]; }).map(([a, b]): P2 => (b > 0 ? [-a, -b] : [a, b]));
  for (let i = 0; i + 1 < F.length; i++) { const e = Math.hypot(F[i + 1][0] - F[i][0], F[i + 1][1] - F[i][1]), n = Math.max(1, Math.round(e / 0.6)); for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, a = nor[i], b = j === n ? nor[Math.min(i + 1, nor.length - 1)] : a, v: P2 = [a[0] + b[0], a[1] + b[1]], q = Math.hypot(...v); l.push({ p: [F[i][0] + (F[i + 1][0] - F[i][0]) * t, F[i][1] + (F[i + 1][1] - F[i][1]) * t], n: [v[0] / q, v[1] / q] }); } }
  const v = (i: number, o: number, h: number): V3 => { const { p, n } = l[i], x = p[0] + n[0] * o, z = p[1] + n[1] * o; return [x, suelo(x, z) + (h < 0 ? h : FIRME + h), z]; };
  for (let i = 0; i + 1 < l.length; i++) {
    const n: V3 = [l[i].n[0], 0, l[i].n[1]], w = W + 0.03 * (azar(i * 3.7) - 0.5), c = matiz('#9b9485', azar(i * 2.3), 0.07).clone(), b = matiz('#878173', azar(i * 5.9), 0.1).clone();
    m.con(MAT.hormigon, () => { m.quad(v(i, 0, 0.045), v(i + 1, 0, 0.045), v(i + 1, W * 0.5, 0.09), v(i, W * 0.5, 0.09), c, up); m.quad(v(i, W * 0.5, 0.09), v(i + 1, W * 0.5, 0.09), v(i + 1, w - 0.17, H - 0.008), v(i, w - 0.17, H - 0.008), c, up); });
    m.con(MAT.piedra, () => { m.quad(v(i, w - 0.17, H), v(i + 1, w - 0.17, H), v(i + 1, w, H - 0.01), v(i, w, H - 0.01), b, up); m.quad(v(i, w, H - 0.01), v(i + 1, w, H - 0.01), v(i + 1, w + 0.02, -0.1), v(i, w + 0.02, -0.1), b, n); });
  }
  m.con(MAT.piedra, () => { for (const [i, g] of [[0, 1], [l.length - 1, -1]]) m.quad(v(i, 0, -0.1), v(i, W, -0.1), v(i, W, H - 0.01), v(i, 0, 0.045), '#878173', [-l[i].n[1] * -g, 0, l[i].n[0] * -g]); });
  // Maleza que asoma por encima del muro de la ruina de Colmenas.
  m.con(MAT.hoja, () => { for (const [q, r] of [[4.7, 0.17], [5.1, 0.22], [5.6, 0.2], [6.2, 0.15], [10.9, 0.14]]) { const x = -36 + 0.409 * q , z = -163.3 + 0.912 * q; arbusto(m, x, suelo(x, z) + 2.68 + r * 0.6, z, r, ['#5d7140', '#71854c', '#869658']); } });
}
