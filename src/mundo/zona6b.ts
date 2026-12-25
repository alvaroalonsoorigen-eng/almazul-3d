/** Manzana 13312: revoco de la tapia de 1331203 a la calle (Street View, abril de 2024). De Colmenas 54 no se toca nada. */
import { azar } from '../datos';
import { type Malla, type V3 } from './malla';
import { Pared } from './pared';

const onda = (x: number) => { const a = Math.floor(x), t = x - a, s = t * t * (3 - 2 * t); return azar(a * 5.17) * (1 - s) + azar((a + 1) * 5.17) * s - 0.5; };

export function zona6b(suelo: (x: number, z: number) => number, m: Malla) {
  // Vista desde la calle: a la izquierda, revoco de barro gastado con la piedra al aire por abajo; a la derecha, encima, cemento gris.
  const A = [-12.1, -168.05], B = [-0.4, -166.3], L = Math.hypot(B[0] - A[0], B[1] - A[1]), P = new Pared(B[0], B[1], (A[0] - B[0]) / L, (A[1] - B[1]) / L, L), D = 0.5 / 2 + 0.012, N: V3 = [P.nx, 0, P.nz];
  const g = (u: number) => { const [x, , z] = P.en(L - u, 0, D + 0.05); return suelo(x, z); };
  // el remate de la tapia va recto de punta a punta: el revoco llega justo debajo, no a una altura fija sobre la calle
  const ya = suelo(A[0], A[1]) + 2.05, yb = suelo(B[0], B[1]) + 2.05, tope = (u: number) => ya + ((yb - ya) * u) / L - g(u), e = (u: number, h: number, d: number) => P.en(L - u, g(u) + h, d);
  const antes = m.marco; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 57, L, g: g(L), g1: g(0) };
  const pie = (u: number) => Math.max(-0.05, 0.6 + 0.8 * onda(u * 1.1) + 0.22 * onda(u * 4.3) + 0.08 * onda(u * 11) + 1.7 * Math.max(0, 1 - u / 1.5) ** 1.6), I = 0.04, J = 6.9, n = 60;
  for (let i = 0; i < n; i++) { const a = I + ((J - I) * i) / n, b = I + ((J - I) * (i + 1)) / n; m.quad(e(a, Math.min(pie(a), tope(a)), D), e(b, Math.min(pie(b), tope(b)), D), e(b, tope(b), D), e(a, tope(a), D), '#9a7c62', N); }
  m.marco = { ...m.marco, tipo: 3 };
  const borde = (h: number) => 6.2 + 0.9 * onda(h * 1.9 + 3) + 0.25 * onda(h * 7), F = 18, C = 6;
  for (let j = 0; j < F; j++) { const p = j / F, q = (j + 1) / F, y = (u: number, f: number) => (f ? tope(u) * f : -0.05); for (let i = 0; i < C; i++) { const u = (h: number, k: number) => borde(h * 2) + ((L - 0.04 - borde(h * 2)) * k) / C, w = (f: number, k: number) => e(u(f, k), y(u(f, k), f), D + 0.007); m.quad(w(p, i), w(p, i + 1), w(q, i + 1), w(q, i), '#a89f94', N); } }
  m.marco = antes;
}
