/** Piezas de detalle fino para los edificios singulares: muros con huecos de verdad, zócalos con aparejo, campanas, bocas de teja y banderas. */
import { azar } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';
import type { P2 } from './kit';

/** Hueco de un muro: centro, ancho y alturas. `d` es el fondo, `der` lo que se cierra hacia dentro y `arco` lo remata en medio punto. */
export type Vano = { s: number; w: number; h0: number; h1: number; d?: number; der?: number; arco?: boolean; j?: string };

/** Pared vista desde fuera, de izquierda a derecha. */
export const pared = (izq: P2, der: P2) => { const l = Math.hypot(der[0] - izq[0], der[1] - izq[1]), p = new Pared(izq[0], izq[1], (der[0] - izq[0]) / l, (der[1] - izq[1]) / l, l); p.nx = -p.uz; p.nz = p.ux; return p; };

/** Muro de h0 a h1 con sus huecos abiertos y las mochetas por dentro. Los huecos no pueden coincidir en vertical. */
export function muroVanos(m: Malla, izq: P2, der: P2, y: number, h0: number, h1: number, vanos: Vano[], c: string, tipo: number, g?: number) {
  const P = pared(izq, der), n: V3 = [P.nx, 0, P.nz], U: V3 = [P.ux, 0, P.uz], V_: V3 = [-P.ux, 0, -P.uz], mat = tipo === 3 ? MAT.enfoscado : MAT.piedra;
  const cara = (a: number, b: number, ya: number, yb: number, za: number, zb: number) => {
    if (b - a < 1e-3) return;
    m.marco = { ox: izq[0], oz: izq[1], ux: P.ux, uz: P.uz, tipo, L: P.L, g };
    m.quad(P.en(a, y + ya, 0), P.en(b, y + yb, 0), P.en(b, y + zb, 0), P.en(a, y + za, 0), c, n); m.marco = null;
  };
  let s = 0;
  for (const v of [...vanos].sort((a, b) => a.s - b.s)) {
    const r = v.w / 2, a = v.s - r, b = v.s + r, D = v.d ?? 0.25, e = v.der ?? 0, j = v.j ?? c, N = v.arco ? 12 : 1, yr = v.arco ? v.h1 - r : v.h1;
    cara(s, a, h0, h0, h1, h1); if (v.h0 > h0) cara(a, b, h0, h0, v.h0, v.h0);
    const q = (x: number, h: number, dd: number): V3 => { const k = dd ? 1 - e / r : 1; return P.en(v.s + (x - v.s) * k, y + (dd ? yr + (h - yr) * (h > yr ? k : 1) + (h <= v.h0 + 1e-6 ? e * 0.6 : 0) : h), dd ? -D : 0); };
    m.con(mat, () => {
      m.quad(q(a, v.h0, 0), q(a, yr, 0), q(a, yr, 1), q(a, v.h0, 1), j, U); m.quad(q(b, v.h0, 0), q(b, yr, 0), q(b, yr, 1), q(b, v.h0, 1), j, V_);
      m.quad(q(a, v.h0, 0), q(b, v.h0, 0), q(b, v.h0, 1), q(a, v.h0, 1), j, [0, 1, 0]);
    });
    let ant: P2 = [a, yr];
    for (let k = 1; k <= N; k++) {
      const an = Math.PI - (Math.PI * k) / N, p: P2 = v.arco ? [v.s + Math.cos(an) * r, yr + Math.sin(an) * r] : [b, yr];
      cara(ant[0], p[0], ant[1], p[1], h1, h1);
      const o = ant; m.con(mat, () => m.quad(q(o[0], o[1], 0), q(p[0], p[1], 0), q(p[0], p[1], 1), q(o[0], o[1], 1), j, [0, -1, 0])); ant = p;
    }
    s = b;
  }
  cara(s, P.L, h0, h0, h1, h1);
  return P;
}

/** Vidriera emplomada al fondo de un hueco en arco. */
export function vidriera(d: Malla, P: Pared, y: number, v: Vano, vidrio: string) {
  const e = v.der ?? 0, r = v.w / 2 - e, h0 = y + v.h0 + e * 0.6, h1 = y + v.h1 - e, D = -(v.d ?? 0.25) + 0.01, yr = h1 - r;
  d.con(MAT.vidrio, () => P.arco(d, v.s, r * 2, h0, h1, D, vidrio));
  const alto = (x: number) => yr + Math.sqrt(Math.max(0, r * r - x * x));
  d.con(MAT.metal, () => {
    for (const x of [-r / 3, r / 3]) P.plano(d, v.s + x - 0.006, v.s + x + 0.006, h0, alto(x), D + 0.012, '#3a3b3e');
    for (let h = h0 + 0.22; h < h1 - 0.05; h += 0.22) { const a = h > yr ? Math.sqrt(Math.max(0, r * r - (h - yr) ** 2)) : r; P.plano(d, v.s - a, v.s + a, h - 0.005, h + 0.005, D + 0.012, '#3a3b3e'); }
    for (const h of [h0 + 0.5, h0 + 1.05]) if (h < yr) P.caja(d, v.s - r, v.s + r, h, h + 0.018, D + 0.012, D + 0.05, '#2c2c2f');
  });
}

/** Zócalo que sobresale con el mismo aparejo del muro y el canto en bisel. `sin` son los lados que no se dibujan. */
export function zocalo(m: Malla, r: P2[], e: P2[], y0: number, y1: number, bis: number, c: string, tipo: number, fuera: (k: number) => V3, sin: number[] = []) {
  r.forEach((_, k) => {
    if (sin.includes(k)) return;
    const j = (k + 1) % r.length, a = e[k], b = e[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = fuera(k);
    m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo, L };
    m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c, n); m.marco = null;
    m.con(MAT.piedra, () => m.quad([a[0], y1, a[1]], [b[0], y1, b[1]], [r[j][0], y1 + bis, r[j][1]], [r[k][0], y1 + bis, r[k][1]], c, [0, 1, 0]));
  });
}

/** Campana de bronce colgada de su yugo de madera, con el eje a lo largo de la pared. */
export function campana(m: Malla, P: Pared, s: number, y: number, d: number, r: number, h: number) {
  const N = 14, F: P2[] = [[1, 0], [0.97, 0.07], [0.8, 0.22], [0.66, 0.5], [0.6, 0.8], [0.45, 0.95], [0.12, 1]], v = (k: number, q: P2): V3 => { const a = (k / N) * 6.2832; return P.en(s + Math.cos(a) * q[0] * r, y + q[1] * h, d + Math.sin(a) * q[0] * r); };
  m.con(MAT.metal, () => {
    for (let k = 0; k < N; k++) { const a = ((k + 0.5) / N) * 6.2832, n: V3 = [P.ux * Math.cos(a) + P.nx * Math.sin(a), 0.15, P.uz * Math.cos(a) + P.nz * Math.sin(a)]; for (let i = 0; i + 1 < F.length; i++) m.quad(v(k, F[i]), v(k + 1, F[i]), v(k + 1, F[i + 1]), v(k, F[i + 1]), i % 3 === 1 ? '#6f7a62' : '#5f6a55', n); }
    P.caja(m, s - 0.02, s + 0.02, y - 0.1, y + 0.3, d - 0.02, d + 0.02, '#2c2a28');
    P.caja(m, s - r * 1.35, s + r * 1.35, y + h + 0.06, y + h + 0.1, d - 0.02, d + 0.02, '#2c2a28');
  });
  m.con(MAT.madera, () => { P.caja(m, s - r * 0.95, s + r * 0.95, y + h, y + h + 0.15, d - 0.08, d + 0.08, '#4c3a2b'); P.caja(m, s - r * 0.6, s + r * 0.6, y + h + 0.15, y + h + 0.3, d - 0.07, d + 0.07, '#443327'); });
}

/** Bocas de teja a lo largo de un alero: a y b son los extremos del borde y `sube` la pendiente (altura por metro hacia dentro). Debajo corre la torta de mortero que las asienta. */
export function bocas(d: Malla, a: P2, b: P2, y: number, sube: number, sale = 0.05) {
  const P = pared(a, b), n = Math.max(1, Math.round(P.L / 0.21)), p = P.L / n, T = ['#b98b6b', '#a87658', '#c49b7b', '#b07f60'], N: V3 = [P.nx, 0, P.nz], K = 4, D = -0.38;
  d.con(MAT.enfoscado, () => P.plano(d, 0, P.L, y - 0.145, y - 0.03, 0.006, '#b39a80'));
  d.con(MAT.barro, () => {
    for (let k = 0; k < n; k++) {
      const s = (k + 0.5) * p + 0.012 * (azar(k * 5 + a[0]) - 0.5), r = p * 0.47, f = sale + 0.035 * azar(k * 3 + a[0]), y0 = y - 0.055 + 0.012 * azar(k * 13), c = T[Math.floor(azar(k * 7 + a[1]) * 4)], osc = matiz(c, 0.1, 0.12);
      const q = (g: number, e: number, v: number) => P.en(s - Math.cos(g) * r * e, y0 + Math.sin(g) * r * 1.02 * e - (v - f) * sube, v);
      for (let i = 0; i < K; i++) {
        const g = (Math.PI * i) / K, h = (Math.PI * (i + 1)) / K, w = (g + h) / 2;
        d.quad(q(g, 1, f), q(h, 1, f), q(h, 0.88, D), q(g, 0.88, D), c, [-P.ux * Math.cos(w), Math.sin(w), -P.uz * Math.cos(w)]);
        d.quad(q(g, 1, f), q(h, 1, f), q(h, 0.8, f), q(g, 0.8, f), osc, N);
        d.tri(P.en(s, y0, f - 0.006), q(g, 0.82, f - 0.006), q(h, 0.82, f - 0.006), '#3d2a20', N);
      }
    }
  });
}

/** Bandera colgada de un mástil inclinado: `color(u, v)` va de la punta al pie del mástil y del mástil hacia el vuelo. */
export function bandera(d: Malla, pie: V3, punta: V3, u: V3, color: (a: number, b: number) => string, sem: number, largo = 1.15, estrellas = false) {
  const nu = 12, nv = 9, H = 0.78, l = Math.hypot(punta[0] - pie[0], punta[1] - pie[1], punta[2] - pie[2]), D = [0, 1, 2].map((k) => (pie[k] - punta[k]) / l);
  const en = (a: number, b: number): V3 => { const t = 0.05 + a * H, g = b * (0.35 + 0.65 * a), o = (0.1 * Math.sin(a * 11 + sem + b * 1.6) + 0.3 * (0.35 + 0.65 * a)) * Math.min(1, b * 1.6), z = 0.05 * Math.sin(a * 7 + sem * 2) * b; return [0, 1, 2].map((k) => punta[k] + D[k] * t * (1 - 0.45 * b) + u[k] * o + (k === 1 ? -g * largo : -D[k] * z)) as V3; };
  d.con(MAT.tela, () => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu, b = j / nv, c = matiz(color(a + 0.5 / nu, b + 0.5 / nv), 0.5 + 0.5 * Math.sin(a * 11 + sem + b * 1.6), 0.13); d.quad(en(a, b), en(a + 1 / nu, b), en(a + 1 / nu, b + 1 / nv), en(a, b + 1 / nv), c, u); } });
  if (estrellas) d.con(MAT.plastico, () => { for (let k = 0; k < 12; k++) for (const g of [1, -1]) { const t = (k / 12) * 6.2832, a = 0.5 + 0.27 * Math.cos(t), b = 0.45 + 0.24 * Math.sin(t), f = (x: number, y: number): V3 => { const p = en(a + x, b + y); return [p[0] + u[0] * 0.006 * g, p[1], p[2] + u[2] * 0.006 * g]; }; d.quad(f(-0.035, 0), f(0, -0.025), f(0.035, 0), f(0, 0.025), '#f0c93a', [u[0] * g, 0, u[2] * g]); } });
}
