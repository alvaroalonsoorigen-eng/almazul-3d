/** Edificios singulares de Almazul: iglesia de Nuestra Señora de la Blanca, Ayuntamiento, frontón y ermita.
 *  Planta del Catastro, alturas láser del IGN, Street View (abril de 2024) y fotos del Catastro. Los detalles pequeños están estimados sobre la foto. */
import { conTeja, tablon } from './plaza';
import { detalleAyto, paredPasadizo } from './ayuntamiento';
import { type Malla, MAT, matiz, type V3 } from './malla';
import type { Segmento } from './edificios';
import { azar } from '../datos';
import { antena, bajante, cables, ventanaR, barra, type Hueco } from './carpinteria';
import { bandera as ondea, bocas, campana, muroVanos, pared, vidriera, zocalo, type Vano } from './fino';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, HUECO, FORJA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['1229501WM7012N', '1231721WM7018S', '1229502WM7012N', '002200900WM70C']);
export const esMonumento = (id: string) => id !== '1231721WM7018S_part1' && (SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id));

const ROJA = '#b08a72', ROJA_CLARA = '#b59a80', ROJA_OSC = '#80634f', TEJA_A = '#9a7257', ROSADO = '#d2b8ab', MALVA = '#7d6063';
// Tejas de la iglesia: beige tostado en la nave y algo más rosado en la torre y su tejadillo (foto de la cabecera del blog, 2015; la aérea del IGN dice lo mismo).
const TEJA_NAVE = '#9c8682', TEJA_TORRE = '#9d7f80';
const AMARILLO = '#dcab45', CEMENTO = '#9b968b', OCRE = '#ad937a';

/** Atrio de la iglesia: explanada sostenida por la tapia, un metro por encima de la calle Soledad. */
export const ATRIO: P2[] = [[-49.6, -10.2], [-49.6, -3.3], [-48.5, -3.3], [-48.5, -1.2], [-45.6, 4.2], [-28.9, 0], [-29.1, -6], [-26.6, -11.5], [-28.8, -13.2], [-48.6, -10.4]];
export const cotaAtrio = (x: number) => -3.1 + (Math.max(-50, Math.min(-27, x)) + 50) * 0.033;

/** Escalinata del atrio: cinco peldaños que rodean la esquina en ochavo (Street View de abril de 2024; huella y alto estimados). `peldanoAtrio` da el que se pisa, o -1. */
export const HUELLA_ATRIO = 0.42, TABICA_ATRIO = 0.16;
export function peldanoAtrio(x: number, z: number) {
  const a = -49.6 - x, b = z + 3.3; if (x > -48.5 || z < -9.9 || (a <= 0 && b <= 0)) return -1;
  const k = Math.floor(Math.max(a, b, (a + b) * Math.SQRT1_2) / HUELLA_ATRIO); return k < 5 ? k : -1;
}

/** Placa de la puerta de la iglesia: la rotula `detalles.ts`, que tiene el abecedario. */
export const PLACA_PARROQUIA: { izq: P2; der: P2; y: number } = { izq: [0, 0], der: [0, 0], y: 0 };

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [ROJA, ROJA_CLARA, ROJA_OSC]);
  const { muro, haciaFuera, ensanchar, banda, aPunta, dosAguas, inclinado, plano } = K;
  const piedra = (f: () => void) => m.con(MAT.piedra, f), v3 = (p: P2, h: number): V3 => [p[0], h, p[1]];
  const lados = (r: P2[], y0: number, y1: number, c: string, tipo: number, sin: number[] = [], choca = true) => r.forEach((a, k) => {
    const b = r[(k + 1) % r.length]; if (choca) seg.push([a[0], a[1], b[0], b[1]]);
    if (!sin.includes(k)) m.con(tipo === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => muro(a, b, y0, y0, y1, y1, c, tipo, haciaFuera(r, k)));
  });

  const pie = (q: P2[], y0: number, y1: number, v: number, c: string, tipo: number, sin: number[] = []) => zocalo(m, q, ensanchar(q, v), y0, y1, v * 0.9, c, tipo, (k) => haciaFuera(q, k), sin);

  // ---------- iglesia de Nuestra Señora de la Blanca ----------
  {
    const F = (s: number, t: number): P2 => [-54 + 0.9925 * s - 0.122 * t, -9.9 - 0.122 * s - 0.9925 * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1]));
    const y = cotaAtrio(-42) + 0.12, hondo = y - 5, al = 11.2, S: V3 = [0.122, 0, 0.9925], CO = '#b07f5e', CO2 = '#bb8b68', MU = '#bd8d6c', NO = '#a87d66', ESQ = ['#b8926b', '#a98a68', '#bd9c74', '#b08360'];
    const nave = R([[4.1, 0.4], [25.2, 0.2], [28.1, 3.6], [27.9, 8], [25, 11], [4.1, 11]]);
    const VN: Vano[] = [2.3, 8.1].map((s) => ({ s, w: 1.25, h0: 7.3, h1: 9.3, d: 0.5, der: 0.2, arco: true, j: CO2 }));
    lados(nave, hondo, y + al, MU, SILLERIA, [0, 1, 2, 3, 4]); lados(nave, hondo, y + al, NO, MAMPOSTERIA, [0, 5], false);
    { const P = muroVanos(m, nave[0], nave[1], y, hondo - y, al, VN, MU, SILLERIA); for (const v of VN) vidriera(d, P, y, v, '#7f9096'); }
    for (const [h0, h1, v, c] of [[0.52, 0.42, 0.06, CO], [0.42, 0.3, 0.13, CO2], [0.3, 0.2, 0.2, CO], [0.2, 0, 0.3, CO2]] as [number, number, number, string][]) banda(nave, y + al - h0, y + al - h1, v, c); pie(nave, y - 3, y + 0.7, 0.12, NO, SILLERIA, [0, 5]);
    // cubierta de teja con el ábside a tres paños
    const e = ensanchar(nave, 0.42), P = F(4.1, 5.7), Q = F(23, 5.7), hr = y + 14;
    m.con(MAT.teja, () => {
      m.quad(v3(e[0], y + al), v3(e[1], y + al), v3(Q, hr), v3(P, hr), TEJA_NAVE, ARRIBA); m.quad(v3(e[4], y + al), v3(e[5], y + al), v3(P, hr), v3(Q, hr), TEJA_NAVE, ARRIBA);
      for (const k of [1, 2, 3]) m.tri(v3(e[k], y + al), v3(e[k + 1], y + al), v3(Q, hr), TEJA_NAVE, ARRIBA);
      e.forEach((a, k) => { const b = e[(k + 1) % 6]; m.quad(v3(a, y + al - 0.12), v3(b, y + al - 0.12), v3(b, y + al), v3(a, y + al), '#7a553f', haciaFuera(nave, k)); });
    });
    piedra(() => m.tri(v3(nave[0], y + al), v3(nave[5], y + al), v3(P, hr), ROJA, [-1, 0, 0.1]));
    // contrafuertes con su derrame inclinado
    const contra = (r: P2[]) => { lados(r, hondo, y + al - 1, '#b39272', SILLERIA); inclinado(r, [y + al - 1, y + al - 1, y + al - 0.35, y + al - 0.35], '#a99478'); pie(r, y - 3, y + 1, 0.1, '#a5836a', SILLERIA);
      piedra(() => { for (const [i, j] of [[1, 2], [3, 0]]) { const lo = i === 1 ? r[1] : r[0], hi = i === 1 ? r[2] : r[3]; m.tri(v3(lo, y + al - 1), v3(hi, y + al - 1), v3(hi, y + al - 0.35), ROJA_CLARA, haciaFuera(r, i)); void j; } }); };
    for (const s of [8.9, 16.6]) contra(R([[s - 0.75, -0.55], [s + 0.75, -0.55], [s + 0.75, 0.4], [s - 0.75, 0.4]]));
    for (const s of [10.5, 17.5, 24.2]) contra(R([[s + 0.65, 11.9], [s - 0.65, 11.9], [s - 0.65, 11], [s + 0.65, 11]]));
    contra(R([[25.6, -0.9], [26.5, 0.1], [25.7, 0.9], [24.7, 0.2]])); contra(R([[28.9, 3], [29.2, 4], [28.1, 4.2], [27.7, 3.2]])); contra(R([[29, 7.6], [28.6, 8.7], [27.6, 8.4], [27.9, 7.4]]));
    // ventanas altas del lado sur
    { const sur = pared(nave[0], nave[1]);
      // recercado de sillares a ras y remate de mortero claro donde el tejaroz del pórtico entra en el muro
      d.con(MAT.piedra, () => { for (const v of VN) { const rr = v.w / 2, hy = v.h1 - rr; for (let k = 0; k < 9; k++) { const a = (Math.PI * (k + 0.04)) / 9, b = (Math.PI * (k + 0.96)) / 9, q = (g: number, e: number) => sur.en(v.s + Math.cos(g) * e, y + hy + Math.sin(g) * e, 0.012); d.quad(q(a, rr), q(b, rr), q(b, rr + 0.34), q(a, rr + 0.34), ESQ[(k * 3) % 4], S); } for (const g of [-1, 1]) for (let k = 0; k < 4; k++) { const e = k % 2 ? 0.52 : 0.34, a = v.s + g * rr, h = v.h0 + (k * (hy - v.h0)) / 4; sur.plano(d, Math.min(a, a + g * e), Math.max(a, a + g * e), y + h + 0.008, y + h + (hy - v.h0) / 4 - 0.008, 0.012, ESQ[(k + (g > 0 ? 1 : 0)) % 4]); } sur.caja(d, v.s - rr - 0.12, v.s + rr + 0.12, y + v.h0 - 0.16, y + v.h0, 0, 0.05, CO2); } });
      d.con(MAT.enfoscado, () => { for (const [a, b] of [[0, 4.05], [5.55, 11.75], [13.25, 19.5]]) sur.caja(d, a, b, y + 7.22, y + 7.36 + 0.03 * azar(a), 0, 0.07, '#cfcac2'); }); }
    // pórtico sur: tres arcos desiguales (pequeño, grande y pequeño), proporciones sacadas de foto de frente y esquina de la torre
    { const s0 = 4.3, s1 = 17.75, s2 = 23.6, t0 = -2.72, ep = 5.1, cr = 7.25, SAL = '#c0906f', SAL_C = '#c39a7a', SAL_O = '#a27457', DOV = ['#a06f4e', '#a97853', '#956547', '#a47250'], REV = '#cdb296', BL = '#e2dacb';
      const pa = F(s0, t0), pm = F(s1, t0), pb = F(s2, t0), VANOS = [[7.15 - s0, 2.5, 3.85], [11.55 - s0, 4.45, 4.7], [15.75 - s0, 2.5, 3.85]];
      muroVanos(m, pa, pm, y, -4, ep, VANOS.map(([s, w, h]) => ({ s, w, h0: 0, h1: h, d: 0.7, arco: true })), SAL, SILLERIA);
      const port = plano(pa, pm, y), oeste: V3 = [-1, 0, 0.12], este: V3 = [1, 0, -0.12];
      // dovelas a ras, cada una con su tono
      d.con(MAT.piedra, () => { for (const [s, w, h] of VANOS) { const r0 = w / 2, hy = h - r0, n = w > 3 ? 19 : 13, an = w > 3 ? 0.5 : 0.42; for (let k = 0; k < n; k++) { const a = (Math.PI * (k + 0.06)) / n, b = (Math.PI * (k + 0.94)) / n, q = (g: number, e: number) => port.en(s + Math.cos(g) * e, hy + Math.sin(g) * e, 0.012); d.quad(q(a, r0), q(b, r0), q(b, r0 + an), q(a, r0 + an), DOV[(k * 7 + Math.round(s)) % 4], S); } } });
      // pilares: plinto, basa e imposta molduradas, por las tres caras vistas
      const abraza = (a: number, b: number, h0: number, h1: number, v: number, c: string) => piedra(() => { const e = (s: number, w: number): P2 => F(s0 + s, t0 - w), g = [e(a - v, v), e(b + v, v), e(b + v, -0.7 - v), e(a - v, -0.7 - v)]; g.forEach((p, k) => { const q = g[(k + 1) % 4]; m.quad(v3(p, y + h0), v3(q, y + h0), v3(q, y + h1), v3(p, y + h1), c, haciaFuera(g, k)); }); m.quad(v3(g[0], y + h1), v3(g[1], y + h1), v3(g[2], y + h1), v3(g[3], y + h1), c, ARRIBA); m.quad(v3(g[0], y + h0), v3(g[1], y + h0), v3(g[2], y + h0), v3(g[3], y + h0), c, [0, -1, 0]); });
      const PIL = [[0, VANOS[0][0] - 1.25], [VANOS[0][0] + 1.25, VANOS[1][0] - 2.225], [VANOS[1][0] + 2.225, VANOS[2][0] - 1.25], [VANOS[2][0] + 1.25, s1 - s0]];
      PIL.forEach(([a, b], k) => { const e = k === 3 ? b - 0.3 : b; abraza(a, e, -0.6, 0.2, 0.17, '#97694d'); abraza(a, e, 0.2, 0.42, 0.12, '#a87b5c'); abraza(a, e, 0.42, 0.52, 0.06, '#b38867'); const i0 = k === 0 ? b - 0.35 : a, i1 = k === 3 ? a + 0.45 : b; abraza(i0, i1, 2.3, 2.36, 0.04, '#a87b5c'); abraza(i0, i1, 2.36, 2.46, 0.09, '#9c6e52'); abraza(i0, i1, 2.46, 2.56, 0.14, '#b38867'); });
      // paño cerrado de la derecha: zócalo de mampostería, hilada de piedra y revoco
      const cerrado = plano(pm, pb, y); piedra(() => muro(pm, pb, hondo, hondo, y + 1.5, y + 1.5, '#bf9474', MAMPOSTERIA, S)); m.con(MAT.enfoscado, () => muro(pm, pb, y + 1.5, y + 1.5, y + ep, y + ep, REV, ENLUCIDO, S)); cerrado.caja(0, cerrado.L, 1.48, 1.66, 0.09, CO2);
      for (let k = 0; k < 7; k++) cerrado.rect(0, 0.25 + 0.4 * ((k * 5) % 3) / 2, 1.72 + k * 0.46, 2.12 + k * 0.46, 0.012, ESQ[(k * 3) % 4]);
      // cornisa moldurada y tejaroz
      const todo = plano(pa, pb, y); for (const [h0, h1, v] of [[4.72, 4.82, 0.06], [4.82, 4.95, 0.14], [4.95, 5.1, 0.24]]) todo.caja(-v * 0.6, todo.L, h0, h1, v, v > 0.1 ? CO2 : CO);
      const pc = F(s2, 0.4), pd = F(s0, 0.4), po = F(s0, 0.02); seg.push([...pb, ...pc], [...pm, ...pb]); for (const [a, b] of PIL) seg.push([...F(s0 + a, t0), ...F(s0 + b, t0)], [...F(s0 + a, t0 + 0.7), ...F(s0 + b, t0 + 0.7)], [...F(s0 + a, t0), ...F(s0 + a, t0 + 0.7)], [...F(s0 + b, t0), ...F(s0 + b, t0 + 0.7)]);
      piedra(() => { muro(pb, pc, hondo, hondo, y + ep, y + cr, ROJA, SILLERIA, este); muro(po, pa, hondo, hondo, y + cr - 0.12, y + ep, SAL, SILLERIA, oeste); }); seg.push([...pa, ...pd]);
      m.con(MAT.enfoscado, () => muro(F(s0 + 0.35, 0.02), F(s0 + 0.35, t0 + 0.02), y - 0.2, y - 0.2, y + ep, y + ep, BL, ENLUCIDO, este));
      m.con(MAT.teja, () => { const a = F(s0 - 0.3, t0 - 0.42), b = F(s2 + 0.3, t0 - 0.42), c = F(s2 + 0.3, 0.4), f = F(s0 - 0.3, 0.4); m.quad(v3(a, y + ep - 0.02), v3(b, y + ep - 0.02), v3(c, y + cr), v3(f, y + cr), TEJA_NAVE, ARRIBA); m.quad(v3(a, y + ep - 0.14), v3(b, y + ep - 0.14), v3(b, y + ep), v3(a, y + ep), '#7a553f', S); m.quad(v3(a, y + ep - 0.14), v3(b, y + ep - 0.14), v3(c, y + cr - 0.14), v3(f, y + cr - 0.14), '#8a7a66', [0, -1, 0]); m.quad(v3(a, y + ep - 0.14), v3(a, y + ep), v3(f, y + cr), v3(f, y + cr - 0.14), '#7a553f', oeste); });
      // bocas de teja del alero
      bocas(d, F(s0 - 0.3, t0 - 0.42), F(s2 + 0.3, t0 - 0.42), y + ep, 0.61);
      // interior: fondo encalado, cuarto blanco con zócalo de mampostería, techo y suelo de losas
      const fo = 0.16; m.con(MAT.enfoscado, () => { muro(F(s0 + 0.35, fo), F(17.6, fo), y - 0.2, y - 0.2, y + 5.6, y + 5.6, BL, ENLUCIDO, S); muro(F(17.6, fo), F(17.6, t0 + 0.02), y - 0.2, y - 0.2, y + 5.6, y + ep, BL, ENLUCIDO, oeste); m.quad(v3(F(s0 + 0.35, t0 + 0.7), y + 5.02), v3(F(17.6, t0 + 0.7), y + 5.02), v3(F(17.6, fo), y + 5.6), v3(F(s0 + 0.35, fo), y + 5.6), '#cfc4b1', [0, -1, 0]); }); seg.push([...F(s0, fo), ...F(17.6, fo)], [...F(17.6, fo), ...F(17.6, t0)]);
      piedra(() => { for (let k = 0; k < 9; k++) for (let i = 0; i < 2; i++) m.quad(v3(F(s0 + 0.36 + k * 1.475, t0 + 0.02 + i * 1.42), y + 0.03), v3(F(s0 + 1.81 + k * 1.475, t0 + 0.02 + i * 1.42), y + 0.03), v3(F(s0 + 1.81 + k * 1.475, t0 + 1.42 + i * 1.42), y + 0.03), v3(F(s0 + 0.36 + k * 1.475, t0 + 1.42 + i * 1.42), y + 0.03), ['#b39c84', '#a98f77', '#bba78f'][(k * 2 + i) % 3], ARRIBA); });
      const cu0 = F(s0 + 0.35, -0.6), cu1 = F(8.1, -0.6), cu2 = F(8.1, fo); seg.push([...cu0, ...cu1], [...cu1, ...cu2]);
      for (const [a, b, n] of [[cu0, cu1, S], [cu1, cu2, este]] as [P2, P2, V3][]) { piedra(() => muro(a, b, y - 0.2, y - 0.2, y + 1.62, y + 1.62, '#a87f66', MAMPOSTERIA, n)); m.con(MAT.enfoscado, () => muro(a, b, y + 1.62, y + 1.62, y + 5.6, y + 5.6, BL, ENLUCIDO, n)); }
      { const w = plano(cu0, cu1, y); w.rect(2.2, 2.78, 2.75, 3.55, 0.02, '#4a3527'); w.rect(2.26, 2.72, 2.81, 3.49, 0.03, HUECO); const e = plano(cu1, cu2, y); e.rect(0.02, 0.72, 0.03, 2.12, 0.02, '#1f1814'); }
      // contrafuerte de sillería dentro del pórtico y portada en arco con puerta de cuarterones
      const CF = R([[8.15, -0.55], [9.65, -0.55], [9.65, 0.4], [8.15, 0.4]]); lados(CF, y - 0.2, y + 5.6, SAL_O, SILLERIA, [2]); pie(CF, y - 0.2, y + 0.75, 0.1, SAL_O, SILLERIA, [2]);
      const c = 13.1, q = plano(F(0, fo), F(20, fo), y); for (let k = 0; k < 7; k++) { const h = 0.03 + k * 0.52, e = 1.62 + 0.28 * (k % 2); q.rect(c - e, c + e, h, h + 0.5, 0.012, k % 3 ? SAL : SAL_C); } q.rect(c - 1.25, c + 1.25, 3.67, 4.02, 0.014, SAL_O);
      d.con(MAT.piedra, () => { for (let k = 0; k < 11; k++) { const a = (Math.PI * (k + 0.05)) / 11, b = (Math.PI * (k + 0.95)) / 11, e = (g: number, rr: number) => q.en(c + Math.cos(g) * rr, 2.25 + Math.sin(g) * rr, 0.03); d.quad(e(a, 1.02), e(b, 1.02), e(b, 1.5), e(a, 1.5), [SAL_C, SAL, SAL_O][(k * 2) % 3], S); } });
      q.arco(c, 2.04, 0.03, 3.27, 0.04, '#4a3021'); q.rect(c - 0.015, c + 0.015, 0.03, 3.2, 0.075, '#22150d');
      for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) { const a = c - 0.95 + i * 0.32, h = 0.12 + k * 0.36; if (Math.hypot(Math.max(Math.abs(a - c), Math.abs(a + 0.26 - c)), Math.max(0, h + 0.3 - 2.25)) < 0.98) q.caja(a, a + 0.26, h, h + 0.3, 0.06, '#5b3c29'); }
      // hornacina con venera, imagen sobre tres peldaños y placa de la parroquia
      { const h0 = 4.05, g = 0.24, C = '#b5794f', C2 = '#c48b60', PE = '#d8cba6'; for (const v of [-1, 1]) q.caja(c + (v < 0 ? -g - 0.1 : g), c + (v < 0 ? -g : g + 0.1), h0, h0 + 0.92, 0.1, C); q.caja(c - g - 0.1, c + g + 0.1, h0 + 0.92, h0 + 1.02, 0.1, C); q.rect(c - g, c + g, h0, h0 + 0.92, 0.015, '#8a5636');
        d.con(MAT.piedra, () => { for (let k = 0; k < 9; k++) { const a = 0.12 + (k * 2.9) / 9, b = a + 2.9 / 9, e = (z: number, rr: number, v: number) => q.en(c + Math.cos(z) * rr, h0 + 0.62 + Math.sin(z) * rr * 1.12, v), md = (a + b) / 2; d.quad(e(a, 0.03, 0.03), e(a, 0.21, 0.02), e(md, 0.235, 0.075), e(md, 0.03, 0.04), C2, S); d.quad(e(md, 0.03, 0.04), e(md, 0.235, 0.075), e(b, 0.21, 0.02), e(b, 0.03, 0.03), C, S); } });
        q.caja(c - 0.23, c + 0.23, h0, h0 + 0.15, 0.13, PE); q.caja(c - 0.155, c + 0.155, h0 + 0.15, h0 + 0.21, 0.11, PE); q.caja(c - 0.085, c + 0.085, h0 + 0.21, h0 + 0.265, 0.09, PE);
        const im = (a: number, h: number, w: number, k: string) => q.caja(c - w / 2, c + w / 2, h0 + 0.265 + a, h0 + 0.265 + h, 0.06 + w * 0.2, k); im(0, 0.05, 0.11, '#e8e0d2'); im(0.05, 0.15, 0.085, '#c9d3da'); im(0.15, 0.23, 0.07, '#d9cda6'); im(0.23, 0.29, 0.045, '#efe6d6');
        q.caja(c - 0.21, c + 0.21, 3.7, 4.0, 0.05, '#5d2320'); }
      PLACA_PARROQUIA.izq = F(c - 0.21, fo - 0.05); PLACA_PARROQUIA.der = F(c + 0.21, fo - 0.05); PLACA_PARROQUIA.y = y + 3.7;
    }
    // cuerpo bajo del lado norte
    const N = R([[10.1, 11], [25, 11], [27.9, 8.2], [30.3, 13.8], [24.7, 14.9], [10.1, 14.4]]);
    lados(N, hondo, y + 5.4, NO, MAMPOSTERIA, [0, 1]); banda(N, y + 5.1, y + 5.28, 0.09, CO); banda(N, y + 5.28, y + 5.45, 0.18, CO2); pie(N, y - 3, y + 0.4, 0.14, NO, SILLERIA, [0, 1]);
    const en = ensanchar(N, 0.35); inclinado([N[0], N[1], N[2], en[3], en[4], en[5]], [y + 7.33, y + 7.33, y + 7.33, y + 5.53, y + 5.53, y + 5.53], TEJA_NAVE, MAT.teja);
    piedra(() => { muro(N[5], N[0], y + 5.4, y + 5.4, y + 5.4, y + 7.3, ROJA, SILLERIA, [-1, 0, 0]); muro(N[2], N[3], y + 5.4, y + 5.4, y + 7.3, y + 5.4, ROJA, SILLERIA, [1, 0, 0]); });
    { const w = plano(N[2], N[3], y); w.rect(3.2, 3.95, 2, 3.5, 0.04, CO2); w.rect(3.35, 3.8, 2.15, 3.35, 0.06, HUECO); }
    // torre: cuerpo bajo que sobresale al sur con su tejadillo, refuerzo de mampostería a poniente y campanario retranqueado
    const cb = 10.8, ca = 14.8, tu = 2.04, T = R([[0, 0], [4.1, 0], [4.1, 9.45], [0, 9.45]]), C = R([[0, tu], [4.1, tu], [4.1, 9.45], [0, 9.45]]);
    const VT: Record<number, Vano[]> = { 0: [{ s: 2.19, w: 0.4, h0: 8.6, h1: 9.3, d: 0.6, j: CO2 }, { s: 2.75, w: 0.25, h0: 7.2, h1: 7.55, d: 0.5, j: CO }], 3: [{ s: 3.22, w: 0.45, h0: 7.75, h1: 8.6, d: 0.6, j: CO2 }] };
    T.forEach((a, k) => { const b = T[(k + 1) % 4], P = muroVanos(m, a, b, y, hondo - y, cb, VT[k] ?? [], k === 0 ? '#c29a78' : k === 1 ? MU : '#b3936e', k === 3 ? SILLERIA : MAMPOSTERIA); seg.push([...a, ...b]); for (const v of VT[k] ?? []) d.con(MAT.enfoscado, () => P.plano(d, v.s - v.w / 2, v.s + v.w / 2, y + v.h0, y + v.h1, -(v.d ?? 0.5), '#1d1815')); });
    // esquinas de sillares del cuerpo bajo y del campanario, a ras y con la junta viva
    const cantos = (izq: P2, der: P2, h0: number, h1: number, cual: number) => { const P = pared(izq, der); d.con(MAT.piedra, () => { for (let h = h0, k = 0; h < h1 - 0.2; k++) { const al_ = Math.min(h1 - h, 0.36 + 0.2 * azar(k * 7 + izq[0])), e = (k % 2 ? 0.66 : 0.36) + 0.12 * azar(k * 3 + izq[1]), c = ESQ[Math.floor(azar(k * 11 + der[0]) * 4)]; if (cual & 1) P.plano(d, 0, e, y + h + 0.007, y + h + al_ - 0.007, 0.01, c); if (cual & 2) P.plano(d, P.L - e, P.L, y + h + 0.007, y + h + al_ - 0.007, 0.01, c); h += al_; } }); };
    cantos(T[0], T[1], 0.45, cb - 0.35, 3); cantos(T[3], T[0], 7.4, cb - 0.35, 2);
    const G = R([[-1, 0.3], [0, 0.3], [0, 9.4], [-1, 9.4]]); lados(G, hondo, y + 6.6, '#b48f6b', MAMPOSTERIA, [1]); inclinado(G, [y + 6.6, y + 7.3, y + 7.3, y + 6.6], '#a38a70'); piedra(() => { m.tri(v3(G[0], y + 6.6), v3(G[1], y + 6.6), v3(G[1], y + 7.3), ROJA, S); m.tri(v3(G[3], y + 6.6), v3(G[2], y + 6.6), v3(G[2], y + 7.3), ROJA, [-S[0], 0, -S[2]]); });
    // hierbas que han crecido sobre el refuerzo
    m.con(MAT.hoja, () => { for (let k = 0; k < 60; k++) { const g = [3.1, 5.6, 7.9][k % 3], [x, z] = F(-0.35 + 0.3 * ((k * 37) % 17) / 17, g + 0.9 * ((k * 53) % 19) / 19 - 0.45), a = k * 2.4, h = 0.25 + 0.35 * ((k * 29) % 13) / 13; m.tri([x - 0.03, y + 6.95, z], [x + 0.03, y + 6.95, z], [x + Math.cos(a) * 0.18, y + 7.05 + h, z + Math.sin(a) * 0.18], k % 2 ? '#6f7f45' : '#8b9152', [Math.cos(a), 0.5, Math.sin(a)]); } });
    for (const [h0, h1, v, c] of [[0.36, 0.26, 0.05, CO], [0.26, 0.14, 0.13, CO2], [0.14, 0, 0.24, CO]] as [number, number, number, string][]) banda(T, y + cb - h0, y + cb - h1, v, c); pie(T, y - 3, y + 0.45, 0.1, '#ad8468', SILLERIA, [1, 2]);
    // tejadillo del saliente sur
    m.con(MAT.teja, () => { const a = F(-0.35, -0.4), b = F(4.45, -0.4), c = F(4.45, tu), f = F(-0.35, tu); m.quad(v3(a, y + cb), v3(b, y + cb), v3(c, y + cb + 0.62), v3(f, y + cb + 0.62), TEJA_TORRE, ARRIBA); m.quad(v3(a, y + cb - 0.12), v3(b, y + cb - 0.12), v3(b, y + cb), v3(a, y + cb), '#7a553f', S); });
    piedra(() => { for (const [s, n] of [[0, [-1, 0, 0.1]], [4.1, [1, 0, -0.1]]] as [number, V3][]) m.tri(v3(F(s, 0), y + cb), v3(F(s, tu), y + cb), v3(F(s, tu), y + cb + 0.6), ROJA, n); });
    // campanario abierto a los cuatro vientos: se ve el cielo de lado a lado, con las campanas en los huecos de poniente
    const vc = (s: number): Vano => ({ s, w: 0.98, h0: 12.25, h1: 14.25, d: 0.75, arco: true, j: '#a98868' }), VC: Vano[][] = [[vc(2.05)], [vc(2.75), vc(4.8)], [vc(2.05)], [vc(3), vc(5.05)]], BC = '#b99c74';
    const caras = C.map((a, k) => muroVanos(m, a, C[(k + 1) % 4], y, cb, ca, VC[k], k === 0 ? '#c2a480' : BC, k === 3 ? SILLERIA : MAMPOSTERIA));
    m.con(MAT.piedra, () => { const q = C.map((p) => v3(p, y + 12.05)), g = C.map((p) => v3(p, y + ca - 0.05)); m.quad(q[0], q[1], q[2], q[3], '#8f7c66', ARRIBA); m.quad(g[0], g[1], g[2], g[3], '#4a3a2e', [0, -1, 0]); });
    C.forEach((a, k) => cantos(a, C[(k + 1) % 4], cb + (k === 0 ? 0.65 : 0.02), ca - 0.45, 3));
    d.con(MAT.piedra, () => { C.forEach((_, k) => { const P = caras[k], nn: V3 = [P.nx, 0, P.nz]; for (const v of VC[k]) { const rr = v.w / 2, hy = v.h1 - rr; for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.04)) / 9, b = (Math.PI * (i + 0.96)) / 9, q = (g: number, e: number) => P.en(v.s + Math.cos(g) * e, y + hy + Math.sin(g) * e, 0.012); d.quad(q(a, rr), q(b, rr), q(b, rr + 0.26), q(a, rr + 0.26), ESQ[(i * 3 + k) % 4], nn); } P.caja(d, v.s - rr - 0.08, v.s + rr + 0.08, y + v.h0 - 0.12, y + v.h0, 0, 0.05, CO2); } }); });
    campana(m, caras[3], 3, y + 12.75, -0.36, 0.36, 0.72); campana(m, caras[3], 5.05, y + 12.8, -0.36, 0.31, 0.62);
    // barrotes del hueco sur, vistos en la foto del Catastro
    d.con(MAT.metal, () => { const P = caras[0]; for (const h of [12.45, 12.75, 13.05]) P.caja(d, 1.56, 2.54, y + h, y + h + 0.03, -0.3, -0.27, FORJA); for (const s of [1.75, 2.05, 2.35]) P.caja(d, s - 0.012, s + 0.012, y + 12.25, y + 13.08, -0.3, -0.27, FORJA); });
    for (const [h0, h1, v, c] of [[0.26, 0.14, 0.12, CO], [0.14, 0, 0.24, CO2]] as [number, number, number, string][]) banda(C, y + ca - h0, y + ca - h1, v, c);
    const w0 = plano(C[0], C[1], y), w1 = plano(C[1], C[2], y), w2 = plano(C[2], C[3], y), w3 = plano(C[3], C[0], y);
    // dentellones bajo el alero
    for (const w of [w0, w1, w2, w3]) for (let s = 0.1; s < w.L - 0.1; s += 0.3) w.caja(s, s + 0.14, ca - 0.42, ca - 0.25, 0.13, CO2);
    dosAguas([C[1], C[2], C[3], C[0]], y + ca, F(2.05, tu + 2.05), F(2.05, 7.4), y + ca + 0.95, TEJA_TORRE, 0.42);
    { const [x, z] = F(2.05, 5.7), h = y + ca + 0.9; m.con(MAT.metal, () => { for (const n of [[1, 0], [0, 1]]) { const e = (a: number, b: number): V3 => [x + n[0] * a, h + b, z + n[1] * a]; for (const g of [1, -1]) { m.quad(e(-0.02, 0), e(0.02, 0), e(0.02, 1.15), e(-0.02, 1.15), '#2a2a2c', [n[1] * g, 0, n[0] * g]); if (n[0]) { m.quad(e(-0.24, 0.85), e(0.24, 0.85), e(0.24, 0.89), e(-0.24, 0.89), '#2a2a2c', [0, 0, g]); m.quad(e(0.02, 0.4), e(0.36, 0.45), e(0.36, 0.53), e(0.02, 0.55), '#2a2a2c', [0, 0, g]); } } } }); }
    // reloj de poniente
    { const { en: q } = w3, S0 = 1.55, H0 = 13.1, disco = (r: number, v: number, c: string) => { d.mat = MAT.enfoscado; for (let k = 0; k < 28; k++) { const a = (k * Math.PI) / 14, b = ((k + 1) * Math.PI) / 14; d.tri(q(S0, H0, v), q(S0 + Math.cos(a) * r, H0 + Math.sin(a) * r, v), q(S0 + Math.cos(b) * r, H0 + Math.sin(b) * r, v), c, [-1, 0, 0]); } };
      disco(0.6, 0.05, '#8d8d8c'); disco(0.55, 0.065, '#efede6'); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; w3.rect(S0 + Math.cos(a) * 0.45 - 0.022, S0 + Math.cos(a) * 0.45 + 0.022, H0 + Math.sin(a) * 0.45 - 0.045, H0 + Math.sin(a) * 0.45 + 0.045, 0.075, '#1c1c1e'); } w3.rect(S0 - 0.02, S0 + 0.02, H0, H0 + 0.4, 0.08, '#1c1c1e'); w3.rect(S0, S0 + 0.27, H0 - 0.02, H0 + 0.02, 0.08, '#1c1c1e'); }
    // bocas de teja en los aleros vistos: nave, torre y tejadillo
    { const N_ = ensanchar(nave, 0.42), C_ = ensanchar(C, 0.42); for (const k of [0, 1, 2, 3, 4]) bocas(d, N_[k], N_[(k + 1) % 6], y + al, 0.48); for (const k of [0, 1, 2, 3]) bocas(d, C_[k], C_[(k + 1) % 4], y + ca, 0.38); bocas(d, F(-0.35, -0.4), F(4.45, -0.4), y + cb, 0.25); }
    // mata que cuelga del primer contrafuerte
    d.con(MAT.hoja, () => { for (let k = 0; k < 90; k++) { const a = azar(k * 3.1), b = azar(k * 5.3), p = F(8.4 + a * 0.55, -0.57 - 0.1 * azar(k)), h = y + 9.9 - b * 0.95, w = 0.05 + 0.03 * azar(k * 9), g = azar(k * 7) * 6.28; d.tri([p[0] - w * Math.cos(g), h, p[1]], [p[0] + w * Math.cos(g), h + w * Math.sin(g), p[1] + 0.03], [p[0], h - 0.12, p[1] + 0.06], k % 3 ? '#6d7d43' : '#8b8f56', S); } });
  }

  // ---------- Ayuntamiento, con el pasadizo a la calle del Castillo ----------
  {
    const A: P2 = [-93.1, -79.3], B: P2 = [-83.1, -61.3], L = Math.hypot(10, 18), u: P2 = [10 / L, 18 / L], n: P2 = [-u[1], u[0]], at: V3 = [-n[0], 0, -n[1]];
    const G = (s: number, v: number): P2 => [A[0] + u[0] * s + n[0] * v, A[1] + u[1] * s + n[1] * v], y = suelo(...G(11, 1)) + 0.05, hondo = y - 4, al = 7.2;
    const s0 = 9.37, s1 = 12.67, f0 = -7.4;
    // fachada con el arco y las ventanas abiertos de verdad
    const BAJAS = [[2.8, 4.5], [5.1, 7.0], [15.1, 17], [17.6, 19.5]], ALTAS = [[3.15, 4.15], [5.4, 6.4], [15.5, 16.6], [18, 19.1]], PUERTAS = [[7.9, 8.9], [10.1, 11.1], [12.5, 13.5]], hueco = (h0: number, h1: number) => ([a, b]: number[]): Vano => ({ s: (a + b) / 2, w: b - a, h0, h1, d: 0.17 });
    const P = muroVanos(m, A, B, y, -3, 4.1, [...BAJAS.map(hueco(1.25, 2.75)), { s: 11.02, w: 3.3, h0: -3, h1: 3.25, d: 0.45, arco: true }], ROSADO, ENLUCIDO, y); muroVanos(m, A, B, y, 4.1, al, [...ALTAS.map(hueco(4.98, 6.2)), ...PUERTAS.map(hueco(4.14, 6.25))], ROSADO, ENLUCIDO);
    const q = plano(A, B, y);
    for (const [a, b] of [[0, s0], [s1, L]]) q.caja(a, b, -0.4, 0.55, 0.03, MALVA);
    for (const h of [1.2, 2.85, 4.86]) for (const [a, b] of h < 2 ? [[0, s0], [s1, L]] : h < 3 ? [[0, 9.45], [12.6, L]] : [[0, 7.2], [14.8, L]]) q.rect(a, b, h, h + 0.018, 0.012, '#e6d3c8');
    for (const [a, h0, h1] of [[8.3, 0.55, 4.1], [13.7, 0.55, 4.1], [2.05, 0.55, al]]) q.rect(a, a + 0.018, h0, h1, 0.012, '#e6d3c8');
    q.rect(0, 2.05, 0.55, al - 0.12, 0.009, '#86696b');
    const atras: P2[] = [G(0, -4.5), G(s0, -4.5), G(s0, f0), G(s1, f0), G(s1, -4.6), G(L, -4.6)];
    // cierres laterales, trasera y paredes del pasadizo
    const tapa = (a: P2, b: P2, y0: number, y1: number, n_: V3, choca = true) => { const k_ = choca ? 0 : 0.02, a_: P2 = [a[0] + n_[0] * k_, a[1] + n_[2] * k_], b_: P2 = [b[0] + n_[0] * k_, b[1] + n_[2] * k_]; m.con(MAT.enfoscado, () => muro(a_, b_, y0, y0, y1, y1, '#e2b094', ENLUCIDO, n_)); if (choca) seg.push([...a, ...b]); };
    tapa(A, atras[0], hondo, y + al, [-u[0], 0, -u[1]]); const costado = muroVanos(m, B, atras[5], y, -4, al, [{ s: 2, w: 1.0, h0: 4.98, h1: 6.2, d: 0.17 }], ROSADO, ENLUCIDO, y); seg.push([...B, ...atras[5]]); tapa(atras[0], atras[1], hondo, y + al, at); tapa(atras[4], atras[5], hondo, y + al, at);
    tapa(atras[1], atras[2], y + 3.9, y + al, [-u[0], 0, -u[1]], false); tapa(atras[3], atras[4], y + 3.9, y + al, [u[0], 0, u[1]], false); tapa(atras[2], atras[3], y + 3.7, y + al, at, false);
    for (const [s, g] of [[s0, 1], [s1, -1]]) { const a = G(s, -0.4), b = G(s, f0); m.con(MAT.enfoscado, () => muro(a, b, hondo, hondo, y + 4, y + 4, '#c3a08c', ENLUCIDO, [u[0] * g, 0, u[1] * g])); { const e: P2 = [-u[0] * g * 0.06, -u[1] * g * 0.06]; tapa([a[0] + e[0], a[1] + e[1]], [b[0] + e[0], b[1] + e[1]], hondo, y + 3.95, [-u[0] * g, 0, -u[1] * g]); } seg.push([...G(s, 0), ...b]);
      const w = g > 0 ? plano(a, b, y) : plano(b, a, y); w.rect(0, w.L, -0.6, 0.6, 0.012, MALVA); if (g < 0) { tablon(d, pared(b, a), y); paredPasadizo(d, pared(b, a), y); }
      else { // pared izquierda: puerta con su escalón, bajante y, cerca de la entrada, el buzón amarillo
        w.caja(0.95, 2.05, -0.4, 0.2, 0.32, '#a59a8a'); w.rect(1.02, 1.98, 0.2, 2.45, 0.018, '#e3c7a2'); w.rect(1.1, 1.9, 0.2, 2.37, 0.024, '#5b4334'); for (const [h0, h1] of [[0.32, 1.05], [1.17, 2.25]]) for (const e of [1.18, 1.54]) w.caja(e, e + 0.28, h0, h1, 0.036, '#6a4f3d'); w.caja(1.8, 1.84, 1.08, 1.12, 0.07, '#b9b4a8');
        w.caja(2.4, 3.0, 1.2, 1.95, 0.24, '#e8b92a'); w.caja(2.38, 3.02, 1.95, 1.99, 0.27, '#d6a61f'); w.rect(2.5, 2.9, 1.75, 1.81, 0.245, '#3b3524'); w.rect(2.53, 2.87, 1.38, 1.62, 0.245, '#f3ead0'); bajante(d, pared(a, b), 6.75, y - 0.2, y + 3.9, '#26272b'); } }
    m.con(MAT.enfoscado, () => m.quad(v3(G(s0, -0.4), y + 3.95), v3(G(s1, -0.4), y + 3.95), v3(G(s1, f0), y + 3.95), v3(G(s0, f0), y + 3.95), '#b99c86', [0, -1, 0]));
    // carpintería de aluminio con su cristal, guías, persiana de lamas y alféizar
    const vent = (W: typeof P, [a, b]: number[], h0: number, h1: number, persiana: number, sem: number, alf = true) => { const h: Hueco = { a, b, y0: y + h0, y1: y + h1 }; ventanaR(m, d, W, h, { carp: '#3f4046', pared: ROSADO, prof: 0.17, sem, metal: true, persiana, colorPersiana: '#3a3b41', alfeizar: alf ? '#453e41' : undefined }); d.con(MAT.metal, () => { for (const s of [a, b - 0.035]) W.caja(d, s, s + 0.035, y + h0, y + h1, -0.1, -0.05, '#6b6d73'); W.caja(d, a, b, y + h1 - 0.05, y + h1, -0.1, -0.035, '#6b6d73'); }); };
    // la ventana baja con la persiana subida es de tres hojas
    d.con(MAT.metal, () => { for (const s of [5.1 + 1.9 / 3, 5.1 + 3.8 / 3]) P.caja(d, s - 0.03, s + 0.03, y + 1.3, y + 2.7, -0.155, -0.09, '#3f4046'); });
    BAJAS.forEach((v, k) => vent(P, v, 1.25, 2.75, k === 1 ? 0.09 : 0.96, 5 + k * 4)); ALTAS.forEach((v, k) => vent(P, v, 4.98, 6.2, k > 1 ? 0.3 : 0.97, 41 + k * 4)); PUERTAS.forEach((v, k) => vent(P, v, 4.14, 6.25, 0.97, 71 + k * 4, false)); vent(costado, [1.5, 2.5], 4.98, 6.2, 0.8, 90);
    // instalaciones vistas en 2024: antenas, mazo de cables con sus cajas y, en ayuntamiento.ts, farolas, bajantes, papelera y cajón del costado
    detalleAyto(m, d, P, costado, y, al); { const p = G(9.6, -2.3), q_ = G(12.4, -2.3); antena(m, p[0], y + 9.4, p[1], 0.75, 1); antena(m, q_[0], y + 8.3, q_[1], 0.2); }
    { const tramo = pared(G(14.95, 0), B); cables(d, tramo, y + 4.5, 7); cables(d, costado, y + 3.45, 12); d.con(MAT.plastico, () => { P.caja(d, L - 0.3, L - 0.23, y + 2.9, y + 6.9, 0.01, 0.05, '#1c1c1e'); P.caja(d, L - 0.62, L - 0.36, y + 4.3, y + 4.72, 0, 0.12, '#b4b6b2'); for (const s of [0.9, 2.9]) costado.caja(d, s, s + 0.24, y + 3.3, y + 3.62, 0, 0.11, '#b4b6b2'); }); }
    // balcón corrido con tres puertas, barandilla negra y banderas
    m.con(MAT.enfoscado, () => { P.caja(m, 7.2, 14.8, y + 3.95, y + 4.12, 0, 0.95, '#b7968a'); }); q.caja(7.17, 14.83, 4.06, 4.12, 0.985, '#957a7a'); q.caja(7.35, 14.65, 3.88, 3.95, 0.8, '#ad8d82');
    d.con(MAT.metal, () => { const H0 = y + 4.12, z = 0.9; for (const [h, g] of [[0.1, 0.012], [1.0, 0.022]]) { P.caja(d, 7.24, 14.76, H0 + h, H0 + h + g * 1.6, z - g, z + g, FORJA); for (const s of [7.24, 14.76]) P.caja(d, s - g, s + g, H0 + h, H0 + h + g * 1.6, 0, z, FORJA); }
      for (let k = 0; k <= 57; k++) barra(d, P, 7.24 + (k * 7.52) / 57, H0, H0 + 1, z, k % 19 ? 0.008 : 0.018, FORJA); for (const s of [7.24, 14.76]) for (let v = 0.12; v < 0.85; v += 0.13) barra(d, P, s, H0, H0 + 1, v, 0.008, FORJA); });
    // banderas de Castilla y León, España y la Unión Europea en sus mástiles
    [8.6, 10.9, 13.3].forEach((s, k) => { const a = P.en(s, y + 4.75, 0.93), b = P.en(s, y + 6.95, 1.72); d.con(MAT.metal, () => { for (const [x0, z0, x1, z1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { const g = (o: V3, i: number, j: number): V3 => [o[0] + (u[0] * i + n[0] * j) * 0.018, o[1], o[2] + (u[1] * i + n[1] * j) * 0.018]; d.quad(g(a, x0, z0), g(a, x1, z1), g(b, x1, z1), g(b, x0, z0), '#cfcdc8', [u[0] * (x0 + x1) + n[0] * (z0 + z1), 0, u[1] * (x0 + x1) + n[1] * (z0 + z1)]); } P.caja(d, s - 0.05, s + 0.05, y + 4.72, y + 4.95, 0.88, 0.97, FORJA); });
      ondea(d, a, b, [u[0], 0, u[1]], k === 0 ? (i, j) => ((i < 0.5) === (j < 0.5) ? '#a8202f' : '#e6e2d8') : k === 1 ? (i) => (i < 0.25 || i > 0.75 ? '#b4212b' : '#eebd2e') : () => '#27419b', k * 1.7 + 0.4, 1.15, k === 2); });
    // bajantes, cornisa y cubierta
    q.caja(-0.05, L + 0.05, al - 0.12, al, 0.42, '#4a3a33'); { const w = plano(B, atras[5], y); w.caja(-0.42, w.L, al - 0.12, al, 0.42, '#4a3a33'); w.rect(0, w.L, -0.4, 0.55, 0.03, MALVA); }
    // tejado a dos aguas que remata en faldón por el costado de las gradas
    const cu = y + 8.5, ce = G(L - 2.5, -2.3), c0 = G(-0.15, -2.3), W_ = 0.45; conTeja(m, 0.2, () => { const a = v3(G(-0.15, W_), y + al), b = v3(G(L + W_, W_), y + al), c = v3(G(L + W_, -4.9), y + al), e = v3(G(-0.15, -4.9), y + al), p = v3(c0, cu), r = v3(ce, cu); m.quad(a, b, r, p, TEJA_A, ARRIBA); m.quad(e, c, r, p, TEJA_A, ARRIBA); m.tri(b, c, r, TEJA_A, ARRIBA); m.quad(v3(G(s0 - 0.3, -7.8), y + al), v3(G(s1 + 0.3, -7.8), y + al), v3(G(s1 + 0.3, -2.7), cu - 0.05), v3(G(s0 - 0.3, -2.7), cu - 0.05), TEJA_A, ARRIBA); });
    bocas(d, G(-0.15, W_), G(L + W_, W_), y + al, 0.47); bocas(d, G(L + W_, W_), G(L + W_, -4.9), y + al, 0.44); bocas(d, G(L + W_, -4.9), G(s1 + 0.3, -4.9), y + al, 0.5); bocas(d, G(s0 - 0.3, -4.9), G(-0.15, -4.9), y + al, 0.5); bocas(d, G(s1 + 0.3, -7.8), G(s0 - 0.3, -7.8), y + al, 0.25);
    m.con(MAT.enfoscado, () => { m.tri(v3(G(0, 0), y + al), v3(G(0, -4.6), y + al), v3(G(0, -2.3), cu - 0.05), OCRE, [-u[0], 0, -u[1]]); for (const [s, g] of [[s0, -1], [s1, 1]]) m.tri(v3(G(s, -4.5), y + al), v3(G(s, f0), y + al), v3(G(s, -4.5), y + 8), OCRE, [u[0] * g, 0, u[1] * g]); });
  }

  // ---------- frontón ----------
  {
    // pared izquierda a escuadra con el frontis, como se ve en la ortofoto; alturas deducidas de la foto del Catastro
    const a: P2 = [-35.8, 8.9], b: P2 = [-27.3, 5.4], c: P2 = [-24.5, 14.1], f: P2 = [-32.1, 20.2], y = suelo(-31, 9) + 0.17;
    const tapial = (p: P2, q: P2, alto: P2[], dentro: string, fuera: string, g = 0.5) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; let nx = uz, nz = -ux; if ((-30.5 - p[0]) * nx + (14 - p[1]) * nz > 0) { nx = -nx; nz = -nz; }
      const en = (s: number, e = 0): P2 => [p[0] + ux * s + nx * e, p[1] + uz * s + nz * e], P = en(0, g), Q = en(l, g); seg.push([...p, ...q], [...P, ...Q], [...p, ...P], [...q, ...Q]);
      m.con(MAT.enfoscado, () => { for (let k = 0; k + 1 < alto.length; k++) { const [s0, h0] = alto[k], [s1, h1] = alto[k + 1]; muro(en(s0), en(s1), y - 3, y - 3, y + h0, y + h1, dentro, ENLUCIDO, [-nx, 0, -nz]); muro(en(s0, g), en(s1, g), y - 3, y - 3, y + h0, y + h1, fuera, ENLUCIDO, [nx, 0, nz]); }
        muro(p, P, y - 3, y - 3, y + alto[0][1], y + alto[0][1], fuera, ENLUCIDO, [-ux, 0, -uz]); const hf = y + alto[alto.length - 1][1]; muro(q, Q, y - 3, y - 3, hf, hf, dentro, ENLUCIDO, [ux, 0, uz]); });
      // albardilla de cemento gastada, en piezas cortas con el canto irregular
      m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < alto.length; k++) { const [s0, h0] = alto[k], [s1, h1] = alto[k + 1], n = Math.max(1, Math.round((s1 - s0) / 0.7)); for (let i = 0; i < n; i++) { const A = s0 + ((s1 - s0) * i) / n, C = s0 + ((s1 - s0) * (i + 1)) / n, hh = (s: number) => y + h0 + ((h1 - h0) * (s - s0)) / (s1 - s0), e = 0.025 + 0.02 * azar(i * 7 + k + p[0]), z = 0.05 + 0.02 * azar(i * 5 + k), t0 = matiz(CEMENTO, azar(i * 3 + k), 0.12), T = (s: number, v: number, o: number): V3 => { const x = en(s, v); return [x[0], hh(s) + o, x[1]]; };
        m.quad(T(A, -e, z), T(C, -e, z), T(C, g + e, z), T(A, g + e, z), t0, ARRIBA); m.quad(T(A, -e, -0.03), T(C, -e, -0.03), T(C, -e, z), T(A, -e, z), t0, [-nx, 0, -nz]); m.quad(T(A, g + e, -0.03), T(C, g + e, -0.03), T(C, g + e, z), T(A, g + e, z), t0, [nx, 0, nz]); } } });
      return { ux, uz, l, P, en, n: [-nx, 0, -nz] as V3 }; };
    const fr = tapial(a, b, [[0, 7.1], [Math.hypot(8.5, 3.5), 7.1]], AMARILLO, OCRE), LI = Math.hypot(f[0] - a[0], f[1] - a[1]), iz = tapial(a, f, [[0, 7.7], [0.7, 7.7], [7.6, 3.9], [LI, 3.8]], AMARILLO, CEMENTO); tapial(b, c, [[0, 4], [Math.hypot(2.8, 8.7), 1.75]], AMARILLO, OCRE, 0.35);
    // paño de cemento sin pintar en lo alto del final de la pared izquierda
    d.con(MAT.enfoscado, () => { const v = (s: number, h: number): V3 => { const x = iz.en(s, -0.012); return [x[0], y + h, x[1]]; }, bajo = (s: number) => 2.85 + 0.35 * azar(Math.round(s * 9)) + 0.25 * Math.sin(s * 2.1); for (let i = 0; i < 16; i++) { const s = 7.7 + (i * (LI - 7.7)) / 16, e = 7.7 + ((i + 1) * (LI - 7.7)) / 16; d.quad(v(s, bajo(s)), v(e, bajo(e)), v(e, 3.78), v(s, 3.86), '#c4c1b8', iz.n); } });
    // red baja sobre el frontis
    const red = (p: P2, w: { ux: number; uz: number; l: number }, h0: number, h1: number, alto: number) => m.con(MAT.metal, () => { const k = Math.round(w.l / 1.7), nn: V3 = [-w.uz, 0, w.ux], en = (s: number, h: number): V3 => [p[0] + w.ux * s, y + h0 + ((h1 - h0) * s) / w.l + h, p[1] + w.uz * s];
      for (let i = 0; i <= k; i++) { const s = (w.l * i) / k; for (const g of [1, -1]) { m.quad(en(s - 0.03, 0), en(s + 0.03, 0), en(s + 0.03, alto), en(s - 0.03, alto), '#8d9296', [nn[0] * g, 0, nn[2] * g]); } }
      for (const e of [0.02, alto / 2, alto - 0.02]) for (const g of [1, -1]) m.quad(en(0, e - 0.015), en(w.l, e - 0.015), en(w.l, e + 0.015), en(0, e + 0.015), '#8d9296', [nn[0] * g, 0, nn[2] * g]);
      for (let s = 0.25; s < w.l; s += 0.25) for (const g of [1, -1]) m.quad(en(s - 0.004, 0), en(s + 0.004, 0), en(s + 0.004, alto), en(s - 0.004, alto), '#a3a8ab', [nn[0] * g, 0, nn[2] * g]);
      for (let e = 0.2; e < alto; e += 0.2) for (const g of [1, -1]) m.quad(en(0, e - 0.004), en(w.l, e - 0.004), en(w.l, e + 0.004), en(0, e + 0.004), '#a3a8ab', [nn[0] * g, 0, nn[2] * g]);
      });
    red(a, fr, 7.15, 7.15, 0.85);
  }

  // ---------- ermita junto al camino del cementerio ----------
  {
    const a: P2 = [28.9, 243.1], u: P2 = [0.963, -0.27], v: P2 = [-0.27, -0.963], F = (s: number, t: number): P2 => [a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1])), y = suelo(...F(4, -1)) + 0.05;
    const nave = R([[0, 0.5], [5.4, 0.5], [5.4, 5.3], [0, 5.3]]), cap = R([[5.4, 0], [11.1, 0], [11.1, 5.8], [5.4, 5.8]]);
    const PE = '#b8926e', QU = ['#c09a78', '#b28a68', '#c7a484', '#ab8463'];
    lados(nave, y - 3, y + 3.5, PE, MAMPOSTERIA, [0, 3]); lados(cap, y - 3, y + 5.2, PE, MAMPOSTERIA); banda(cap, y + 5, y + 5.1, 0.08, '#b08a6a'); banda(cap, y + 5.1, y + 5.25, 0.2, '#7d4238'); seg.push([...nave[0], ...nave[1]], [...nave[3], ...nave[0]]);
    const VP: Vano = { s: 3.1, w: 1.5, h0: 0, h1: 2.45, d: 0.32, j: '#b28a68' }, VE: Vano = { s: 2.42, w: 0.26, h0: 1.75, h1: 2.35, d: 0.4, j: '#a88262' };
    const PN = muroVanos(m, nave[0], nave[1], y, -3, 3.5, [VP], PE, MAMPOSTERIA), PO = muroVanos(m, nave[3], nave[0], y, -3, 3.5, [VE], PE, MAMPOSTERIA); PO.plano(d, 2.29, 2.55, y + 1.75, y + 2.35, -0.39, '#1b1714');
    // sillares grandes en las esquinas, dintel y umbral de piedra
    d.con(MAT.piedra, () => { const esq = (W: typeof PN, h1: number, cual: number) => { for (let h = 0.02, k = 0; h < h1 - 0.15; k++) { const al_ = Math.min(h1 - h, 0.3 + 0.16 * azar(k * 7 + W.x)), e = (k % 2 ? 0.7 : 0.4) + 0.12 * azar(k * 3 + W.z), c = QU[Math.floor(azar(k * 11 + W.L) * 4)]; if (cual & 1) W.plano(d, 0, e, y + h + 0.008, y + h + al_ - 0.008, 0.012, c); if (cual & 2) W.plano(d, W.L - e, W.L, y + h + 0.008, y + h + al_ - 0.008, 0.012, c); h += al_; } };
      esq(PN, 3.45, 1); esq(PO, 3.45, 3); cap.forEach((p, k) => esq(pared(p, cap[(k + 1) % 4]), 4.95, k === 3 ? 0 : 3));
      PN.caja(d, 2.1, 4.1, y - 0.2, y + 0.04, -0.3, 0.12, '#a99a86'); for (const v of [-1, 1]) for (let k = 0; k < 5; k++) { const e = k % 2 ? 0.42 : 0.26, s = 3.1 + v * 0.75; PN.plano(d, Math.min(s, s + v * e), Math.max(s, s + v * e), y + 0.06 + k * 0.48, y + 0.52 + k * 0.48, 0.014, QU[(k + (v > 0 ? 1 : 0)) % 4]); } });
    bocas(d, F(-0.3, 0.5 - 0.35), F(5.4, 0.5 - 0.35), y + 3.45, 0.49); { const e = ensanchar(cap, 0.35); e.forEach((p, k) => { const q = e[(k + 1) % 4]; const w = pared(p, q), md: P2 = [(p[0] + q[0]) / 2 - F(8.25, 2.9)[0], (p[1] + q[1]) / 2 - F(8.25, 2.9)[1]]; if (w.nx * md[0] + w.nz * md[1] > 0) bocas(d, p, q, y + 5.25, 0.5); else bocas(d, q, p, y + 5.25, 0.5); }); }

    aPunta(cap, y + 5.25, v3(F(8.25, 2.9), y + 6.9), TEJA_A, 0.35);
    const e = ensanchar(nave, 0.35), p = F(-0.3, 2.9), q = F(5.4, 2.9); m.con(MAT.teja, () => { m.quad(v3(e[0], y + 3.45), v3([nave[1][0] + (e[1][0] - nave[1][0]) * 0, nave[1][1] + 0.35], y + 3.45), v3(q, y + 4.8), v3(p, y + 4.8), TEJA_A, ARRIBA); m.quad(v3(e[3], y + 3.45), v3([nave[2][0], nave[2][1] - 0.35], y + 3.45), v3(q, y + 4.8), v3(p, y + 4.8), TEJA_A, ARRIBA); });
    m.con(MAT.piedra, () => { m.marco = { ox: PO.x, oz: PO.z, ux: PO.ux, uz: PO.uz, tipo: MAMPOSTERIA, L: PO.L }; m.tri(v3(nave[3], y + 3.5), v3(nave[0], y + 3.5), v3(F(0, 2.9), y + 4.75), PE, [-u[0], 0, -u[1]]); m.marco = null; });
const w = plano(nave[0], nave[1], y), T = '#6b4a38', T1 = '#7d5946';
    d.con(MAT.madera, () => { const Z = -0.3; PN.plano(d, 2.35, 3.85, y, y + 2.45, Z, T); for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) PN.caja(d, 2.41 + i * 0.235, 2.6 + i * 0.235, y + 0.08 + k * 0.335, y + 0.35 + k * 0.335, Z, Z + 0.025, T1); PN.caja(d, 3.09, 3.11, y, y + 2.45, Z, Z + 0.03, '#2e1d14'); for (const [a_, b_] of [[2.35, 2.41], [3.79, 3.85]]) PN.caja(d, a_, b_, y, y + 2.45, Z, Z + 0.06, '#4a3226'); PN.caja(d, 2.35, 3.85, y + 2.39, y + 2.45, Z, Z + 0.06, '#4a3226'); }); d.con(MAT.metal, () => { PN.caja(d, 3.16, 3.24, y + 1.02, y + 1.22, -0.275, -0.265, '#2a2a2c'); PN.caja(d, 3.18, 3.22, y + 1.12, y + 1.15, -0.265, -0.2, '#2a2a2c'); });
    for (let k = 0; k < 6; k++) { const c = 2.1 + k * 0.333, h = 2.45; w.caja(c, c + 0.325, h, h + 0.26, 0.03, QU[k % 4]); }
    { const c = F(8.25, 2.9), h = y + 6.9; m.con(MAT.metal, () => { const caja = (a: number, b: number, h0: number, h1: number) => { const p: P2[] = [[c[0] + u[0] * a, c[1] + u[1] * a], [c[0] + u[0] * b, c[1] + u[1] * b]]; for (const g of [1, -1]) m.quad(v3(p[0], h + h0), v3(p[1], h + h0), v3(p[1], h + h1), v3(p[0], h + h1), '#3a3a3c', [-v[0] * g, 0, -v[1] * g]); }; caja(-0.02, 0.02, -0.1, 0.75); caja(-0.2, 0.2, 0.46, 0.5); }); }
  }
  return seg;
}
