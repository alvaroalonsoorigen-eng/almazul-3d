/** Almazul, manzana 12317, tercera parte: traseras del Ayuntamiento y de Castillo 1 a 3, patio de Colmenas 23 y porche del edificio público.
 *  Fotos del Catastro (otoño de 2017), Street View (abril de 2024), foto aérea y láser del IGN. Sitios medidos sobre las esquinas; tamaños pequeños, estimados. */
import type { Datos } from '../datos';
import { antena, placa } from './carpinteria';
import { alero, type Segmento } from './edificios';
import { type Malla, MAT, type V3 } from './malla';
import { Pared } from './pared';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
/** Pared vista de frente: de la esquina izquierda a la derecha. `S` pasa de metros desde la izquierda a metros de la pared. */
const vista = (izq: P2, der: P2) => { const L = Math.hypot(izq[0] - der[0], izq[1] - der[1]), u: P2 = [(izq[0] - der[0]) / L, (izq[1] - der[1]) / L]; return { P: new Pared(der[0], der[1], u[0], u[1], L), S: (s: number) => L - s, L }; };

export function zona9b(d: Datos, suelo: Suelo, m: Malla, segs: Segmento[]) {
  const pie = (P: Pared, s: number, f = 0.4) => { const [x, , z] = P.en(s, 0, f); return suelo(x, z); };
  const alto = (id: string) => { const e = d.edificios.find((q) => q.id === id); return e ? e.h1 + alero(e) : null; };
  /** Hoja de chapa acanalada con su marco; `a` y `b` en metros desde la izquierda. */
  const chapa = (P: Pared, S: (s: number) => number, a: number, b: number, y0: number, y1: number, c: string, surco: string, paso: number, postigo?: P2) => m.con(MAT.metal, () => {
    P.caja(m, S(b), S(a), y0, y1, 0, 0.014, surco); const n = Math.max(3, Math.round((b - a) / paso)), w = (b - a) / n;
    for (let k = 0; k < n; k++) P.caja(m, S(a + (k + 0.86) * w), S(a + (k + 0.14) * w), y0 + 0.03, y1 - 0.03, 0.014, 0.03, c);
    for (const [q, r] of [[a - 0.05, a], [b, b + 0.05]]) P.caja(m, S(r), S(q), y0, y1 + 0.05, 0, 0.045, surco); P.caja(m, S(b), S(a), y1, y1 + 0.05, 0, 0.045, surco);
    if (postigo) { const [q, r] = postigo, h = Math.min(y1 - 0.25, y0 + 1.95), t = 0.022; for (const [e, f, g, i] of [[q, q + t, y0 + 0.12, h], [r - t, r, y0 + 0.12, h], [q, r, h, h + t], [q, r, y0 + 0.12 - t, y0 + 0.12]]) P.caja(m, S(f), S(e), g, i, 0.03, 0.036, surco); P.caja(m, S(q + 0.12), S(q + 0.06), y0 + 0.95, y0 + 1.1, 0.036, 0.06, '#3a3b3c'); } });

  // Castillo 1: portón de chapa verde acanalada, con su puertecilla, y el 1 en el machón izquierdo.
  { const { P, S } = vista([-77.1, -78.9], [-73.5, -81.5]), a = 0.5, b = 3.98, y = Math.min(pie(P, S(a)), pie(P, S(b))) + 0.14, g = Math.max(pie(P, S(a)), pie(P, S(b))) + 0.14; chapa(P, S, a, b, y, g + 3.0, '#6bb34b', '#559a3c', 0.1, [2.0, 2.85]); m.con(MAT.metal, () => { P.caja(m, S(b + 0.05), S(b - 0.03), y, g + 3.05, 0, 0.05, '#1c2a1a'); P.caja(m, S(b), S(a), g + 2.96, g + 3.05, 0, 0.05, '#1c2a1a'); });
    placa(m, P, [{ a: S(0.38), b: S(0.06), y0: g, y1: g + 1.9 }], 1, g); }
  // Castillo 3: portón de chapa marfil con puertecilla, y el 3 encima.
  { const { P, S } = vista([-70.7, -83.3], [-68.9, -85.6]), a = 0.2, b = 2.6, y = Math.min(pie(P, S(a)), pie(P, S(b))) + 0.14, g = Math.max(pie(P, S(a)), pie(P, S(b))) + 0.14; chapa(P, S, a, b, y, g + 2.2, '#e2dcbc', '#b5ae90', 0.12, [0.95, 1.65]); placa(m, P, [{ a: S(b), b: S(a), y0: g, y1: g + 2.08 }], 3, g); }

  // Trasera del Ayuntamiento a Castillo: puerta de chapa gris junto al ventanuco.
  { const { P, S } = vista([-73.6, -72.6], [-75.3, -76]), a = 1.45, b = 2.95, y = Math.min(pie(P, S(a)), pie(P, S(b))) + 0.14; chapa(P, S, a, b, y, y + 2.15, '#98a3ad', '#6d7780', 0.11); }

  // Trasera del Ayuntamiento: el cuerpo que queda entre la casa de la plaza y la dependencia de Castillo (Catastro y láser), y la ventana y el tubo de humos de arriba.
  { const A: P2 = [-93.1, -79.3], L0 = Math.hypot(10, 18), u: P2 = [10 / L0, 18 / L0], n: P2 = [-u[1], u[0]], G = (s: number, v: number): P2 => [A[0] + u[0] * s + n[0] * v, A[1] + u[1] * s + n[1] * v], y = suelo(...G(11, 1)) + 0.05, ROSA = '#e2b094', y0 = y - 2, h = (v: number) => y + 6.05 + 0.22 * (v + 4.6), N: V3 = [-n[0], 0, -n[1]], U: V3 = [u[0], 0, u[1]], M: V3 = [-u[0], 0, -u[1]], q = Math.hypot(1, 0.22), t: V3 = [(-n[0] * 0.22) / q, 1 / q, (-n[1] * 0.22) / q];
    const s0 = L0 - 7.86, s1 = L0 - 6.8, s2 = L0 - 2.66, a = -4.55, b = -7.42, c = -8.38, V = (s: number, v: number, o?: number): V3 => { const p = G(s, v); return [p[0], o ?? h(v), p[1]]; };
    const muro = (p: P2, r: P2, w: V3) => { m.quad(V(...p, y0), V(...r, y0), V(...r), V(...p), ROSA, w); segs.push([...G(...p), ...G(...r)]); };
    m.con(MAT.enfoscado, () => { muro([s0, a], [s0, b], M); muro([s0, b], [s1, b], N); muro([s1, b], [s1, c], M); muro([s1, c], [s2, c], N); muro([s2, c], [s2, a], U); });
    m.con(MAT.teja, () => { for (const [p, r, v] of [[s0 - 0.12, s1, b - 0.15], [s1, s2 + 0.12, c - 0.1]]) { const e = (s: number, w: number): V3 => { const g = V(s, w); return [g[0], g[1] + 0.08, g[2]]; }; m.quad(e(p, a), e(r, a), e(r, v), e(p, v), '#8a7664', t); } });
    m.con(MAT.barro, () => { for (const [p, r, v] of [[s0 - 0.12, s1, b - 0.15], [s1, s2 + 0.12, c - 0.1]]) m.quad(V(p, v), V(r, v), V(r, v, h(v) + 0.08), V(p, v, h(v) + 0.08), '#8d6552', N); m.quad(V(s2 + 0.12, a), V(s2 + 0.12, c - 0.1), V(s2 + 0.12, c - 0.1, h(c - 0.1) + 0.08), V(s2 + 0.12, a, h(a) + 0.08), '#8d6552', U); });
    const i = G(L0, -4.6), e = G(L0 - 7.9, -4.6), { P, S } = vista([i[0], i[1]], [e[0], e[1]]), g = y + 6.25; m.con(MAT.enfoscado, () => P.caja(m, S(5.95), S(4.85), g - 0.06, g, 0, 0.05, '#c99a80')); m.con(MAT.vidrio, () => P.plano(m, S(5.85), S(4.95), g, g + 0.72, 0.012, '#262a2e'));
    m.con(MAT.metal, () => { for (const [p, r, k, l] of [[4.95, 5.0, 0, 0.72], [5.8, 5.85, 0, 0.72], [5.375, 5.425, 0, 0.72], [4.95, 5.85, 0, 0.05], [4.95, 5.85, 0.67, 0.72]]) P.caja(m, S(r), S(p), g + k, g + l, 0.012, 0.035, '#3a3b3f'); P.caja(m, S(6.98), S(6.84), y + 6.05, y + 8.0, 0.1, 0.24, '#b9bdc0'); P.caja(m, S(7.01), S(6.81), y + 8.0, y + 8.06, 0.07, 0.27, '#9da2a6'); }); }

  // Cuerpo bajo de teja entre el Ayuntamiento y el portón verde: no está en el Catastro; se ve en su foto, en la aérea y en el láser (unos 3 m).
  { const A: P2 = [-82.08, -74.72], B: P2 = [-77.1, -78.9], { P, S, L } = vista(A, B), f = [0, L / 2, L].map((s) => pie(P, s, 0.5)), bajo = Math.min(...f), y = Math.max(...f), lo = y + 2.2, k = 0.25, c = '#e6b79b';
    const q = (x: number, z: number) => -((x - P.x) * P.nx + (z - P.z) * P.nz), T = (x: number, z: number, o: number): V3 => [x, lo + 0.06 + k * q(x, z) + o, z];
    const F0 = P.en(L + 0.0, 0, 0.32), F1 = P.en(0, 0, 0.32), r = Math.hypot(1, k), n: V3 = [(P.nx * k) / r, 1 / r, (P.nz * k) / r];
    const base: P2[] = [[F0[0], F0[2]], [-84.7, -73.35], [-87.6, -78.85], [-82.65, -82.35], [-80.25, -84.05], [F1[0], F1[2]]];
    const a = S(L - 0.95), e = S(L - 2.05); // reja, contada desde la esquina del portón
    m.con(MAT.enfoscado, () => { const cara = (s0: number, s1: number, h0: number, h1: number) => m.quad(P.en(s0, h0, 0), P.en(s1, h0, 0), P.en(s1, h1, 0), P.en(s0, h1, 0), c, [P.nx, 0, P.nz]), y0 = y + 0.4, y1 = y + 1.6;
      cara(0, a, bajo - 0.5, lo + 0.06); cara(e, L, bajo - 0.5, lo + 0.06); cara(a, e, bajo - 0.5, y0); cara(a, e, y1, lo + 0.06);
      for (const [s, w] of [[a, 1], [e, -1]]) m.quad(P.en(s, y0, 0), P.en(s, y1, 0), P.en(s, y1, -0.16), P.en(s, y0, -0.16), c, [P.ux * w, 0, P.uz * w]); m.quad(P.en(a, y0, 0), P.en(e, y0, 0), P.en(e, y0, -0.16), P.en(a, y0, -0.16), '#c99b82', [0, 1, 0]); m.quad(P.en(a, y1, 0), P.en(e, y1, 0), P.en(e, y1, -0.16), P.en(a, y1, -0.16), '#b98d76', [0, -1, 0]);
      P.caja(m, 0.01, L - 0.01, bajo - 0.5, y + 0.3, 0, 0.022, '#b4694a'); });
    m.con(MAT.vidrio, () => P.plano(m, a, e, y + 0.4, y + 1.6, -0.15, '#24272a'));
    m.con(MAT.metal, () => { for (let i = 0; i < 10; i++) { const s = a + 0.04 + ((e - a - 0.08) * i) / 9; P.caja(m, s - 0.008, s + 0.008, y + 0.4, y + 1.6, -0.03, -0.014, '#1d1d1f'); } for (const h of [0.5, 1.0, 1.5]) P.caja(m, a, e, y + h - 0.012, y + h + 0.012, -0.045, -0.03, '#1d1d1f'); });
    m.con(MAT.teja, () => { for (let i = 1; i + 1 < base.length; i++) m.tri(T(...base[0], 0.09), T(...base[i], 0.09), T(...base[i + 1], 0.09), '#8a7664', n); });
    m.con(MAT.barro, () => { m.quad(T(...base[0], 0), T(...base[5], 0), T(...base[5], 0.09), T(...base[0], 0.09), '#8d6552', [P.nx, 0, P.nz]); const i0 = P.en(L, 0, 0), i1 = P.en(0, 0, 0); m.quad(T(...base[0], 0), T(...base[5], 0), T(i1[0], i1[2], 0), T(i0[0], i0[2], 0), '#7a5a48', [-n[0], -n[1], -n[2]]);
      const N = Math.round(L / 0.2); for (let i = 0; i < N; i++) { const s = ((i + 0.5) * L) / N, h = lo + 0.06 - k * 0.32; P.caja(m, s - 0.07, s + 0.07, h + 0.03, h + 0.12, 0.3, 0.36, i % 3 ? '#b07f62' : '#c0937a'); } });
    segs.push([...A, ...B]);
    // Pared alta de detrás (Mayor 8): junta de cemento, remate de ladrillo, mancha roja y antena en la esquina.
    const V = vista([-87.8, -78.7], [-82.6, -82.4]), h = alto('1231724WM7013S_part1'), t = lo + 0.15 + k * 5.95; if (h !== null && h - t > 1) { m.con(MAT.enfoscado, () => { V.P.caja(m, 0.02, V.L - 0.02, t + 0.95, t + 0.975, 0, 0.012, '#a79f8c'); V.P.caja(m, V.S(1.15), V.S(1.0), t - 0.1, t + 0.93, 0, 0.012, '#a8462f'); });
      m.con(MAT.barro, () => { const N = Math.round(V.L / 0.26); for (let i = 0; i < N; i++) V.P.caja(m, ((i + 0.12) * V.L) / N, ((i + 0.88) * V.L) / N, h - 0.34, h - 0.24, 0, 0.03, i % 2 ? '#b8745a' : '#a9654c'); }); const p = V.P.en(V.S(0.5), 0, -0.4); antena(m, p[0], h + 0.05, p[2], 0.6, 1.3); } }

  // Porche del edificio público: segundo ventanuco, cuadrado y con marco blanco, en la cara de dentro del muro izquierdo.
  { const { P: F, S, L } = vista([-102, -98], [-98.5, -90.7]), y1 = alto('1231726WM7013S_part1'); if (y1 !== null && L > 6) { const o = F.en(S(0.35), 0, 0), i = F.en(S(0.35), 0, -3.5), { P, S: Q } = vista([o[0], o[2]], [i[0], i[2]]), y = y1 - 3.1 + 1.95, a = 0.3, b = 0.82, w = 0.075;
    m.con(MAT.vidrio, () => P.plano(m, Q(b), Q(a), y, y + 0.46, 0.012, '#2b3336')); m.con(MAT.plastico, () => { for (const [q, r, g, h] of [[a - w, a, -w, 0.46 + w], [b, b + w, -w, 0.46 + w], [a, b, -w, 0], [a, b, 0.46, 0.46 + w]]) P.caja(m, Q(r), Q(q), y + g, y + h, 0, 0.03, '#e8e9e8'); }); } }
}
