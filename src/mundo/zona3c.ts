/** Zona 3, remates: balaustrada y cancela de la casa amarilla y hierba alta del huerto de Soledad 21 (foto del Catastro).
 *  El sitio de la cancela sale de encajar la foto con la planta del Catastro (margen, medio metro). Altos estimados. */
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import type { Segmento } from './edificios';

const BLANCO = '#e4ddcc', CREMA = '#d3c6a8', HIERRO = '#1d1d1f';

export function sueltos3c(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  // vista desde la carretera: a izquierda (norte), b derecha (sur)
  const a = [-31.6, 137.4], b = [-23.7, 157], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  const P = new Pared(b[0], b[1], -ux, -uz, L), cota = (u: number) => suelo(a[0] + ux * u, a[1] + uz * u), pt = (u: number, y: number, d: number): V3 => P.en(L - u, y, d);
  const G0 = 11.05, G1 = 12.35, PI = 0.45, PER = [[0, 0.045], [0.1, 0.045], [0.13, 0.03], [0.26, 0.058], [0.4, 0.03], [0.46, 0.042], [0.52, 0.042]];
  const viga = (u0: number, u1: number, y0: number, y1: number, h: number, w: number) => { // pasamanos y zócalo, siguiendo la cuesta
    const q = (u: number, y: number, d: number) => pt(u, y + (u === u0 ? y0 : y1), d), c = BLANCO;
    m.quad(q(u0, 0, w), q(u1, 0, w), q(u1, h, w), q(u0, h, w), c, [P.nx, 0, P.nz]); m.quad(q(u0, 0, -w), q(u1, 0, -w), q(u1, h, -w), q(u0, h, -w), c, [-P.nx, 0, -P.nz]);
    m.quad(q(u0, h, -w), q(u1, h, -w), q(u1, h, w), q(u0, h, w), c, [0, 1, 0]); m.quad(q(u0, 0, -w), q(u1, 0, -w), q(u1, 0, w), q(u0, 0, w), c, [0, -1, 0]);
  };
  m.con(MAT.enfoscado, () => {
    for (const [i, f] of [[0.05, G0 - PI], [G1 + PI, L - 0.05]]) {
      const n = Math.ceil((f - i) / 2.6);
      for (let k = 0; k < n; k++) {
        const u0 = i + ((f - i) * k) / n, u1 = i + ((f - i) * (k + 1)) / n, y0 = cota(u0) + 0.93, y1 = cota(u1) + 0.93, B = Math.round((u1 - u0) / 0.27);
        viga(u0, u1, y0, y1, 0.13, 0.11); viga(u0, u1, y0 + 0.65, y1 + 0.65, 0.1, 0.12);
        for (const u of k === n - 1 ? [u0, u1] : [u0]) { const y = cota(u) + 0.93; P.caja(m, L - u - 0.1, L - u + 0.1, y, y + 0.79, -0.13, 0.13, BLANCO); }
        for (let j = 0; j < B; j++) {
          const t = (j + 0.5) / B, u = u0 + (u1 - u0) * t, y = y0 + (y1 - y0) * t + 0.13, S = 6;
          for (let r = 0; r + 1 < PER.length; r++) for (let q = 0; q < S; q++) {
            const g = (q * 2 * Math.PI) / S, h = ((q + 1) * 2 * Math.PI) / S, c = (e: number, w: number[]): V3 => pt(u + Math.cos(e) * w[1], y + w[0], Math.sin(e) * w[1]), M = (g + h) / 2;
            m.quad(c(g, PER[r]), c(h, PER[r]), c(h, PER[r + 1]), c(g, PER[r + 1]), BLANCO, [ux * Math.cos(M) + P.nx * Math.sin(M), 0, uz * Math.cos(M) + P.nz * Math.sin(M)]);
          }
        }
      }
    }
    for (const u of [G0 - PI, G1]) { const s = L - u - PI, y = cota(u + PI / 2); P.caja(m, s, s + PI, y - 0.3, y + 1.75, -0.22, 0.24, CREMA); P.caja(m, s - 0.05, s + PI + 0.05, y + 1.75, y + 1.84, -0.28, 0.3, BLANCO); }
    { const u = G1 + PI + 0.3, y = cota(u); P.caja(m, L - u - 0.19, L - u + 0.19, y + 0.5, y + 0.78, 0.17, 0.2, '#e9e8e4'); }
  });
  const g = Math.max(cota(G0), cota(G1)); // cancela de dos hojas, con el remate curvo
  m.con(MAT.hormigon, () => P.caja(m, L - G1, L - G0, g - 0.4, g + 0.05, -0.25, 0.25, '#8f8b84'));
  m.con(MAT.metal, () => {
    const N = 12, w = G1 - G0 - 0.06, alto = (t: number) => 1.55 + 0.2 * Math.sin(Math.PI * t), s = (t: number) => L - G1 + 0.03 + w * t, y = g + 0.1;
    for (let i = 0; i <= N; i++) { const t = i / N, r = i === 0 || i === N || i === N / 2 ? 0.02 : 0.009; P.caja(m, s(t) - r, s(t) + r, y, y + alto(t), -r, r, HIERRO); if (i < N) for (const h of [0, 1]) { const p = (e: number, o: number, d: number): V3 => P.en(s(e), y + alto(e) - 0.16 * h + o, d); m.quad(p(t, 0, 0.014), p((i + 1) / N, 0, 0.014), p((i + 1) / N, 0.028, 0.014), p(t, 0.028, 0.014), HIERRO, [P.nx, 0, P.nz]); m.quad(p(t, 0, -0.014), p((i + 1) / N, 0, -0.014), p((i + 1) / N, 0.028, -0.014), p(t, 0.028, -0.014), HIERRO, [-P.nx, 0, -P.nz]); } }
    P.caja(m, s(0), s(1), y, y + 0.03, -0.014, 0.014, HIERRO); P.caja(m, s(0), s(1), y + 0.62, y + 0.65, -0.014, 0.014, HIERRO); P.caja(m, s(0.03), s(0.97), y + 0.03, y + 0.62, -0.006, 0.006, HIERRO);
  });
  { const q = (u: number) => [a[0] + ux * u, a[1] + uz * u]; segs.push([...q(G0 - PI), ...q(G1 + PI)] as unknown as Segmento); }

  // Hierba alta y seca del huerto elevado: asoma por encima del murete; se deja libre el paso a la puerta.
  const A = [-34.3, 122.7], l = 14.27, vx = 4.9 / l, vz = 13.4 / l;
  m.con(MAT.liso, () => { for (let i = 0; i < 62; i++) {
    const u = 0.3 + azar(i * 3.1) * 13.6, d = 0.9 + azar(i * 5.7) * 0.95; if (Math.abs(u - 5.8) < 0.75) continue;
    const x = A[0] + vx * u - vz * d, z = A[1] + vz * u + vx * d, y = suelo(x, z) - 0.03, verde = azar(i * 2.3) < 0.28;
    for (let k = 0; k < 15; k++) {
      const n = i * 31 + k, e = azar(n) * 6.28, r = azar(n + 0.4) * 0.16, h = (verde ? 0.85 : 1.15) + azar(n + 0.7) * 0.45, o = 0.12 + azar(n + 0.2) * 0.22, w = 0.012, cx = x + Math.cos(e) * r, cz = z + Math.sin(e) * r, c = matiz(verde ? '#74803f' : '#b29a66', azar(n * 1.7), 0.18);
      const T: V3 = [cx + Math.cos(e) * o, y + h, cz + Math.sin(e) * o], p: V3 = [cx - Math.sin(e) * w, y, cz + Math.cos(e) * w], q: V3 = [cx + Math.sin(e) * w, y, cz - Math.cos(e) * w];
      for (const s of [1, -1]) m.tri(p, q, T, c, [Math.cos(e) * s, 0.4, Math.sin(e) * s]);
      if (!verde && k % 2) { const f = (v: number, j: number): V3 => [T[0] - Math.sin(e) * v, T[1] + j, T[2] + Math.cos(e) * v]; for (const s of [1, -1]) m.tri(f(-0.03, -0.16), f(0.03, -0.13), f(0, 0.05), c, [Math.cos(e) * s, 0.3, Math.sin(e) * s]); } // espiga
    }
  } });
}
