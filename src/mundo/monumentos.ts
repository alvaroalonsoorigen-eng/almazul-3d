/** Edificios singulares de Almazul: iglesia de Nuestra Señora de la Blanca, Ayuntamiento, frontón y ermita.
 *  Planta del Catastro, alturas láser del IGN, Street View (abril de 2024) y fotos del Catastro. Los detalles pequeños están estimados sobre la foto. */
import { type Malla, MAT, type V3 } from './malla';
import type { Segmento } from './edificios';
import { ARRIBA, SILLERIA, MAMPOSTERIA, ENLUCIDO, HUECO, FORJA, kit, type P2 } from './kit';

/** Parcelas del Catastro que se sustituyen por el modelo hecho a mano. */
const SUSTITUIDAS = new Set<string>(['1229501WM7012N', '1231721WM7018S', '1229502WM7012N', '002200900WM70C']);
export const esMonumento = (id: string) => SUSTITUIDAS.has(id.split('_')[0]) || SUSTITUIDAS.has(id);

const ROJA = '#b08a72', ROJA_CLARA = '#b59a80', ROJA_OSC = '#80634f', TEJA_A = '#9a7257', ROSADO = '#d2b8ab', MALVA = '#7d6063', PERSIANA_N = '#3b3c42', VIDRIO = '#b9c4c6';
const AMARILLO = '#dcab45', CEMENTO = '#9b968b', OCRE = '#ad937a';

/** Atrio de la iglesia: explanada sostenida por la tapia, un metro por encima de la calle Soledad. */
export const ATRIO: P2[] = [[-49.6, -10.2], [-49.6, -3.3], [-48.5, -3.3], [-48.5, -1.2], [-45.6, 4.2], [-28.9, 0], [-29.1, -6], [-26.6, -11.5], [-28.8, -13.2], [-48.6, -10.4]];
export const cotaAtrio = (x: number) => -3.1 + (Math.max(-50, Math.min(-27, x)) + 50) * 0.033;

/** Placa de la puerta de la iglesia: la rotula `detalles.ts`, que tiene el abecedario. */
export const PLACA_PARROQUIA: { izq: P2; der: P2; y: number } = { izq: [0, 0], der: [0, 0], y: 0 };

export function mallaMonumentos(m: Malla, d: Malla, suelo: (x: number, z: number) => number): Segmento[] {
  const seg: Segmento[] = [];
  const K = kit(m, d, seg, [ROJA, ROJA_CLARA, ROJA_OSC]);
  const { muro, haciaFuera, ensanchar, banda, aPunta, dosAguas, inclinado, plano, arcada } = K;
  const piedra = (f: () => void) => m.con(MAT.piedra, f), v3 = (p: P2, h: number): V3 => [p[0], h, p[1]];
  const lados = (r: P2[], y0: number, y1: number, c: string, tipo: number, sin: number[] = [], choca = true) => r.forEach((a, k) => {
    const b = r[(k + 1) % r.length]; if (choca) seg.push([a[0], a[1], b[0], b[1]]);
    if (!sin.includes(k)) m.con(tipo === ENLUCIDO ? MAT.enfoscado : MAT.piedra, () => muro(a, b, y0, y0, y1, y1, c, tipo, haciaFuera(r, k)));
  });

  // ---------- iglesia de Nuestra Señora de la Blanca ----------
  {
    const F = (s: number, t: number): P2 => [-54 + 0.9925 * s - 0.122 * t, -9.9 - 0.122 * s - 0.9925 * t], R = (q: number[][]) => q.map((p) => F(p[0], p[1]));
    const y = cotaAtrio(-42) + 0.12, hondo = y - 5, al = 11.2, S: V3 = [0.122, 0, 0.9925];
    const nave = R([[4.1, 0.4], [25.2, 0.2], [28.1, 3.6], [27.9, 8], [25, 11], [4.1, 11]]);
    lados(nave, hondo, y + al, ROJA, SILLERIA, [1, 2, 3, 4]); lados(nave, hondo, y + al, '#9f8474', MAMPOSTERIA, [0, 5], false);
    banda(nave, y + al - 0.5, y + al - 0.25, 0.12, ROJA_CLARA); banda(nave, y + al - 0.25, y + al, 0.26, ROJA_CLARA); banda(nave, y - 3, y + 0.7, 0.12, ROJA_OSC);
    // cubierta de teja con el ábside a tres paños
    const e = ensanchar(nave, 0.42), P = F(4.1, 5.7), Q = F(23, 5.7), hr = y + 14;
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
    for (const s of [2.3, 8.1]) { sur.arco(s, 1.35, 7.3, 9.3, 0.04, ROJA_CLARA); sur.arco(s, 0.9, 7.45, 9.05, 0.06, VIDRIO); sur.rect(s - 0.02, s + 0.02, 7.45, 9, 0.075, '#5a5550'); for (const h of [7.9, 8.4]) sur.rect(s - 0.43, s + 0.43, h, h + 0.03, 0.075, '#5a5550'); }
    // pórtico sur: tres arcos desiguales (pequeño, grande y pequeño), proporciones sacadas de foto de frente y esquina de la torre
    { const s0 = 4.3, s1 = 17.75, s2 = 23.6, t0 = -2.72, ep = 5.1, cr = 7.25, SAL = '#c0906f', SAL_C = '#c39a7a', SAL_O = '#a27457', DOV = ['#a97a5b', '#b3835f', '#9c6e52', '#ad7f60'], REV = '#cdb296', BL = '#e2dacb';
      const pa = F(s0, t0), pm = F(s1, t0), pb = F(s2, t0), VANOS = [[7.15 - s0, 2.5, 3.85], [11.55 - s0, 4.45, 4.7], [15.75 - s0, 2.5, 3.85]];
      m.con(MAT.piedra, () => arcada(pa, pm, y, -4, ep, VANOS.map(([s, w, h]) => [s, w, 0, h]), 0.7, SAL, SILLERIA));
      const port = plano(pa, pm, y), oeste: V3 = [-1, 0, 0.12], este: V3 = [1, 0, -0.12];
      // dovelas a ras, cada una con su tono
      d.con(MAT.piedra, () => { for (const [s, w, h] of VANOS) { const r0 = w / 2, hy = h - r0, n = w > 3 ? 19 : 13, an = w > 3 ? 0.5 : 0.42; for (let k = 0; k < n; k++) { const a = (Math.PI * (k + 0.06)) / n, b = (Math.PI * (k + 0.94)) / n, q = (g: number, e: number) => port.en(s + Math.cos(g) * e, hy + Math.sin(g) * e, 0.012); d.quad(q(a, r0), q(b, r0), q(b, r0 + an), q(a, r0 + an), DOV[(k * 7 + Math.round(s)) % 4], S); } } });
      // pilares: plinto, basa e imposta molduradas, por las tres caras vistas
      const abraza = (a: number, b: number, h0: number, h1: number, v: number, c: string) => piedra(() => { const e = (s: number, w: number): P2 => F(s0 + s, t0 - w), g = [e(a - v, v), e(b + v, v), e(b + v, -0.7 - v), e(a - v, -0.7 - v)]; g.forEach((p, k) => { const q = g[(k + 1) % 4]; m.quad(v3(p, y + h0), v3(q, y + h0), v3(q, y + h1), v3(p, y + h1), c, haciaFuera(g, k)); }); m.quad(v3(g[0], y + h1), v3(g[1], y + h1), v3(g[2], y + h1), v3(g[3], y + h1), c, ARRIBA); m.quad(v3(g[0], y + h0), v3(g[1], y + h0), v3(g[2], y + h0), v3(g[3], y + h0), c, [0, -1, 0]); });
      const PIL = [[0, VANOS[0][0] - 1.25], [VANOS[0][0] + 1.25, VANOS[1][0] - 2.225], [VANOS[1][0] + 2.225, VANOS[2][0] - 1.25], [VANOS[2][0] + 1.25, s1 - s0]];
      PIL.forEach(([a, b], k) => { const e = k === 3 ? b - 0.3 : b; abraza(a, e, -0.6, 0.2, 0.17, '#97694d'); abraza(a, e, 0.2, 0.42, 0.12, '#a87b5c'); abraza(a, e, 0.42, 0.52, 0.06, '#b38867'); const i0 = k === 0 ? b - 0.35 : a, i1 = k === 3 ? a + 0.45 : b; abraza(i0, i1, 2.3, 2.36, 0.04, '#a87b5c'); abraza(i0, i1, 2.36, 2.46, 0.09, '#9c6e52'); abraza(i0, i1, 2.46, 2.56, 0.14, '#b38867'); });
      // paño cerrado de la derecha: zócalo de mampostería, hilada de piedra y revoco
      const cerrado = plano(pm, pb, y); piedra(() => muro(pm, pb, hondo, hondo, y + 1.5, y + 1.5, '#bf9474', MAMPOSTERIA, S)); m.con(MAT.enfoscado, () => muro(pm, pb, y + 1.5, y + 1.5, y + ep, y + ep, REV, ENLUCIDO, S)); cerrado.caja(0, cerrado.L, 1.48, 1.66, 0.09, ROJA_CLARA);
      for (let k = 0; k < 7; k++) cerrado.rect(0, 0.25 + 0.4 * ((k * 5) % 3) / 2, 1.72 + k * 0.46, 2.12 + k * 0.46, 0.012, ROJA_CLARA);
      // cornisa moldurada y tejaroz
      const todo = plano(pa, pb, y); for (const [h0, h1, v] of [[4.72, 4.82, 0.06], [4.82, 4.95, 0.14], [4.95, 5.1, 0.24]]) todo.caja(-v * 0.6, todo.L, h0, h1, v, ROJA_CLARA);
      const pc = F(s2, 0.4), pd = F(s0, 0.4), po = F(s0, 0.02); seg.push([...pb, ...pc], [...pm, ...pb]); for (const [a, b] of PIL) seg.push([...F(s0 + a, t0), ...F(s0 + b, t0)], [...F(s0 + a, t0 + 0.7), ...F(s0 + b, t0 + 0.7)], [...F(s0 + a, t0), ...F(s0 + a, t0 + 0.7)], [...F(s0 + b, t0), ...F(s0 + b, t0 + 0.7)]);
      piedra(() => { muro(pb, pc, hondo, hondo, y + ep, y + cr, ROJA, SILLERIA, este); muro(po, pa, hondo, hondo, y + cr - 0.12, y + ep, SAL, SILLERIA, oeste); }); seg.push([...pa, ...pd]);
      m.con(MAT.enfoscado, () => muro(F(s0 + 0.35, 0.02), F(s0 + 0.35, t0 + 0.02), y - 0.2, y - 0.2, y + ep, y + ep, BL, ENLUCIDO, este));
      m.con(MAT.teja, () => { const a = F(s0 - 0.3, t0 - 0.42), b = F(s2 + 0.3, t0 - 0.42), c = F(s2 + 0.3, 0.4), f = F(s0 - 0.3, 0.4); m.quad(v3(a, y + ep - 0.02), v3(b, y + ep - 0.02), v3(c, y + cr), v3(f, y + cr), TEJA_A, ARRIBA); m.quad(v3(a, y + ep - 0.14), v3(b, y + ep - 0.14), v3(b, y + ep), v3(a, y + ep), '#7a553f', S); m.quad(v3(a, y + ep - 0.14), v3(b, y + ep - 0.14), v3(c, y + cr - 0.14), v3(f, y + cr - 0.14), '#8a7a66', [0, -1, 0]); m.quad(v3(a, y + ep - 0.14), v3(a, y + ep), v3(f, y + cr), v3(f, y + cr - 0.14), '#7a553f', oeste); });
      // bocas de teja del alero
      m.con(MAT.barro, () => { const n = Math.round((s2 - s0 + 0.6) / 0.21); for (let k = 0; k < n; k++) { const s = s0 - 0.2 + k * 0.21, q = (e: number, h: number, w: number): V3 => v3(F(s + e, t0 - w), y + ep + h), c = ['#a87a5c', '#96684d', '#b58a6a'][(k * 5) % 3]; m.quad(q(-0.085, -0.02, 0.47), q(0, 0.075, 0.47), q(0, 0.29, -0.1), q(-0.085, 0.2, -0.1), c, ARRIBA); m.quad(q(0, 0.075, 0.47), q(0.085, -0.02, 0.47), q(0.085, 0.2, -0.1), q(0, 0.29, -0.1), c, ARRIBA); m.tri(q(-0.085, -0.02, 0.47), q(0.085, -0.02, 0.47), q(0, 0.075, 0.47), c, S); } });
      // interior: fondo encalado, cuarto blanco con zócalo de mampostería, techo y suelo de losas
      const fo = 0.16; m.con(MAT.enfoscado, () => { muro(F(s0 + 0.35, fo), F(17.6, fo), y - 0.2, y - 0.2, y + 5.6, y + 5.6, BL, ENLUCIDO, S); muro(F(17.6, fo), F(17.6, t0 + 0.02), y - 0.2, y - 0.2, y + 5.6, y + ep, BL, ENLUCIDO, oeste); m.quad(v3(F(s0 + 0.35, t0 + 0.7), y + 5.02), v3(F(17.6, t0 + 0.7), y + 5.02), v3(F(17.6, fo), y + 5.6), v3(F(s0 + 0.35, fo), y + 5.6), '#cfc4b1', [0, -1, 0]); }); seg.push([...F(s0, fo), ...F(17.6, fo)], [...F(17.6, fo), ...F(17.6, t0)]);
      piedra(() => { for (let k = 0; k < 9; k++) for (let i = 0; i < 2; i++) m.quad(v3(F(s0 + 0.36 + k * 1.475, t0 + 0.02 + i * 1.42), y + 0.03), v3(F(s0 + 1.81 + k * 1.475, t0 + 0.02 + i * 1.42), y + 0.03), v3(F(s0 + 1.81 + k * 1.475, t0 + 1.42 + i * 1.42), y + 0.03), v3(F(s0 + 0.36 + k * 1.475, t0 + 1.42 + i * 1.42), y + 0.03), ['#b39c84', '#a98f77', '#bba78f'][(k * 2 + i) % 3], ARRIBA); });
      const cu0 = F(s0 + 0.35, -0.6), cu1 = F(8.1, -0.6), cu2 = F(8.1, fo); seg.push([...cu0, ...cu1], [...cu1, ...cu2]);
      for (const [a, b, n] of [[cu0, cu1, S], [cu1, cu2, este]] as [P2, P2, V3][]) { piedra(() => muro(a, b, y - 0.2, y - 0.2, y + 1.62, y + 1.62, '#a87f66', MAMPOSTERIA, n)); m.con(MAT.enfoscado, () => muro(a, b, y + 1.62, y + 1.62, y + 5.6, y + 5.6, BL, ENLUCIDO, n)); }
      { const w = plano(cu0, cu1, y); w.rect(2.2, 2.78, 2.75, 3.55, 0.02, '#4a3527'); w.rect(2.26, 2.72, 2.81, 3.49, 0.03, HUECO); const e = plano(cu1, cu2, y); e.rect(0.02, 0.72, 0.03, 2.12, 0.02, '#1f1814'); }
      // contrafuerte de sillería dentro del pórtico y portada en arco con puerta de cuarterones
      const CF = R([[8.15, -0.55], [9.65, -0.55], [9.65, 0.4], [8.15, 0.4]]); lados(CF, y - 0.2, y + 5.6, SAL_O, SILLERIA, [2]); banda(CF, y - 0.2, y + 0.75, 0.1, ROJA_CLARA);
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
    lados(N, hondo, y + 5.4, '#9f8474', MAMPOSTERIA, [0, 1]); banda(N, y + 5.1, y + 5.45, 0.18, ROJA_CLARA); banda(N, y - 3, y + 0.4, 0.14, ROJA_OSC);
    const en = ensanchar(N, 0.35); inclinado([N[0], N[1], N[2], en[3], en[4], en[5]], [y + 7.3, y + 7.3, y + 7.3, y + 5.5, y + 5.5, y + 5.5], TEJA_A); m.con(MAT.teja, () => inclinado([N[0], N[1], N[2], en[3], en[4], en[5]], [y + 7.33, y + 7.33, y + 7.33, y + 5.53, y + 5.53, y + 5.53], TEJA_A));
    piedra(() => { muro(N[5], N[0], y + 5.4, y + 5.4, y + 5.4, y + 7.3, ROJA, SILLERIA, [-1, 0, 0]); muro(N[2], N[3], y + 5.4, y + 5.4, y + 7.3, y + 5.4, ROJA, SILLERIA, [1, 0, 0]); });
    { const w = plano(N[2], N[3], y); w.rect(3.2, 3.95, 2, 3.5, 0.04, ROJA_CLARA); w.rect(3.35, 3.8, 2.15, 3.35, 0.06, HUECO); }
    // torre: cuerpo bajo que sobresale al sur con su tejadillo, refuerzo de mampostería a poniente y campanario retranqueado
    const cb = 10.8, ca = 14.8, tu = 2.04, T = R([[0, 0], [4.1, 0], [4.1, 9.45], [0, 9.45]]), C = R([[0, tu], [4.1, tu], [4.1, 9.45], [0, 9.45]]);
    T.forEach((a, k) => { const b = T[(k + 1) % 4]; seg.push([...a, ...b]); piedra(() => muro(a, b, hondo, hondo, y + cb, y + cb, k === 0 ? '#b28f74' : ROJA, k === 3 ? SILLERIA : MAMPOSTERIA, haciaFuera(T, k))); });
    // esquinas de sillares del cuerpo bajo
    for (const [w, L_] of [[plano(T[0], T[1], y), 4.1], [plano(T[3], T[0], y), 9.45], [plano(T[1], T[2], y), 0]] as const) for (let k = 0; k < 13; k++) { const e = k % 2 ? 0.62 : 0.4, h = 0.4 + k * 0.78; if (L_ === 4.1) w.rect(0, e, h, h + 0.76, 0.012, k % 3 ? ROJA_CLARA : ROJA); if (L_) w.rect(L_ - e, L_, h, h + 0.76, 0.012, k % 3 ? ROJA_CLARA : ROJA); }
    const G = R([[-1, 0.3], [0, 0.3], [0, 9.4], [-1, 9.4]]); lados(G, hondo, y + 6.6, ROJA, MAMPOSTERIA, [1]); inclinado(G, [y + 6.6, y + 7.3, y + 7.3, y + 6.6], ROJA_OSC); piedra(() => { m.tri(v3(G[0], y + 6.6), v3(G[1], y + 6.6), v3(G[1], y + 7.3), ROJA, S); m.tri(v3(G[3], y + 6.6), v3(G[2], y + 6.6), v3(G[2], y + 7.3), ROJA, [-S[0], 0, -S[2]]); });
    // hierbas que han crecido sobre el refuerzo
    m.con(MAT.hoja, () => { for (let k = 0; k < 60; k++) { const g = [3.1, 5.6, 7.9][k % 3], [x, z] = F(-0.35 + 0.3 * ((k * 37) % 17) / 17, g + 0.9 * ((k * 53) % 19) / 19 - 0.45), a = k * 2.4, h = 0.25 + 0.35 * ((k * 29) % 13) / 13; m.tri([x - 0.03, y + 6.95, z], [x + 0.03, y + 6.95, z], [x + Math.cos(a) * 0.18, y + 7.05 + h, z + Math.sin(a) * 0.18], k % 2 ? '#6f7f45' : '#8b9152', [Math.cos(a), 0.5, Math.sin(a)]); } });
    banda(T, y + cb - 0.3, y + cb - 0.15, 0.1, ROJA_CLARA); banda(T, y + cb - 0.15, y + cb, 0.22, ROJA_CLARA); banda(T, y - 3, y + 0.5, 0.1, ROJA_OSC);
    // tejadillo del saliente sur
    m.con(MAT.teja, () => { const a = F(-0.35, -0.4), b = F(4.45, -0.4), c = F(4.45, tu), f = F(-0.35, tu); m.quad(v3(a, y + cb), v3(b, y + cb), v3(c, y + cb + 0.62), v3(f, y + cb + 0.62), TEJA_A, ARRIBA); m.quad(v3(a, y + cb - 0.12), v3(b, y + cb - 0.12), v3(b, y + cb), v3(a, y + cb), '#7a553f', S); });
    piedra(() => { for (const [s, n] of [[0, [-1, 0, 0.1]], [4.1, [1, 0, -0.1]]] as [number, V3][]) m.tri(v3(F(s, 0), y + cb), v3(F(s, tu), y + cb), v3(F(s, tu), y + cb + 0.6), ROJA, n); });
    lados(C, y + cb, y + ca, ROJA_CLARA, SILLERIA, [], false); banda(C, y + ca - 0.25, y + ca, 0.2, ROJA_CLARA);
    const w0 = plano(C[0], C[1], y), w1 = plano(C[1], C[2], y), w2 = plano(C[2], C[3], y), w3 = plano(C[3], C[0], y);
    // dentellones bajo el alero
    for (const w of [w0, w1, w2, w3]) for (let s = 0.1; s < w.L - 0.1; s += 0.3) w.caja(s, s + 0.14, ca - 0.42, ca - 0.25, 0.13, ROJA_CLARA);
    dosAguas([C[1], C[2], C[3], C[0]], y + ca, F(2.05, tu + 2.05), F(2.05, 7.4), y + ca + 0.95, TEJA_A, 0.42);
    { const [x, z] = F(2.05, 5.7), h = y + ca + 0.9; m.con(MAT.metal, () => { for (const n of [[1, 0], [0, 1]]) { const e = (a: number, b: number): V3 => [x + n[0] * a, h + b, z + n[1] * a]; for (const g of [1, -1]) { m.quad(e(-0.02, 0), e(0.02, 0), e(0.02, 1.15), e(-0.02, 1.15), '#2a2a2c', [n[1] * g, 0, n[0] * g]); if (n[0]) { m.quad(e(-0.24, 0.85), e(0.24, 0.85), e(0.24, 0.89), e(-0.24, 0.89), '#2a2a2c', [0, 0, g]); m.quad(e(0.02, 0.4), e(0.36, 0.45), e(0.36, 0.53), e(0.02, 0.55), '#2a2a2c', [0, 0, g]); } } } }); }
    const vano = (w: ReturnType<typeof plano>, s: number, campana = false) => { w.arco(s, 1.25, 12.4, 14.42, 0.02, ROJA); w.arco(s, 0.9, 12.5, 14.22, 0.03, HUECO); if (campana) { for (const [h0, h1, a] of [[13.5, 13.62, 0.1], [13.3, 13.5, 0.17], [13.05, 13.3, 0.21], [12.98, 13.05, 0.26]]) w.caja(s - a, s + a, h0, h1, 0.05 + a * 0.4, '#7d7a63'); w.caja(s - 0.4, s + 0.4, 13.62, 13.76, 0.09, '#4a3a2c'); } };
    vano(w0, 2.05); vano(w1, 2.7); vano(w1, 5); vano(w2, 2.05); vano(w3, 2.85, true); vano(w3, 5.05, true);
    // reloj de poniente
    { const { en: q } = w3, S0 = 1.4, H0 = 13.05, disco = (r: number, v: number, c: string) => { d.mat = MAT.enfoscado; for (let k = 0; k < 28; k++) { const a = (k * Math.PI) / 14, b = ((k + 1) * Math.PI) / 14; d.tri(q(S0, H0, v), q(S0 + Math.cos(a) * r, H0 + Math.sin(a) * r, v), q(S0 + Math.cos(b) * r, H0 + Math.sin(b) * r, v), c, [-1, 0, 0]); } };
      disco(0.6, 0.05, '#8d8d8c'); disco(0.55, 0.065, '#efede6'); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; w3.rect(S0 + Math.cos(a) * 0.45 - 0.022, S0 + Math.cos(a) * 0.45 + 0.022, H0 + Math.sin(a) * 0.45 - 0.045, H0 + Math.sin(a) * 0.45 + 0.045, 0.075, '#1c1c1e'); } w3.rect(S0 - 0.02, S0 + 0.02, H0, H0 + 0.4, 0.08, '#1c1c1e'); w3.rect(S0, S0 + 0.27, H0 - 0.02, H0 + 0.02, 0.08, '#1c1c1e'); }
    // ventanucos del cuerpo bajo
    { const w = plano(T[0], T[1], y); w.rect(2, 2.38, 8.6, 9.35, 0.02, HUECO); w.rect(2.5, 2.75, 7.2, 7.6, 0.02, HUECO); const o = plano(T[3], T[0], y); o.rect(3, 3.45, 7.75, 8.6, 0.02, HUECO); }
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
    const tapa = (a: P2, b: P2, y0: number, y1: number, n_: V3, choca = true) => { const k_ = choca ? 0 : 0.02, a_: P2 = [a[0] + n_[0] * k_, a[1] + n_[2] * k_], b_: P2 = [b[0] + n_[0] * k_, b[1] + n_[2] * k_]; m.con(MAT.enfoscado, () => muro(a_, b_, y0, y0, y1, y1, OCRE, ENLUCIDO, n_)); if (choca) seg.push([...a, ...b]); };
    tapa(A, atras[0], hondo, y + al, [-u[0], 0, -u[1]]); tapa(B, atras[5], hondo, y + al, [u[0], 0, u[1]]); tapa(atras[0], atras[1], hondo, y + al, at); tapa(atras[4], atras[5], hondo, y + al, at);
    tapa(atras[1], atras[2], y + 3.9, y + al, [-u[0], 0, -u[1]], false); tapa(atras[3], atras[4], y + 3.9, y + al, [u[0], 0, u[1]], false); tapa(atras[2], atras[3], y + 3.7, y + al, at, false);
    for (const [s, g] of [[s0, 1], [s1, -1]]) { const a = G(s, -0.4), b = G(s, f0); m.con(MAT.enfoscado, () => muro(a, b, hondo, hondo, y + 4, y + 4, '#c3a08c', ENLUCIDO, [u[0] * g, 0, u[1] * g])); { const e: P2 = [-u[0] * g * 0.06, -u[1] * g * 0.06]; tapa([a[0] + e[0], a[1] + e[1]], [b[0] + e[0], b[1] + e[1]], hondo, y + 3.95, [-u[0] * g, 0, -u[1] * g]); } seg.push([...G(s, 0), ...b]);
      const w = g > 0 ? plano(b, a, y) : plano(a, b, y); w.rect(0, w.L, -0.6, 1.2, 0.012, MALVA); if (g < 0) { w.rect(2.2, 3.1, 0.2, 2.4, 0.03, '#2b2b2f'); w.caja(0.75, 1.35, 1.35, 1.9, 0.22, '#e8b92a'); w.rect(0.85, 1.25, 1.7, 1.76, 0.225, '#3b3524'); w.caja(3.5, 5.1, 1.25, 2.2, 0.08, '#2b2b2f'); w.rect(3.6, 5, 1.34, 2.11, 0.085, '#c9ced0'); for (let k = 0; k < 5; k++) w.rect(3.68 + k * 0.26, 3.88 + k * 0.26, 1.45 + 0.08 * (k % 2), 1.8 + 0.1 * (k % 3), 0.09, '#f3f1ea'); } }
    m.con(MAT.enfoscado, () => m.quad(v3(G(s0, -0.4), y + 3.95), v3(G(s1, -0.4), y + 3.95), v3(G(s1, f0), y + 3.95), v3(G(s0, f0), y + 3.95), '#b99c86', [0, -1, 0]));
    // ventanas con persiana negra remetidas
    const vent = (a: number, b: number, h0: number, h1: number, cristal = 0) => { q.rect(a, b, h0, h1, 0.012, '#8d766d'); q.rect(a + 0.12, b, h0, h1 - 0.08, 0.016, PERSIANA_N); if (cristal) { m.con(MAT.vidrio, () => q.rect(a + 0.16, b - 0.04, h0 + 0.05, h0 + cristal, 0.02, '#6f8592')); q.rect((a + b) / 2 + 0.02, (a + b) / 2 + 0.08, h0 + 0.05, h0 + cristal, 0.024, PERSIANA_N); } for (let h = h0 + Math.max(cristal, 0.05); h < h1 - 0.1; h += 0.055) q.rect(a + 0.14, b - 0.02, h, h + 0.01, 0.022, '#1e1f23'); q.caja(a - 0.08, b + 0.08, h0 - 0.08, h0, 0.09, '#2c2528'); };
    for (const [a, b] of [[2.67, 4.65], [15.05, 17], [17.6, 19.5]]) vent(a, b, 1.25, 2.75);
    vent(5.14, 7.0, 1.25, 2.75, 1.38); for (const s of [5.9, 6.5]) q.rect(s, s + 0.07, 1.25, 2.67, 0.03, PERSIANA_N); q.rect(5.26, 7, 2.55, 2.67, 0.03, PERSIANA_N);
    for (const [a, b] of [[3.1, 4.25], [5.5, 6.6], [15.5, 16.6], [18, 19.2]]) vent(a, b, 4.98, 6.2, 0.22);
    // balcón corrido con tres puertas, barandilla negra y banderas
    q.caja(7.2, 14.8, 3.92, 4.12, 0.95, '#b7968a'); q.reja(7.24, 14.76, 4.12, 5.15, 0.92, 0.13);
    for (const s of [7.24, 14.76]) d.con(MAT.metal, () => { for (let v = 0.06; v < 0.92; v += 0.13) d.quad(q.en(s, 4.12, v), q.en(s, 4.12, v + 0.02), q.en(s, 5.15, v + 0.02), q.en(s, 5.15, v), FORJA, [u[0], 0, u[1]]); d.quad(q.en(s, 5.11, 0), q.en(s, 5.11, 0.92), q.en(s, 5.15, 0.92), q.en(s, 5.15, 0), FORJA, [u[0], 0, u[1]]); });
    for (const [a, b] of [[7.95, 9.1], [10.4, 11.6], [12.95, 14.1]]) { q.rect(a, b, 4.12, 6.25, 0.012, '#8d766d'); q.rect(a + 0.1, b, 4.12, 6.17, 0.016, PERSIANA_N); for (let h = 4.2; h < 6.1; h += 0.055) q.rect(a + 0.12, b - 0.02, h, h + 0.01, 0.022, '#1e1f23'); }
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
      for (const e of [0.02, alto / 2, alto - 0.02]) for (const g of [1, -1]) m.quad(en(0, e - 0.015), en(w.l, e - 0.015), en(w.l, e + 0.015), en(0, e + 0.015), '#8d9296', [nn[0] * g, 0, nn[2] * g]);
      for (let s = 0.25; s < w.l; s += 0.25) for (const g of [1, -1]) m.quad(en(s - 0.004, 0), en(s + 0.004, 0), en(s + 0.004, alto), en(s - 0.004, alto), '#a3a8ab', [nn[0] * g, 0, nn[2] * g]);
      for (let e = 0.2; e < alto; e += 0.2) for (const g of [1, -1]) m.quad(en(0, e - 0.004), en(w.l, e - 0.004), en(w.l, e + 0.004), en(0, e + 0.004), '#a3a8ab', [nn[0] * g, 0, nn[2] * g]);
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
