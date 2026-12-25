/** Zona 4, segunda parte: cabecera de la iglesia (sacristía) por la calle Real, vista en Street View (abril de 2024):
 *  esquina de sillares, zócalo gastado, recercado de la ventana y su reja. Medidas estimadas con la altura de la cámara. */
import { azar } from '../datos';
import { MAT, matiz, type Malla } from './malla';
import { cotaAtrio } from './monumentos';
import { Pared } from './pared';

type P2 = [number, number];
const ESTE: [P2, P2] = [[-25.61, -27.29], [-27.31, -21.44]], NORTE: [P2, P2] = [[-31.3, -27.7], [-25.61, -27.29]];
const SIL = ['#a97f5a', '#9c7352', '#b18a63', '#966b4f'];

export function cabecera4(suelo: (x: number, z: number) => number, m: Malla) {
  const de = ([a, b]: [P2, P2]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return new Pared(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L); };
  const E = de(ESTE), N = de(NORTE), y = cotaAtrio(-42) + 0.12, g = (P: Pared, s: number) => { const [x, , z] = P.en(s, 0, 0.3); return suelo(x, z); };
  // Esquina: hiladas de sillares que sobresalen 12 cm, de la base a la cornisa, trabadas entre las dos caras.
  const pie = Math.min(g(E, 0), g(N, N.L)) - 0.2;
  m.con(MAT.piedra, () => {
    for (let h = pie, k = 0; h < y + 5.08; k++) {
      const alto = Math.min(y + 5.1 - h, 0.36 + 0.14 * azar(k * 7.3)), c = (i: number) => matiz(SIL[Math.floor(azar(k * 5.7 + i) * 4)], azar(k * 3.1 + i), 0.07), md = 0.32 + 0.3 * azar(k * 9.1), d = 0.115 + 0.012 * azar(k * 2.7);
      E.caja(m, -0.12, md - 0.006, h, h + alto - 0.01, 0, d, c(1)); E.caja(m, md + 0.006, 0.92, h, h + alto - 0.01, 0, d - 0.006, c(2));
      N.caja(m, N.L - 0.92, N.L - 0.006, h, h + alto - 0.01, 0, d, c(3)); h += alto;
    }
  });
  // Zócalo saliente, con el canto de arriba comido.
  for (const [P, a, b] of [[E, 0.92, E.L]] as [Pared, number, number][]) {
    const n = Math.ceil((b - a) / 0.45), antes = m.marco, tope = (i: number) => g(P, a + ((b - a) * i) / n) + 1 + 0.14 * (azar(i * 4.3) - 0.5), v = (i: number) => 0.12 + 0.05 * (azar(i * 6.1) - 0.5);
    m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L: P.L, g: g(P, 0), g1: g(P, P.L) };
    for (let i = 0; i < n; i++) { const s = a + ((b - a) * i) / n, t = a + ((b - a) * (i + 1)) / n; m.quad(P.en(s, tope(i) - 1.4, v(i)), P.en(t, tope(i + 1) - 1.4, v(i + 1)), P.en(t, tope(i + 1), v(i + 1)), P.en(s, tope(i), v(i)), '#a98772', [P.nx, 0, P.nz]); }
    m.marco = null;
    m.con(MAT.piedra, () => { for (let i = 0; i < n; i++) { const s = a + ((b - a) * i) / n, t = a + ((b - a) * (i + 1)) / n; m.quad(P.en(s, tope(i), v(i)), P.en(t, tope(i + 1), v(i + 1)), P.en(t, tope(i + 1) + 0.1, 0), P.en(s, tope(i) + 0.1, 0), '#b08e78', [P.nx, 1, P.nz]); } });
    m.marco = antes;
  }
  // Ventana: jambas de dos piezas, dintel de una pieza con los hombros caídos, vierteaguas y reja.
  const a = E.L - 3.95, b = E.L - 3.2, h0 = y + 2, h1 = y + 3.5, cx = (a + b) / 2;
  m.con(MAT.piedra, () => {
    for (const l of [-1, 1]) { const e = l < 0 ? a : b; for (const [p, q, w, c] of [[h0, h0 + 0.7, 0.34, SIL[0]], [h0 + 0.71, h1, 0.27, SIL[1]]] as [number, number, number, string][]) E.caja(m, Math.min(e, e + l * w), Math.max(e, e + l * w), p, q, 0, 0.045, c); }
    E.caja(m, cx - 0.66, cx + 0.66, h1 + 0.005, h1 + 0.26, 0, 0.05, SIL[2]); E.caja(m, cx - 0.46, cx + 0.46, h1 + 0.265, h1 + 0.4, 0, 0.046, SIL[2]); E.caja(m, cx - 0.6, cx + 0.6, h0 - 0.16, h0 - 0.005, 0, 0.07, SIL[0]);
  });
  m.con(MAT.metal, () => { const c = '#4b3a33', i0 = a + 0.13, i1 = b - 0.13, u = h0 + 0.13, v = h1 - 0.13; for (let k = 0; k < 5; k++) { const s = i0 + ((i1 - i0) * k) / 4; E.caja(m, s - 0.01, s + 0.01, u, v, 0.078, 0.098, c); } for (const f of [0, 0.34, 0.67, 1]) { const h = u + (v - u) * f; E.caja(m, i0 - 0.03, i1 + 0.03, h - 0.012, h + 0.012, 0.082, 0.106, c); } });
}
