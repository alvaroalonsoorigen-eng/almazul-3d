/** Edificios singulares de Almazul: iglesia de Nuestra Señora de la Blanca, Ayuntamiento, frontón y ermita.
 *  Planta del Catastro, alturas láser del IGN, Street View (abril de 2024) y fotos del Catastro. Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, HUECO, FORJA, MADERA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['1229501WM7012N', '1231721WM7018S', '1229502WM7012N', '002200900WM70C']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const ROJA = '#a07c66', ROJA_CLARA = '#b59a80', ROJA_OSC = '#80634f', TEJA_A = '#9a7257', ROSADO = '#d2b8ab', MALVA = '#7d6063', PERSIANA_N = '#26262a', VIDRIO = '#b9c4c6';
const AMARILLO = '#dcab45', CEMENTO = '#9b968b', OCRE = '#ad937a';

/** Atrio de la iglesia: explanada sostenida por la tapia, un metro por encima de la calle Soledad. */
export const ATRIO: P2[] = [[-49.6, -10.2], [-49.6, -3.3], [-48.5, -3.3], [-48.5, -1.2], [-45.6, 4.2], [-28.9, 0], [-29.1, -6], [-26.6, -11.5], [-28.8, -13.2], [-48.6, -10.4]];
export const cotaAtrio = (x: number) => -3.1 + (Math.max(-50, Math.min(-27, x)) + 50) * 0.033;

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [ROJA, ROJA_CLARA, ROJA_OSC]);
  const { muro, haciaFuera, ensanchar, banda, aPunta, inclinado, plano, arcada } = K;
  const piedra = (f: () => void) => m.con(MAT.piedra, f), v3 = (p: P2, h: number): V3 => [p[0], h, p[1]];
  const lados = (r: P2[], y0: number, y1: number, c: string, tipo: number, sin: number[] = [], choca = true) => r.forEach((a, k) => {
    const b = r[(k + 1) % r.length]; if (choca) seg.push([a[0], a[1], b[0], b[1]]);
    if (!sin.includes(k)) m.con(tipo === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => muro(a, b, y0, y0, y1, y1, c, tipo, haciaFuera(r, k)));
  });

  // ---------- iglesia de Nuestra Señora de la Blanca ----------
  {
    const F = (s: number, t: number): P2 => [-54 + 0.9925 * s - 0.122 * t, -9.9 - 0.122 * s - 0.9925 * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1]));
    const y = cotaAtrio(-42) + 0.12, hondo = y - 5, al = 11.2, S: V3 = [0.122, 0, 0.9925];
    const nave = R([[5.2, 0.4], [25.2, 0.2], [28.1, 3.6], [27.9, 8], [25, 11], [5.2, 11]]);
    lados(nave, hondo, y + al, ROJA, SILLERIA);
    banda(nave, y + al - 0.5, y + al - 0.25, 0.12, ROJA_CLARA); banda(nave, y + al - 0.25, y + al, 0.26, ROJA_CLARA); banda(nave, y - 3, y + 0.7, 0.12, ROJA_OSC);
    // cubierta de teja con el ábside a tres paños
    const e = ensanchar(nave, 0.42), P = F(5.2, 5.7), Q = F(23, 5.7), hr = y + 14;
    m.con(MAT.teja, () => {
      m.quad(v3(e[0], y + al), v3(e[1], y + al), v3(Q, hr), v3(P, hr), TEJA_A, ARRIBA); m.quad(v3(e[4], y + al), v3(e[5], y + al), v3(P, hr), v3(Q, hr), TEJA_A, ARRIBA);
      for (const k of [1, 2, 3]) m.tri(v3(e[k], y + al), v3(e[k + 1], y + al), v3(Q, hr), TEJA_A, ARRIBA);
      e.forEach((a, k) => { const b = e[(k + 1) % 6]; m.quad(v3(a, y + al - 0.12), v3(b, y + al - 0.12), v3(b, y + al), v3(a, y + al), '#7a553f', haciaFuera(nave, k)); });
    });
    piedra(() => m.tri(v3(nave[0], y + al), v3(nave[5], y + al), v3(P, hr), ROJA, [-1, 0, 0.1]));
    // contrafuertes con su derrame inclinado
    const contra = (r: P2[]) => { lados(r, hondo, y + al - 1, ROJA_CLARA, SILLERIA); inclinado(r, [y + al - 1, y + al - 1, y + al - 0.35, y + al - 0.35], ROJA_CLARA); banda(r, y - 3, y + 1, 0.1, ROJA_OSC);
      piedra(() => { for (const [i, j] of [[1, 2], [3, 0]]) { const lo = i === 1 ? r[1] : r[0], hi = i === 1 ? r[2] : r[3]; m.tri(v3(lo, y + al - 1), v3(hi, y + al - 1), v3(hi, y + al - 0.35), ROJA_CLARA, haciaFuera(r, i)); void j; } }); };
    for (const s of [8.9, 16.6]) contra(R([[s - 0.75, -0.55], [s + 0.75, -0.55], [s + 0.75, 0.4], [s - 0.75, 0.4]]));
    for (const s of [10.5, 17.5, 24.2]) contra(R([[s + 0.65, 11.9], [s - 0.65, 11.9], [s - 0.65, 11], [s + 0.65, 11]]));
    contra(R([[25.6, -0.9], [26.5, 0.1], [25.7, 0.9], [24.7, 0.2]])); contra(R([[28.9, 3], [29.2, 4], [28.1, 4.2], [27.7, 3.2]])); contra(R([[29, 7.6], [28.6, 8.7], [27.6, 8.4], [27.9, 7.4]]));
    // ventanas altas del lado sur
    const sur = plano(nave[0], nave[1], y);
    for (const s of [1.5, 7.4, 15.2]) { sur.arco(s, 1.35, 6.95, 9.15, 0.04, ROJA_CLARA); sur.arco(s, 0.9, 7.1, 8.9, 0.06, VIDRIO); sur.rect(s - 0.02, s + 0.02, 7.1, 8.85, 0.075, '#5a5550'); for (const h of [7.6, 8.1]) sur.rect(s - 0.43, s + 0.43, h, h + 0.03, 0.075, '#5a5550'); }
    // pórtico sur con tres arcos
    const pa = F(6.2, -2.9), pb = F(23.6, -2.9), pc = F(23.6, 0.4), pd = F(6.2, 0.4), ep = 4.85;
    arcada(pa, pb, y, -4, ep, [[4.5, 2.8, 0, 3.7], [8.5, 2.8, 0, 3.7], [13, 2.4, 0, 3.45]], 0.7, ROJA, SILLERIA);
    const port = plano(pa, pb, y);
    for (const [s, w, h] of [[4.5, 2.8, 3.7], [8.5, 2.8, 3.7], [13, 2.4, 3.45]]) { const r = w / 2 + 0.16, hy = h - w / 2; for (let k = 0; k < 13; k++) { const a = (Math.PI * (k + 0.5)) / 13; port.caja(s + Math.cos(a) * r - 0.15, s + Math.cos(a) * r + 0.15, hy + Math.sin(a) * r - 0.15, hy + Math.sin(a) * r + 0.15, 0.05, k % 2 ? ROJA_CLARA : ROJA); } for (const g of [-1, 1]) port.caja(s + g * (r + 0.02) - 0.22, s + g * (r + 0.02) + 0.22, hy - 0.18, hy, 0.09, ROJA_CLARA); }
    port.caja(0, port.L, ep - 0.35, ep - 0.05, 0.16, ROJA_CLARA); port.caja(-0.1, 1.1, -2, 0.7, 0.12, ROJA_OSC); port.caja(15, 17.5, -2, 1.5, 0.06, ROJA_OSC);
    seg.push([...pa, ...F(9.3, -2.9)], [...F(12.1, -2.9), ...F(13.3, -2.9)], [...F(16.1, -2.9), ...F(18, -2.9)], [...F(20.4, -2.9), ...pb], [...pb, ...pc], [...pd, ...pa]);
    piedra(() => { muro(pb, pc, hondo, hondo, y + ep, y + 6.7, ROJA, SILLERIA, [1, 0, -0.12]); muro(pd, pa, hondo, hondo, y + 6.7, y + ep, ROJA, SILLERIA, [-1, 0, 0.12]); });
    m.con(MAT.enfoscado, () => { const a = F(6.4, 0.36), b = F(23.4, 0.36); m.quad(v3(a, y), v3(b, y), v3(b, y + 5.2), v3(a, y + 5.2), '#ddd5c6', S); m.quad(v3(F(6.4, -2.2), y + 4.2), v3(F(23.4, -2.2), y + 4.2), v3(b, y + 4.2), v3(a, y + 4.2), '#cfc4b1', [0, -1, 0]); });
    const puerta = plano(F(6.2, 0.33), F(23.6, 0.33), y); puerta.arco(8.5, 3.1, 0, 3.4, 0.03, ROJA_CLARA); puerta.arco(8.5, 2.1, 0, 2.85, 0.06, MADERA); puerta.rect(8.48, 8.52, 0, 2.8, 0.075, '#2b1a10');
    m.con(MAT.teja, () => { const a = F(5.9, -3.3), b = F(23.9, -3.3), c = F(23.9, 0.4), f = F(5.9, 0.4); m.quad(v3(a, y + ep - 0.02), v3(b, y + ep - 0.02), v3(c, y + 6.75), v3(f, y + 6.75), TEJA_A, ARRIBA); m.quad(v3(a, y + ep - 0.15), v3(b, y + ep - 0.15), v3(b, y + ep), v3(a, y + ep), '#7a553f', S); });
    // cuerpo bajo del lado norte
    const N = R([[10.1, 11], [25, 11], [27.9, 8.2], [30.3, 13.8], [24.7, 14.9], [10.1, 14.4]]);
    lados(N, hondo, y + 5.4, ROJA, SILLERIA, [0, 1]); banda(N, y + 5.1, y + 5.45, 0.18, ROJA_CLARA); banda(N, y - 3, y + 0.4, 0.14, ROJA_OSC);
    const en = ensanchar(N, 0.35); inclinado([N[0], N[1], N[2], en[3], en[4], en[5]], [y + 7.3, y + 7.3, y + 7.3, y + 5.5, y + 5.5, y + 5.5], TEJA_A); m.con(MAT.teja, () => inclinado([N[0], N[1], N[2], en[3], en[4], en[5]], [y + 7.33, y + 7.33, y + 7.33, y + 5.53, y + 5.53, y + 5.53], TEJA_A));
    piedra(() => { muro(N[5], N[0], y + 5.4, y + 5.4, y + 5.4, y + 7.3, ROJA, SILLERIA, [-1, 0, 0]); muro(N[2], N[3], y + 5.4, y + 5.4, y + 7.3, y + 5.4, ROJA, SILLERIA, [1, 0, 0]); });
    { const w = plano(N[2], N[3], y); w.rect(3.2, 3.95, 2, 3.5, 0.04, ROJA_CLARA); w.rect(3.35, 3.8, 2.15, 3.35, 0.06, HUECO); }
    // torre: cuerpo bajo, refuerzo de mampostería a poniente y campanario
    const T = R([[0, -0.2], [5.2, -0.2], [5.2, 9.6], [0, 9.6]]);
    T.forEach((a, k) => { const b = T[(k + 1) % 4]; seg.push([...a, ...b]); piedra(() => { muro(a, b, hondo, hondo, y + 8.6, y + 8.6, ROJA, k === 0 ? SILLERIA : MAMPOSTERIA, haciaFuera(T, k)); muro(a, b, y + 8.6, y + 8.6, y + 12.6, y + 12.6, k === 0 ? ROJA : ROJA_CLARA, SILLERIA, haciaFuera(T, k)); }); });
    const G = R([[-1, 0.3], [0, 0.3], [0, 9.4], [-1, 9.4]]); lados(G, hondo, y + 7.6, ROJA, MAMPOSTERIA, [1]); inclinado(G, [y + 7.6, y + 8.4, y + 8.4, y + 7.6], ROJA_OSC); piedra(() => { m.tri(v3(G[0], y + 7.6), v3(G[1], y + 7.6), v3(G[1], y + 8.4), ROJA, S); m.tri(v3(G[3], y + 7.6), v3(G[2], y + 7.6), v3(G[2], y + 8.4), ROJA, [-S[0], 0, -S[2]]); });
    banda(T, y + 12.3, y + 12.6, 0.22, ROJA_CLARA); banda(T, y - 3, y + 0.5, 0.1, ROJA_OSC);
    const C = R([[0.3, 0.1], [4.9, 0.1], [4.9, 9.3], [0.3, 9.3]]); piedra(() => inclinado(ensanchar(T, 0.22), [12.62, 12.62, 12.62, 12.62].map((h) => y + h), ROJA_OSC));
    lados(C, y + 12.6, y + 16.2, ROJA_CLARA, SILLERIA, [], false); banda(C, y + 15.95, y + 16.25, 0.28, ROJA_CLARA);
    aPunta(C, y + 16.25, v3(F(2.6, 4.7), y + 17.6), TEJA_A, 0.45);
    const vano = (w: ReturnType<typeof plano>, s: number) => { w.arco(s, 1.3, 13, 15.55, 0.04, ROJA); w.arco(s, 0.95, 13.1, 15.35, 0.06, HUECO); w.reja(s - 0.42, s + 0.42, 13.1, 14.1, 0.08, 0.2); };
    const w0 = plano(C[0], C[1], y), w1 = plano(C[1], C[2], y), w2 = plano(C[2], C[3], y), w3 = plano(C[3], C[0], y);
    vano(w0, 2.3); vano(w1, 4.6); vano(w2, 2.3); vano(w3, 4.9); vano(w3, 7.2);
    // reloj de poniente
    { const { en: q } = w3, disco = (r: number, v: number, c: string) => { d.mat = MAT.enfoscado; for (let k = 0; k < 28; k++) { const a = (k * Math.PI) / 14, b = ((k + 1) * Math.PI) / 14; d.tri(q(2.4, 14.4, v), q(2.4 + Math.cos(a) * r, 14.4 + Math.sin(a) * r, v), q(2.4 + Math.cos(b) * r, 14.4 + Math.sin(b) * r, v), c, [-1, 0, 0]); } };
      disco(0.72, 0.05, '#3a3a3c'); disco(0.65, 0.065, '#efede6'); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; w3.rect(2.4 + Math.cos(a) * 0.54 - 0.025, 2.4 + Math.cos(a) * 0.54 + 0.025, 14.4 + Math.sin(a) * 0.54 - 0.05, 14.4 + Math.sin(a) * 0.54 + 0.05, 0.075, '#1c1c1e'); } w3.rect(2.38, 2.42, 14.4, 14.86, 0.08, '#1c1c1e'); w3.rect(2.4, 2.72, 14.38, 14.42, 0.08, '#1c1c1e'); }
    { const w = plano(T[0], T[1], y); w.rect(0.05, 5.1, -2.2, -0.2, 0.115, '#c9b195'); w.rect(1.2, 4.6, -0.2, 0.5, 0.115, '#c9b195'); for (const [s, h] of [[2.7, 10], [3.4, 7.6], [3.5, 4.7], [3.4, 2.2]]) { w.rect(s - 0.3, s + 0.3, h - 0.1, h + 0.85, 0.04, ROJA_CLARA); w.rect(s - 0.17, s + 0.17, h, h + 0.72, 0.06, HUECO); } }
  }

  // ---------- Ayuntamiento, con el pasadizo a la calle del Castillo ----------
  {
    const A: P2 = [-93.1, -79.3], B: P2 = [-83.1, -61.3], L = Math.hypot(10, 18), u: P2 = [10 / L, 18 / L], n: P2 = [-u[1], u[0]], fr: V3 = [n[0], 0, n[1]], at: V3 = [-n[0], 0, -n[1]];
    const G = (s: number, v: number): P2 => [A[0] + u[0] * s + n[0] * v, A[1] + u[1] * s + n[1] * v], y = suelo(...G(11, 1)) + 0.05, hondo = y - 4, al = 7.2;
    const s0 = 9.37, s1 = 12.67, f0 = -7.4;
    // fachada con el arco abierto
    m.con(MAT.enfoscado, () => { arcada(A, B, y, -3, 4.1, [[11.02, 3.3, 0, 3.25]], 0.45, ROSADO, ENLUCIDO); });
    m.con(MAT.enfoscado, () => muro(A, B, y + 4.1, y + 4.1, y + al, y + al, ROSADO, ENLUCIDO, fr));
    const q = plano(A, B, y);
    for (const [a, b] of [[0, s0], [s1, L]]) q.caja(a, b, -0.4, 0.55, 0.03, MALVA);
    for (const h of [1.2, 2.85, 4.86]) for (const [a, b] of h < 2 ? [[0, s0], [s1, L]] : h < 3 ? [[0, 9.45], [12.6, L]] : [[0, 7.2], [14.8, L]]) q.rect(a, b, h, h + 0.018, 0.012, '#e6d3c8');
    for (const [a, h0, h1] of [[8.3, 0.55, 4.1], [13.7, 0.55, 4.1], [2.05, 0.55, al]]) q.rect(a, a + 0.018, h0, h1, 0.012, '#e6d3c8');
    q.rect(0, 2.05, 0.55, al - 0.12, 0.009, '#a88a86');
    const atras: P2[] = [G(0, -4.5), G(s0, -4.5), G(s0, f0), G(s1, f0), G(s1, -4.6), G(L, -4.6)];
    // cierres laterales, trasera y paredes del pasadizo
    const tapa = (a: P2, b: P2, y0: number, y1: number, n_: V3, choca = true) => { m.con(MAT.enfoscado, () => muro(a, b, y0, y0, y1, y1, OCRE, ENLUCIDO, n_)); if (choca) seg.push([...a, ...b]); };
    tapa(A, atras[0], hondo, y + al, [-u[0], 0, -u[1]]); tapa(B, atras[5], hondo, y + al, [u[0], 0, u[1]]); tapa(atras[0], atras[1], hondo, y + al, at); tapa(atras[4], atras[5], hondo, y + al, at);
    tapa(atras[1], atras[2], y + 3.9, y + al, [-u[0], 0, -u[1]], false); tapa(atras[3], atras[4], y + 3.9, y + al, [u[0], 0, u[1]], false); tapa(atras[2], atras[3], y + 3.7, y + al, at, false);
    for (const [s, g] of [[s0, 1], [s1, -1]]) { const a = G(s, -0.4), b = G(s, f0); m.con(MAT.enfoscado, () => muro(a, b, hondo, hondo, y + 4, y + 4, '#c3a08c', ENLUCIDO, [u[0] * g, 0, u[1] * g])); tapa(a, b, hondo, y + 3.95, [-u[0] * g, 0, -u[1] * g]); seg.push([...G(s, 0), ...b]);
      const w = g > 0 ? plano(b, a, y) : plano(a, b, y); w.rect(0, w.L, -0.6, 1.2, 0.012, MALVA); if (g < 0) { w.rect(2.2, 3.1, 0.2, 2.4, 0.03, '#2b2b2f'); w.caja(0.75, 1.35, 1.35, 1.9, 0.22, '#e8b92a'); w.rect(0.85, 1.25, 1.7, 1.76, 0.225, '#3b3524'); w.caja(3.5, 5.1, 1.25, 2.2, 0.08, '#2b2b2f'); w.rect(3.6, 5, 1.34, 2.11, 0.085, '#c9ced0'); for (let k = 0; k < 5; k++) w.rect(3.68 + k * 0.26, 3.88 + k * 0.26, 1.45 + 0.08 * (k % 2), 1.8 + 0.1 * (k % 3), 0.09, '#f3f1ea'); } }
    m.con(MAT.enfoscado, () => m.quad(v3(G(s0, -0.4), y + 3.95), v3(G(s1, -0.4), y + 3.95), v3(G(s1, f0), y + 3.95), v3(G(s0, f0), y + 3.95), '#b99c86', [0, -1, 0]));
    // ventanas con persiana negra remetidas
    const vent = (a: number, b: number, h0: number, h1: number, cristal = 0) => { q.rect(a, b, h0, h1, 0.012, '#8d766d'); q.rect(a + 0.12, b, h0, h1 - 0.08, 0.016, PERSIANA_N); if (cristal) { q.rect(a + 0.16, b - 0.04, h0 + 0.05, h0 + cristal, 0.02, '#46535c'); q.rect((a + b) / 2 + 0.02, (a + b) / 2 + 0.08, h0 + 0.05, h0 + cristal, 0.024, PERSIANA_N); } for (let h = h0 + Math.max(cristal, 0.05); h < h1 - 0.1; h += 0.055) q.rect(a + 0.14, b - 0.02, h, h + 0.01, 0.022, '#0f0f12'); q.caja(a - 0.08, b + 0.08, h0 - 0.08, h0, 0.09, '#2c2528'); };
    for (const [a, b] of [[2.67, 4.65], [15.05, 17], [17.6, 19.5]]) vent(a, b, 1.25, 2.75);
    vent(5.14, 7.0, 1.25, 2.75, 1.38); for (const s of [5.9, 6.5]) q.rect(s, s + 0.07, 1.25, 2.67, 0.03, PERSIANA_N); q.rect(5.26, 7, 2.55, 2.67, 0.03, PERSIANA_N);
    for (const [a, b] of [[3.1, 4.25], [5.5, 6.6], [15.5, 16.6], [18, 19.2]]) vent(a, b, 4.98, 6.2, 0.22);
    // balcón corrido con tres puertas, barandilla negra y banderas
    q.caja(7.2, 14.8, 3.92, 4.12, 0.95, '#b7968a'); q.reja(7.24, 14.76, 4.12, 5.15, 0.92, 0.13);
    for (const s of [7.24, 14.76]) d.con(MAT.metal, () => { for (let v = 0.06; v < 0.92; v += 0.13) d.quad(q.en(s, 4.12, v), q.en(s, 4.12, v + 0.02), q.en(s, 5.15, v + 0.02), q.en(s, 5.15, v), FORJA, [u[0], 0, u[1]]); d.quad(q.en(s, 5.11, 0), q.en(s, 5.11, 0.92), q.en(s, 5.15, 0.92), q.en(s, 5.15, 0), FORJA, [u[0], 0, u[1]]); });
    for (const [a, b] of [[7.95, 9.1], [10.4, 11.6], [12.95, 14.1]]) { q.rect(a, b, 4.12, 6.25, 0.012, '#8d766d'); q.rect(a + 0.1, b, 4.12, 6.17, 0.016, PERSIANA_N); for (let h = 4.2; h < 6.1; h += 0.055) q.rect(a + 0.12, b - 0.02, h, h + 0.01, 0.022, '#0f0f12'); }
    const bandera = (s: number, fr_: [string, number, number][]) => { m.con(MAT.metal, () => { const a = q.en(s, 4.7, 0.95), b = q.en(s, 7, 1.75); for (const g of [-0.018, 0.018]) m.quad([a[0] + g, a[1], a[2]], [a[0] - g, a[1], a[2]], [b[0] - g, b[1], b[2]], [b[0] + g, b[1], b[2]], '#c8c6c0', fr); });
      m.con(MAT.tela, () => { for (const [c, h0, h1] of fr_) for (const g of [1, -1]) m.quad(q.en(s + h0 * 0.42, 6.85, 1.7), q.en(s + h1 * 0.42, 6.85, 1.7), q.en(s + h1 * 0.3, 5.5, 1.3), q.en(s + h0 * 0.3, 5.5, 1.3), c, [n[0] * g, 0, n[1] * g]); }); };
    bandera(8.6, [['#b3202c', 0, 0.5], ['#e9e6dc', 0.5, 1]]); bandera(10.9, [['#b4212b', 0, 0.25], ['#efc02e', 0.25, 0.75], ['#b4212b', 0.75, 1]]); bandera(13.3, [['#263f9a', 0, 1]]);
    // bajantes, cornisa y cubierta
    for (const s of [6.95, 14.95]) q.caja(s - 0.035, s + 0.035, 0.1, al, 0.08, '#2a2626');
    q.caja(-0.05, L + 0.05, al - 0.12, al, 0.42, '#4a3a33');
    const cu = y + 8.5; m.con(MAT.teja, () => { m.quad(v3(G(-0.15, 0.5), y + al), v3(G(L + 0.15, 0.5), y + al), v3(G(L + 0.15, -2.6), cu), v3(G(-0.15, -2.6), cu), TEJA_A, ARRIBA); m.quad(v3(G(-0.15, -4.9), y + al), v3(G(L + 0.15, -4.9), y + al), v3(G(L + 0.15, -2.6), cu), v3(G(-0.15, -2.6), cu), TEJA_A, ARRIBA); m.quad(v3(G(s0 - 0.3, -7.8), y + al), v3(G(s1 + 0.3, -7.8), y + al), v3(G(s1 + 0.3, -2.7), cu), v3(G(s0 - 0.3, -2.7), cu), TEJA_A, ARRIBA); });
    m.con(MAT.enfoscado, () => { for (const [s, g] of [[0, -1], [L, 1]]) m.tri(v3(G(s, 0), y + al), v3(G(s, -4.6), y + al), v3(G(s, -2.6), cu), OCRE, [u[0] * g, 0, u[1] * g]); for (const [s, g] of [[s0, -1], [s1, 1]]) m.tri(v3(G(s, -4.5), y + al), v3(G(s, f0), y + al), v3(G(s, -4.5), y + 8), OCRE, [u[0] * g, 0, u[1] * g]); });
  }

  // ---------- frontón ----------
  {
    const a: P2 = [-35.8, 8.9], b: P2 = [-27.3, 5.4], c: P2 = [-24.5, 14.1], f: P2 = [-34.3, 18.4], y = suelo(-31, 9) + 0.17;
    const pared = (p: P2, q: P2, h0: number, h1: number, dentro: string, fuera: string, g = 0.5) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; let nx = uz, nz = -ux; if ((-30.5 - p[0]) * nx + (14 - p[1]) * nz > 0) { nx = -nx; nz = -nz; }
      const P: P2 = [p[0] + nx * g, p[1] + nz * g], Q: P2 = [q[0] + nx * g, q[1] + nz * g]; seg.push([...p, ...q], [...P, ...Q], [...p, ...P], [...q, ...Q]);
      m.con(MAT.enfoscado, () => { muro(p, q, y - 3, y - 3, y + h0, y + h1, dentro, ENLUCIDO, [-nx, 0, -nz]); muro(P, Q, y - 3, y - 3, y + h0, y + h1, fuera, ENLUCIDO, [nx, 0, nz]); muro(p, P, y - 3, y - 3, y + h0, y + h0, fuera, ENLUCIDO, [-ux, 0, -uz]); muro(q, Q, y - 3, y - 3, y + h1, y + h1, dentro, ENLUCIDO, [ux, 0, uz]); m.quad(v3(p, y + h0), v3(q, y + h1), v3(Q, y + h1), v3(P, y + h0), CEMENTO, ARRIBA); });
      return { ux, uz, l, P }; };
    const fr = pared(a, b, 7.5, 7.5, AMARILLO, OCRE), iz = pared(a, f, 7.5, 6.3, AMARILLO, CEMENTO); pared(b, c, 4.3, 2.1, AMARILLO, OCRE, 0.35);
    // red sobre el frontis y la pared izquierda
    const red = (p: P2, w: { ux: number; uz: number; l: number }, h0: number, h1: number, alto: number) => m.con(MAT.metal, () => { const k = Math.round(w.l / 1.7), nn: V3 = [-w.uz, 0, w.ux], en = (s: number, h: number): V3 => [p[0] + w.ux * s, y + h0 + ((h1 - h0) * s) / w.l + h, p[1] + w.uz * s];
      for (let i = 0; i <= k; i++) { const s = (w.l * i) / k; for (const g of [1, -1]) { m.quad(en(s - 0.03, 0), en(s + 0.03, 0), en(s + 0.03, alto), en(s - 0.03, alto), '#8d9296', [nn[0] * g, 0, nn[2] * g]); } }
      });
    red(a, fr, 7.5, 7.5, 1.6); red(a, iz, 7.5, 6.3, 1.6);
  }

  // ---------- ermita junto al camino del cementerio ----------
  {
    const a: P2 = [28.9, 243.1], u: P2 = [0.963, -0.27], v: P2 = [-0.27, -0.963], F = (s: number, t: number): P2 => [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1])), y = suelo(...F(4, -1)) + 0.05;
    const nave = R([[0, 0.5], [5.4, 0.5], [5.4, 5.3], [0, 5.3]]), cap = R([[5.4, 0], [11.1, 0], [11.1, 5.8], [5.4, 5.8]]);
    lados(nave, y - 3, y + 3.5, '#a08066', MAMPOSTERIA); lados(cap, y - 3, y + 5.2, '#a08066', MAMPOSTERIA); banda(cap, y + 5, y + 5.25, 0.2, ROJA_OSC);
    aPunta(cap, y + 5.25, v3(F(8.25, 2.9), y + 6.9), TEJA_A, 0.35);
    const e = ensanchar(nave, 0.35), p = F(-0.3, 2.9), q = F(5.4, 2.9); m.con(MAT.teja, () => { m.quad(v3(e[0], y + 3.45), v3([nave[1][0] + (e[1][0] - nave[1][0]) * 0, nave[1][1] + 0.35], y + 3.45), v3(q, y + 4.8), v3(p, y + 4.8), TEJA_A, ARRIBA); m.quad(v3(e[3], y + 3.45), v3([nave[2][0], nave[2][1] - 0.35], y + 3.45), v3(q, y + 4.8), v3(p, y + 4.8), TEJA_A, ARRIBA); });
    piedra(() => m.tri(v3(nave[0], y + 3.5), v3(nave[3], y + 3.5), v3(F(0, 2.9), y + 4.75), '#a08066', [-u[0], 0, -u[1]]));
const w = plano(nave[0], nave[1], y), T = '#6b4a38', T1 = '#7d5946';
    w.rect(2.2, 4.0, 0, 2.62, 0.02, ROJA_CLARA); w.rect(2.35, 3.85, 0, 2.45, 0.04, T); for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) w.caja(2.4 + i * 0.245, 2.6 + i * 0.245, 0.08 + k * 0.335, 0.35 + k * 0.335, 0.062, T1); w.rect(3.09, 3.11, 0, 2.45, 0.07, '#2e1d14');
    for (let k = 0; k < 6; k++) { const c = 2.1 + k * 0.333, h = 2.45 + 0.09 * Math.sin(((k + 0.5) / 6) * Math.PI); w.caja(c, c + 0.33, h, h + 0.24, 0.08, '#c2ab8c'); }
    { const o = plano(nave[3], nave[0], y); o.rect(2.25, 2.6, 1.7, 2.4, 0.04, ROJA_CLARA); o.rect(2.33, 2.52, 1.78, 2.32, 0.06, HUECO); }
    { const c = F(8.25, 2.9), h = y + 6.9; m.con(MAT.metal, () => { const caja = (a: number, b: number, h0: number, h1: number) => { const p: P2[] = [[c[0] + u[0] * a, c[1] + u[1] * a], [c[0] + u[0] * b, c[1] + u[1] * b]]; for (const g of [1, -1]) m.quad(v3(p[0], h + h0), v3(p[1], h + h0), v3(p[1], h + h1), v3(p[0], h + h1), '#3a3a3c', [-v[0] * g, 0, -v[1] * g]); }; caja(-0.02, 0.02, -0.1, 0.75); caja(-0.2, 0.2, 0.46, 0.5); }); }
  }
  return seg;
}
