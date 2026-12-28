/** Plaza Mayor de cerca: tejas con relieve, canalones, fachada de Mayor 5 y chimenea del Centro Social.
 *  Manda Street View de abril de 2024; lo que allí no se ve sale de las fotos del Catastro (otoño de 2017) y de otras de 2015. Alturas y vuelos, estimados sobre foto. */
import { bajante, caja_, recercado, ventanaR, type Hueco } from './carpinteria';
import { pano } from './casas';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import type { Fachada } from '../datos';
import { brazo } from './ayuntamiento';
import { centroPlaza, CREMA_CS, tapiaCosta } from './centrosocial';
import { balconLira, cable, Cara, HIERRO, numero } from './plazadetalle';
import type { Segmento } from './edificios';

/** Tejados que se ven desde la plaza. `teja`: color leído en la foto; `pers`: cuánto bajan las persianas, si se ve; `mixta`: teja ancha de hormigón en vez de curva. */
export const PLAZA: Record<string, { teja?: string; mixta?: 1; al?: string; vuelo?: number; limas?: 1; pers?: number; f?: Partial<Fachada> } | undefined> = {
  '1130505WM7013S_part1': { teja: '#9c7d66', mixta: 1, al: 'no', vuelo: 0.42 },
  '1130506WM7013S_part4': { teja: '#9a6b5c', al: 'no', vuelo: 0.35, f: { h: '_', rc: undefined, no: undefined, c: '#a97a58', zc: '#eadcc0' } },
  '1130507WM8013S_part1': { f: { h: '_', no: undefined, c: '#e9d9b6' } },
  // Cobertizo del costado: revocado y con portón verde, no de ladrillo.
  '1130506WM7013S_part3': { teja: '#8f7f6c', vuelo: 0.2, al: 'no', f: { m: 'r', c: '#e3d8c4', rc: undefined, zc: '#a79a88', zh: 0.35, k: '#3b8f70', pt: 1, no: undefined, frente: [-121.4, -61.9, -116.6, -62.5], h: 'P@2.2:1.25' } },
  '1130508WM7013S_part1': { teja: '#a07c65', mixta: 1, al: 'no', vuelo: 0.6, limas: 1, f: { h: '_', m: 'r', c: CREMA_CS, c2: undefined, m2: undefined, zc: undefined, zh: undefined, z: undefined, otras: undefined } },
  '1331204WM7013S_part1': { al: 'no', vuelo: 0.3, limas: 1, f: { cu: 1, gi: 1, otras: [{ frente: [-19.6, -173.8, -7.8, -175.9], h: '_', c: '#e3c7b0' }] } }, '1331204WM7013S_part2': { al: 'no', vuelo: 0.3 }, '1231723WM7013S_part1': { pers: 0.55 }, '1231724WM7013S_part1': { f: { ub: -0.3, c: '#dcc79c', rc: '#5f5c66', zc: '#5f5c66' } }, '1231726WM7013S_part1': {}, '1229401WM7013S_part3': {}, '1229415WM7013S_part1': {},
};
/** Teja con relieve: el ancho de cada pieza viaja en el giro. */
export const conTeja = (m: Malla, ancho: number, f: () => void) => { const g = m.giro; m.giro = ancho; m.con(MAT.tejaFina, f); m.giro = g; };

const OCRE = '#cdb06a', NEGRO = '#1d1b1a';

/** Tubo recto entre dos puntos. */
export function tubo(m: Malla, a: V3, b: V3, r: number, c: string, lados = 8) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, t = d.map((v) => v / l), h = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const cruz = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  let u = cruz(t, h); const lu = Math.hypot(u[0], u[1], u[2]); u = u.map((v) => v / lu); const v = cruz(t, u);
  const dir = (k: number): V3 => { const g = (k * 2 * Math.PI) / lados, x = Math.cos(g), y = Math.sin(g); return [u[0] * x + v[0] * y, u[1] * x + v[1] * y, u[2] * x + v[2] * y]; };
  const p = (o: V3, n: V3): V3 => [o[0] + n[0] * r, o[1] + n[1] * r, o[2] + n[2] * r];
  for (let k = 0; k < lados; k++) { const n0 = dir(k), n1 = dir(k + 1); m.quad(p(a, n0), p(b, n0), p(b, n1), p(a, n1), c, dir(k + 0.5)); }
}

/** Canalón de media caña con sus soportes, por fuera de la teja. `d` = distancia del eje a la pared. */
export function canalon(m: Malla, P: Pared, s0: number, s1: number, y: number, d: number, c: string) {
  const r = 0.068, N = 7, e = (s: number, k: number, q: number): V3 => { const g = Math.PI + (Math.PI * k) / N; return P.en(s, y + Math.sin(g) * q, d + Math.cos(g) * q); };
  m.con(MAT.metal, () => {
    for (let k = 0; k < N; k++) { const g = Math.PI + (Math.PI * (k + 0.5)) / N, n: V3 = [P.nx * Math.cos(g), Math.sin(g), P.nz * Math.cos(g)];
      m.quad(e(s0, k, r), e(s1, k, r), e(s1, k + 1, r), e(s0, k + 1, r), c, n); m.quad(e(s0, k, r - 0.006), e(s1, k, r - 0.006), e(s1, k + 1, r - 0.006), e(s0, k + 1, r - 0.006), '#5e5a52', [-n[0], -n[1], -n[2]]);
      for (const s of [s0, s1]) m.tri(P.en(s, y, d), e(s, k, r), e(s, k + 1, r), c, [P.ux * (s === s0 ? -1 : 1), 0, P.uz * (s === s0 ? -1 : 1)]); }
    tubo(m, P.en(s0, y, d + r), P.en(s1, y, d + r), 0.009, c, 6);
    for (let s = s0 + 0.4; s < s1; s += 0.75) P.caja(m, s - 0.012, s + 0.012, y - 0.004, y + 0.008, d - r, d + r, '#77756e');
  });
}

/** Bajada: codo desde el canalón hasta la pared y tubo hasta abajo. */
function bajada(m: Malla, P: Pared, s: number, y: number, d: number, pie: number, c: string) {
  m.con(MAT.plastico, () => { tubo(m, P.en(s, y - 0.05, d), P.en(s, y - 0.2, d), 0.045, c); tubo(m, P.en(s, y - 0.18, d), P.en(s, y - 0.52, 0.065), 0.045, c); });
  bajante(m, P, s, pie, y - 0.5, c);
}

/** Mayor 5 (1130505): puerta blanca en alto con escalinata y dos pasamanos, recercados ocres anchos y tres balcones. */
export function mayor5(m: Malla, d: Malla, P: Pared, _g: number, ale: number, cortes: Hueco[], _c: string, gs: (s: number) => number) {
  if (P.L < 8 || P.L > 9) return;
  const S = (v: number) => P.L - v, sp = S(4.25), g = Math.max(gs(sp - 1.6), gs(sp), gs(sp + 1.6)) + 0.03, hu = (v: number, w: number, y0: number, y1: number): Hueco => ({ a: S(v) - w / 2, b: S(v) + w / 2, y0, y1 });
  const MAD = '#94592f', CAL = '#efede4', K = new Cara(P, g);
  const cerco = (h: Hueco, w: number, pie: boolean) => { cortes.push(h); recercado(d, P, h, w, OCRE, pie, 0.03); };
  // ventanas de abajo, con su reja baja de forja
  for (const [v, w, ba, sem] of [[1.86, 1.36, 0.985, 21], [6.64, 1.8, 0.68, 33]]) {
    const h = hu(v, w, g + 1.5, g + 2.68); cerco(h, 0.24, false);
    ventanaR(m, d, P, h, { carp: MAD, pared: OCRE, prof: 0.24, sem, persiana: ba, colorPersiana: CAL, alfeizar: '#d8ccaa' });
    if (w > 1.5) d.con(MAT.madera, () => { for (const q of [-0.3, 0.3]) P.caja(d, S(v) + q - 0.04, S(v) + q + 0.04, h.y0 + 0.05, h.y1 - 0.05, -0.228, -0.17, MAD); });
    d.con(MAT.metal, () => { for (const y of [0.05, 0.2]) P.caja(d, h.a, h.b, h.y0 + y, h.y0 + y + 0.014, -0.03, -0.016, NEGRO); const n = Math.round(w / 0.075); for (let k = 0; k <= n; k++) { const s = h.a + (w * k) / n; P.caja(d, s - 0.005, s + 0.005, h.y0 + 0.02, h.y0 + 0.23, -0.028, -0.018, NEGRO); } });
  }
  // balcones
  const yb = ale - 2.75;
  for (const [v, w, ba, sem] of [[1.79, 0.85, 0.985, 5], [4.15, 0.9, 0.985, 8], [6.52, 0.93, 0.985, 13]]) {
    const h = hu(v, w, yb + 0.02, yb + 2.12); cerco(h, 0.24, true); ventanaR(m, d, P, h, { carp: CAL, pared: OCRE, prof: 0.24, sem, persiana: ba, colorPersiana: CAL });
    balconLira(m, d, K, v - 0.82, v + 0.82, yb - g, 0.5, OCRE);
  }
  // puerta blanca de tablas, con los churretes del agua, y farolillo
  const H = 0.66, q = hu(4.21, 1.16, g + H, g + H + 2.2), D = 0.3; cerco(q, 0.3, true); caja_(m, P, q, D, OCRE, '#d9d4c6', MAT.madera, '#a39a86');
  d.con(MAT.madera, () => { const n = 8, w = (q.b - q.a) / n; for (let k = 0; k < n; k++) P.caja(d, q.a + k * w + 0.003, q.a + (k + 1) * w - 0.003, q.y0 + 0.015, q.y1 - 0.01, -D + 0.004, -D + 0.03 + azar(k * 3) * 0.004, matiz('#c0ad8e', azar(k * 7 + 2), 0.08)); });
  d.con(MAT.enfoscado, () => { for (let k = 0; k < 17; k++) { const s = q.a + 0.05 + (q.b - q.a - 0.1) * azar(k * 5 + 1), w = 0.004 + 0.007 * azar(k * 3 + 4), h = 0.35 + 1.05 * azar(k * 11 + 6); P.plano(d, s - w, s + w, q.y0 + 0.02, q.y0 + 0.02 + h, -D + 0.0352, k % 3 ? '#a8957a' : '#d6c8ac'); } });
  d.con(MAT.metal, () => { const s = q.a + 0.12; P.caja(d, s - 0.02, s + 0.02, q.y0 + 0.92, q.y0 + 1.1, -D + 0.034, -D + 0.044, '#8c7a4a'); P.caja(d, s - 0.01, s + 0.1, q.y0 + 1.03, q.y0 + 1.045, -D + 0.05, -D + 0.07, '#8c7a4a'); });
  { const s = S(4.25), y = q.y1 - 0.42, z = -0.12; d.con(MAT.metal, () => { tubo(d, P.en(s, y + 0.27, z), P.en(s, q.y1, z), 0.006, NEGRO, 5); P.caja(d, s - 0.08, s + 0.08, y + 0.2, y + 0.225, z - 0.08, z + 0.08, NEGRO); P.caja(d, s - 0.045, s + 0.045, y + 0.225, y + 0.27, z - 0.045, z + 0.045, NEGRO); P.caja(d, s - 0.055, s + 0.055, y - 0.015, y, z - 0.055, z + 0.055, NEGRO); for (const a of [-1, 1]) for (const b of [-1, 1]) P.caja(d, s + a * 0.06 - 0.006, s + a * 0.06 + 0.006, y, y + 0.2, z + b * 0.06 - 0.006, z + b * 0.06 + 0.006, NEGRO); });
    d.con(MAT.vidrio, () => P.caja(d, s - 0.052, s + 0.052, y, y + 0.2, z - 0.052, z + 0.052, '#cfcab8')); }
  numero(d, K, 4.2, q.y1 - g + 0.47, '5');
  // junta de las dos hojas y herrajes; raja que baja del alero, tubo suelto bajo el balcón, caja y contador de la izquierda
  d.con(MAT.madera, () => { K.caja(d, 4.195, 4.225, H + 0.02, H + 2.19, -D + 0.03, -D + 0.045, '#8f7c62'); for (const y of [0.35, 1.25, 1.9]) for (const s of [3.66, 4.25]) K.caja(d, s, s + 0.5, H + y, H + y + 0.02, -D + 0.034, -D + 0.037, '#97856b'); });
  const y0 = ale - g; cable(d, K, [[5.03, y0 - 0.15], [5.0, 5.2], [5.05, 4.2], [5.03, yb - g + 1.02]], 7, 0.0025, 0, '#6f5f4c'); d.con(MAT.plastico, () => { tubo(d, K.p(5.02, yb - g - 0.17, 0.03), K.p(4.98, yb - g - 0.46, 0.03), 0.012, '#8b6a50', 6); K.caja(d, 0.44, 0.56, 2.86, 3.0, 0, 0.03, '#d3cfc6'); K.caja(d, 0.0, 0.34, 1.72, 2.08, 0.028, 0.15, '#a7a496'); K.caja(d, 0.03, 0.31, 1.76, 2.04, 0.15, 0.157, '#bab7aa'); K.caja(d, 0.09, 0.2, 1.88, 1.99, 0.157, 0.161, '#4c5254'); K.caja(d, 0.02, 0.2, 2.44, 2.72, 0.028, 0.12, '#dcd9d0'); });
  cable(d, K, [[0.1, 2.44], [0.06, 2.25], [0.1, 2.08]], 3, 0.01, 0.05); cable(d, K, [[0.15, y0 - 0.33], [3, y0 - 0.3], [6, y0 - 0.32], [8.3, y0 - 0.3]], 17, 0.013, 0.045);
  // escalinata de hormigón: cada peldaño asoma por los tres lados
  m.con(MAT.hormigon, () => { for (let k = 0; k < 4; k++) { const y = g + H - 0.165 * k, w = 0.86 + 0.33 * k, f = 0.44 + 0.29 * k, c = ['#a89f8b', '#9f9682', '#a59b87', '#9a917e'][k]; P.caja(m, sp - w, sp + w, g - 0.5, y - 0.045, 0, f - 0.02, c, false); P.caja(m, sp - w - 0.02, sp + w + 0.02, y - 0.045, y, 0, f, c, true); } });
  // pasamanos granates: tubo separado de la pared, con dos soportes en codo y su chapa atornillada (Street View, 2024)
  const GRANATE = '#74302a';
  for (const v of [-1, 1]) { const D = 0.075, A = P.en(sp + v * 0.98, g + 1.38, D), B = P.en(sp + v * 1.89, g + 0.76, D); d.con(MAT.metal, () => { tubo(d, A, B, 0.023, GRANATE, 10); for (const [e, f] of [[A, -1], [B, 1]] as [V3, number][]) { const n: V3 = [P.ux * v * f, -0.56 * f, P.uz * v * f]; for (let k = 0; k < 8; k++) { const q = (t: number): V3 => { const a = (t * Math.PI) / 4, z = Math.cos(a) * 0.023, h = Math.sin(a) * 0.023; return [e[0] + P.nx * z + P.ux * v * h * 0.56, e[1] + h * 0.83, e[2] + P.nz * z + P.uz * v * h * 0.56]; }; d.tri(e, q(k), q(k + 1), GRANATE, n); } }
    for (const t of [0.14, 0.86]) { const s = sp + v * (0.98 + 0.91 * t), y = g + 1.38 - 0.62 * t; tubo(d, P.en(s, y - 0.015, D), P.en(s, y - 0.085, D - 0.01), 0.011, GRANATE, 6); tubo(d, P.en(s, y - 0.08, D - 0.005), P.en(s, y - 0.1, 0.005), 0.011, GRANATE, 6); P.caja(d, s - 0.032, s + 0.032, y - 0.145, y - 0.055, 0, 0.008, '#5f2722'); for (const h of [-0.128, -0.072]) P.caja(d, s - 0.006, s + 0.006, y + h - 0.006, y + h + 0.006, 0.008, 0.013, '#a9a49c'); } }); }
}

/** Remates de los tejados y esquinas: se llama con cada pared de la casa. */
export function rematePlaza(id: string, m: Malla, d: Malla, P: Pared, o: { g: (s: number) => number; ale: number; vuelo: number; segs: Segmento[]; cortes: Hueco[]; c: string }) {
  const y = o.ale - 0.32 * o.vuelo - 0.03, z = o.vuelo + 0.1;
  if (id === '1130505WM7013S_part1') {
    const frente = Math.abs(P.L - 8.49) < 0.06, costado = Math.abs(P.L - 11.86) < 0.1;
    // Banda ocre de las esquinas. En el frente, `s` crece hacia la izquierda vista desde la plaza.
    const banda = (a: number, b: number) => m.con(MAT.enfoscado, () => P.caja(m, a, b, Math.min(o.g(a), o.g(b)) - 0.3, o.ale - 0.02, 0, 0.028, OCRE, false));
    if (frente) {
      const [x] = P.en(0, 0, 0), der = Math.abs(x + 102.3) < 0.3; if (!der) return; // la pared arranca siempre en la esquina derecha
      banda(-0.028, 0.5); banda(P.L - 0.34, P.L);
      canalon(d, P, -0.3, P.L, y, z, '#b59a55'); bajada(d, P, 0.72, y, z, o.g(0.72) + 0.02, '#c4a761'); bajada(d, P, P.L - 0.5, y, z, o.g(P.L - 0.5) + 0.02, '#c4a761'); brazo(d, P, 0.3, o.ale - 0.75);
      const c = P.L - 4.21, e = (s: number, q: number) => { const v = P.en(s, 0, q); return [v[0], v[2]]; }, k: [number, number][] = [[c - 1.87, 0], [c - 1.87, 1.31], [c + 1.87, 1.31], [c + 1.87, 0]];
      for (let i = 0; i < 3; i++) o.segs.push([...e(...k[i]), ...e(...k[i + 1])] as unknown as Segmento);
    } else if (costado) { const [x] = P.en(0, 0, 0); if (Math.abs(x + 102.3) < 0.3) banda(-0.028, 0.42); else banda(P.L - 0.42, P.L + 0.028); }
  }
  // Mayor 8: recercados dentados, buzón blanco y tapa en el zócalo (Street View, 2024; sitios estimados)
  if (id === '1231724WM7013S_part1' && Math.abs(P.L - 7.93) < 0.06) {
    m.con(MAT.enfoscado, () => { for (const h of o.cortes) for (let k = 0; h.y0 + k * 0.5 + 0.1 < h.y1; k++) for (const [e, f] of [[h.a, -1], [h.b, 1]]) { const s = e + f * 0.13, y0 = h.y0 + k * 0.5 + 0.08; P.caja(m, Math.min(s, s + f * 0.13), Math.max(s, s + f * 0.13), y0, Math.min(h.y1 + 0.1, y0 + 0.25), 0, 0.021, o.c); } });
    const s = P.L - 6.0, g = o.g(s); d.con(MAT.plastico, () => { P.caja(d, s - 0.15, s + 0.15, g + 1.2, g + 1.55, 0, 0.1, '#eeede8'); P.caja(d, s - 0.1, s + 0.1, g + 1.46, g + 1.48, 0.1, 0.104, '#55565a'); P.caja(d, P.L - 3.85, P.L - 3.55, o.g(P.L - 3.7) + 0.38, o.g(P.L - 3.7) + 0.62, 0.03, 0.05, '#e4e2db'); });
  }
  // Mayor 4: poyo bajo de hormigón pegado a la pared, junto a Mayor 5 (Street View, 2024)
  if (id === '1130507WM8013S_part1' && Math.abs(P.L - 3.55) < 0.06) mayor3(m, d, P, o.g(P.L / 2), o.ale, o.cortes);
  if (id === '1130506WM7013S_part4' && Math.abs(P.L - 5.35) < 0.06 && Math.abs(P.en(0, 0, 0)[0] + 109.3) < 0.3) { mayor4(m, d, P, o.g(P.L / 2), o.ale, o.cortes); canalon(d, P, -0.05, P.L + 0.1, y, z, '#e2ded4'); const g = o.g(0.7); m.con(MAT.hormigon, () => P.caja(m, -0.35, 1.1, g - 0.4, g + 0.33, 0.03, 0.42, '#a59b8a')); const A = P.en(-0.35, 0, 0.42), B = P.en(1.1, 0, 0.42); o.segs.push([A[0], A[2], B[0], B[2]] as unknown as Segmento); }
  if (id === '1130508WM7013S_part1') {
    const GRIS = '#a3a59f', esquina = Math.abs(P.L - 8.18) < 0.06, plaza = Math.abs(P.L - 9.79) < 0.06;
    // Costado oeste, todo revocado: una ventana alta y estrecha cerca de la esquina y, delante, la tapia que lo une al cobertizo (Street View, 2024)
    if (Math.abs(P.L - 3.7) < 0.06) { const [X] = P.en(0, 0, 0), ini = X > -113, S = (v: number) => (ini ? v : P.L - v), q: Hueco = { a: S(1.05) - 0.42, b: S(1.05) + 0.42, y0: o.ale - 2.45, y1: o.ale - 0.5 }; o.cortes.push(q);
      ventanaR(m, d, P, q, { carp: '#54483d', pared: CREMA_CS, prof: 0.22, sem: 5, metal: true, alfeizar: '#d9ceae' }); d.con(MAT.plastico, () => P.caja(d, q.a - 0.02, q.b + 0.02, q.y1 - 0.2, q.y1 + 0.02, -0.12, 0.05, '#6f685d'));
      const e = P.en(ini ? 0 : P.L, 0, 0), T: [number, number] = [-116.6, -62.5]; tapiaCosta(m, d, T, [e[0] + 0.02, e[2]], o.g(P.L / 2) - 0.12, 2.25, P); o.segs.push([...T, e[0], e[2]] as unknown as Segmento); }
    if (!esquina && !plaza) return;
    const [x] = P.en(0, 0, 0), ini = Math.abs(x + 105.3) < 0.3, a = ini ? -z - 0.07 : -o.vuelo, b = ini ? P.L + o.vuelo : P.L + z + 0.07;
    canalon(d, P, a, b, y, z, GRIS);
    if (plaza) centroPlaza(m, d, P, o.g(P.L / 2), o.ale, o.cortes);
  }
}

/** Mayor 3: portón de chapa plegada de tres hojas, losa con pretil, machón de ladrillo con caperuza y barandilla de barrotes ondulados (Street View, 2024, y foto del Catastro). */
function mayor3(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[]) {
  const C = new Cara(P, g), G0 = 0.48, G1 = 3.16, H = 3.2, D = 0.14, y0 = ale - g, X = [G0, 1.42, 2.2, G1], CH = '#7f837c';
  cortes.push({ a: P.L - G1, b: P.L - G0, y0: g + 0.02, y1: g + H }); caja_(m, P, cortes[cortes.length - 1], D, '#e0cda4', '#26282a', MAT.metal, '#9d9384');
  d.con(MAT.metal, () => { for (let h = 0; h < 3; h++) { const a = X[h] + 0.022, b = X[h + 1] - 0.022, n = Math.round((b - a) / 0.09), w = (b - a) / n, z = -D + 0.03; C.caja(d, a, b, 0.05, H - 0.05, -D + 0.002, z, CH);
      for (let k = 0; k < n; k++) { const s = a + (k + 0.5) * w; C.caja(d, s - w * 0.28, s + w * 0.28, 0.09, H - 0.09, z, z + 0.012, matiz(CH, azar(k * 3 + h), 0.05).getStyle()); } for (const y of [0.05, H - 0.09]) C.caja(d, a, b, y, y + 0.04, z, z + 0.018, '#6d716b'); }
    C.caja(d, G0, G1, H - 0.05, H, -D, 0.02, '#4b4d4b'); C.caja(d, 1.5, 1.54, 1.42, 1.6, -D + 0.04, -D + 0.06, '#b2b0a6'); tubo(d, C.p(1.52, 1.55, -D + 0.085), C.p(1.62, 1.55, -D + 0.085), 0.009, '#c4c2b8', 7); for (const s of [G0 + 0.02, G1 - 0.02]) for (const y of [0.5, 1.7, 2.8]) tubo(d, C.p(s, y, 0.0), C.p(s, y + 0.13, 0.0), 0.016, '#5b5e5b', 7); });
  // losa y pretil bajo de la terraza
  const l0 = y0 - 0.32; m.con(MAT.enfoscado, () => { C.caja(m, 0.04, P.L, l0, y0 + 0.14, 0, 0.09, '#ecdcba'); }); d.con(MAT.enfoscado, () => { for (let k = 0; k < 9; k++) { const s = 0.2 + 3.1 * azar(k * 7 + 1), w = 0.03 + 0.1 * azar(k); C.plano(d, s, s + w, l0, l0 + 0.06 + 0.2 * azar(k * 3), 0.0915, k % 2 ? '#d0bb95' : '#bfa98a'); } });
  const pr = y0 + 0.14, pa = pr + 1.12; pano(m, { ...P, L: 0, ux: P.ux, uz: P.uz, nx: P.nx, nz: P.nz, en: (s: number, y: number, q: number) => P.en(s, y, q) } as unknown as Pared, [P.L - 0.6, 0.05], [P.L - 0.06, 0.05], g + pr, g + pa, 8, '#a5704f', [0, 1]);
  m.con(MAT.enfoscado, () => { C.caja(m, 0.06, 0.6, pr, pa, -0.4, 0.049, '#9d6b4d'); }); m.con(MAT.hormigon, () => { C.caja(m, 0.02, 0.64, pa, pa + 0.05, -0.44, 0.09, '#e6decb'); const t = C.p(0.33, pa + 0.24, -0.175), e = [C.p(0.02, pa + 0.05, 0.09), C.p(0.64, pa + 0.05, 0.09), C.p(0.64, pa + 0.05, -0.44), C.p(0.02, pa + 0.05, -0.44)], n: V3[] = [[P.nx, 1, P.nz], [-P.ux, 1, -P.uz], [-P.nx, 1, -P.nz], [P.ux, 1, P.uz]]; e.forEach((v, k) => m.tri(v, e[(k + 1) % 4], t, '#e6decb', n[k])); });
  d.con(MAT.metal, () => { for (const y of [pr + 0.12, pa - 0.03]) C.caja(d, 0.6, P.L, y - 0.012, y + 0.012, 0.01, 0.045, HIERRO); const n = 25, K = 12; for (let k = 0; k <= n; k++) { const s = 0.64 + ((P.L - 0.68) * k) / n, f = (t: number): V3 => C.p(s + 0.02 * Math.sin(t * 6.28), pr + 0.12 + (pa - pr - 0.15) * t, 0.028 + 0.1 * Math.sin(Math.min(1, t * 1.5) * Math.PI) * (t < 0.67 ? 1 : 0)); for (let i = 0; i < K; i++) tubo(d, f(i / K), f((i + 1) / K), 0.0065, HIERRO, 4); } });
  numero(d, C, 0.27, 2.72, '3', 0, 0.9);
  cable(d, C, [[0.0, 3.1], [0.12, 3.18], [0.3, 3.36], [0.5, l0 - 0.03], [1.8, l0 - 0.02], [3.1, l0 - 0.04], [3.4, l0 - 0.12], [3.52, 3.05]], 5, 0.016, 0.1); cable(d, C, [[0.0, 3.16], [0.2, 3.3], [0.45, l0 - 0.07], [2, l0 - 0.06], [3.2, l0 - 0.08], [3.5, 3.12]], 11, 0.011, 0.13);
}
/** Mayor 4: ladrillo visto, huecos con jamba amarilla solo a la izquierda y dintel fino, balcón corrido de barrotes lisos, cortina parda y cajas de contadores (Street View, 2024). */
function mayor4(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[]) {
  const C = new Cara(P, g), y0 = ale - g, AM = '#e3c888', CR = '#eee3cb', LI = '#f0e4c4';
  const abre = (a: number, b: number, h0: number, h1: number) => { const h: Hueco = { a: P.L - b, b: P.L - a, y0: g + h0, y1: g + h1 }; cortes.push(h); return h; }, dintel = (a: number, b: number, y: number) => d.con(MAT.enfoscado, () => C.caja(d, a, b, y, y + 0.055, 0, 0.045, LI));
  // ventana baja con el estor crema echado
  ventanaR(m, d, P, abre(0.36, 1.54, 0.99, 2.18), { carp: '#d9cdb4', pared: CR, prof: 0.2, sem: 7, alfeizar: '#cdb79a' }); d.con(MAT.tela, () => { for (let k = 0; k < 24; k++) C.caja(d, 0.42, 1.48, 1.04 + k * 0.045, 1.079 + k * 0.045, -0.13, -0.116 + 0.004 * (k % 2), k % 2 ? '#e3dabd' : '#ded3b2'); C.caja(d, 0.93, 0.95, 1.02, 2.14, -0.12, -0.104, '#b9ab8c'); }); dintel(0.14, 1.72, 2.18); d.con(MAT.plastico, () => C.caja(d, 0.2, 0.33, 1.7, 2.02, 0, 0.07, '#ded5bf'));
  // puerta tapada con una cortina de tiras pardas
  const pu = abre(2.68, 3.92, 0.02, 2.13); caja_(m, P, pu, 0.22, CR, '#4a3a2e', MAT.madera, '#a5978a'); d.con(MAT.tela, () => { const n = 26; for (let k = 0; k < n; k++) { const s = 2.8 + (1.1 * k) / n; C.caja(d, s, s + 1.1 / n - 0.004, 0.05, 2.11, -0.09, -0.076 + 0.012 * (k % 2), ['#8d745f', '#7f6650', '#99806a', '#86705d'][k % 4]); } }); d.con(MAT.enfoscado, () => { C.caja(d, 2.6, 2.68, 0.0, 2.13, 0, 0.012, CR); C.caja(d, 2.69, 2.79, 0.02, 2.12, -0.1, -0.06, CR); }); dintel(2.46, 4.08, 2.13);
  d.con(MAT.hormigon, () => C.caja(d, 2.62, 3.98, -0.2, 0.025, -0.1, 0.12, '#9c8c7c'));
  // balcón: repisa amarilla fina y barrotes lisos
  ventanaR(m, d, P, abre(2.66, 3.9, 2.6, 4.42), { carp: '#ece6d8', pared: AM, prof: 0.24, sem: 11, persiana: 0.985, colorPersiana: '#ece7da' }); dintel(2.5, 4.04, 4.42); m.con(MAT.enfoscado, () => C.caja(m, 2.16, 4.2, 2.49, 2.58, 0, 0.3, '#ecd595')); barandal4(d, C, 2.19, 4.17, 2.58, 0.27);
  // ventanuco alto
  ventanaR(m, d, P, abre(2.68, 3.8, y0 - 0.88, y0 - 0.42), { carp: '#5a4636', pared: AM, prof: 0.24, sem: 3 }); dintel(2.56, 3.9, y0 - 0.42);
  numero(d, C, 3.22, 2.295, '4');
  // contador de fundición, caja blanca y sus cables; bajada negra por la derecha
  d.con(MAT.plastico, () => { C.caja(d, 4.13, 4.45, 1.5, 1.93, 0, 0.11, '#b5ab86'); C.caja(d, 4.16, 4.42, 1.54, 1.89, 0.11, 0.118, '#c3b992'); C.caja(d, 4.22, 4.36, 1.7, 1.82, 0.118, 0.122, '#5c5d53'); C.caja(d, 4.72, 5.02, 2.47, 2.8, 0, 0.11, '#e6e3da'); C.caja(d, 4.74, 5.0, 2.49, 2.78, 0.11, 0.117, '#eeebe3'); });
  cable(d, C, [[0.05, 3.05], [0.08, 2.75], [0.22, 2.5], [0.6, 2.41], [2.1, 2.42], [4.2, 2.38], [4.7, 2.45], [5.0, 2.4], [P.L, 2.5]], 9, 0.016, 0.04); cable(d, C, [[0.12, 3.0], [0.2, 2.62], [0.5, 2.48], [2.1, 2.46], [4.3, 2.43], [4.75, 2.47]], 21, 0.011, 0.06);
  cable(d, C, [[5.2, y0 - 0.2], [5.12, 4.6], [5.05, 3.6], [5.08, 2.9], [4.95, 2.4]], 33, 0.015, 0.04); cable(d, C, [[5.26, y0 - 0.2], [5.2, 4.3], [5.14, 3.2], [5.2, 2.55]], 37, 0.012, 0.05); cable(d, C, [[4.36, 2.42], [4.4, 2.15], [4.28, 1.95]], 39, 0.009, 0.05);
  // bajante blanca de la izquierda, con sus abrazaderas
  d.con(MAT.plastico, () => { const s = 0.05; tubo(d, C.p(s, y0 - 0.18, 0.4), C.p(s, y0 - 0.42, 0.08), 0.05, '#e9e6dc', 12); tubo(d, C.p(s, y0 - 0.4, 0.08), C.p(s, 0.06, 0.08), 0.05, '#e9e6dc', 12); tubo(d, C.p(s, 0.02, 0.08), C.p(s, 0.42, 0.08), 0.056, '#d8d4c8', 12); for (const y of [1.3, 3.1, 4.6]) C.caja(d, s - 0.062, s + 0.062, y, y + 0.035, 0, 0.14, '#9b9790'); });
  // desconchones del zócalo, a ras de suelo y bajo el ladrillo
  const pela = (s: number, y: number, w: number, h: number, sem: number) => { const q: [number, number][] = []; for (let k = 0; k < 11; k++) { const t = (k / 11) * 6.283, r = 0.55 + 0.45 * azar(sem + k * 3); q.push([s + Math.cos(t) * w * r, Math.max(0.005, y + Math.sin(t) * h * r)]); } C.poli(d, q, 0.034, '#a58c74'); };
  d.con(MAT.enfoscado, () => { pela(0.72, 0.1, 0.34, 0.2, 3); pela(1.3, 0.05, 0.3, 0.09, 8); pela(2.42, 0.12, 0.12, 0.24, 13); pela(4.35, 0.72, 0.34, 0.07, 19); pela(4.75, 0.78, 0.22, 0.1, 23); pela(4.2, 0.62, 0.1, 0.05, 29); pela(1.75, 0.86, 0.2, 0.05, 31); });
}
const barandal4 = (d: Malla, C: Cara, a: number, b: number, y: number, v: number) => d.con(MAT.metal, () => { for (const h of [0.08, 1.0]) { C.caja(d, a, b, y + h - 0.009, y + h + 0.009, v - 0.016, v + 0.016, HIERRO); for (const s of [a, b - 0.02]) C.caja(d, s, s + 0.02, y + h - 0.009, y + h + 0.009, 0, v, HIERRO); } const n = 13; for (let k = 0; k <= n; k++) { const s = a + 0.01 + ((b - a - 0.02) * k) / n; C.caja(d, s - 0.0075, s + 0.0075, y, y + 1.0, v - 0.0075, v + 0.0075, HIERRO); } for (const s of [a + 0.01, b - 0.01]) C.caja(d, s - 0.0075, s + 0.0075, y, y + 1.0, v * 0.5 - 0.0075, v * 0.5 + 0.0075, HIERRO); });

/** Chimenea del Centro Social: fuste de ladrillo visto, boca con pilarillos y losa. Asoma lo que se ve en las fotos sobre la cumbrera. */
export function chimeneaSocial(m: Malla, x: number, z: number, y0: number, cumbre: number, giro: number) {
  const LAD = '#a8654c', r = 0.4, y1 = cumbre + 1.0, ux = Math.cos(giro), uz = Math.sin(giro);
  const P = { L: 0, ux, uz, nx: -uz, nz: ux, en: (s: number, y: number, d: number): V3 => [x + ux * s - uz * d, y, z + uz * s + ux * d] } as unknown as Pared;
  const caja = (s0: number, s1: number, a: number, b: number, d0: number, d1: number, c: string) => { const e = P.en, n = (i: number, j: number): V3 => [ux * i - uz * j, 0, uz * i + ux * j];
    m.quad(e(s0, a, d1), e(s1, a, d1), e(s1, b, d1), e(s0, b, d1), c, n(0, 1)); m.quad(e(s0, a, d0), e(s1, a, d0), e(s1, b, d0), e(s0, b, d0), c, n(0, -1)); m.quad(e(s0, a, d0), e(s0, a, d1), e(s0, b, d1), e(s0, b, d0), c, n(-1, 0)); m.quad(e(s1, a, d0), e(s1, a, d1), e(s1, b, d1), e(s1, b, d0), c, n(1, 0)); m.quad(e(s0, b, d0), e(s1, b, d0), e(s1, b, d1), e(s0, b, d1), c, [0, 1, 0]); m.quad(e(s0, a, d0), e(s1, a, d0), e(s1, a, d1), e(s0, a, d1), c, [0, -1, 0]); };
  const fuste = (q: number, a: number, b: number) => { pano(m, P, [-q, q], [q, q], a, b, 8, LAD, [0, 1]); pano(m, P, [-q, -q], [q, -q], a, b, 8, LAD, [0, -1]); pano(m, P, [-q, -q], [-q, q], a, b, 8, LAD, [-1, 0]); pano(m, P, [q, -q], [q, q], a, b, 8, LAD, [1, 0]); };
  fuste(r, y0, y1); m.con(MAT.enfoscado, () => caja(-r - 0.035, r + 0.035, y1, y1 + 0.065, -r - 0.035, r + 0.035, LAD));
  m.con(MAT.liso, () => caja(-r + 0.1, r - 0.1, y1 + 0.065, y1 + 0.27, -r + 0.1, r - 0.1, '#1b1715'));
  m.con(MAT.enfoscado, () => { for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) if (a || b) caja(a * 0.32 - 0.07, a * 0.32 + 0.07, y1 + 0.065, y1 + 0.27, b * 0.32 - 0.07, b * 0.32 + 0.07, '#9d5b45'); });
  m.con(MAT.hormigon, () => caja(-r - 0.06, r + 0.06, y1 + 0.27, y1 + 0.33, -r - 0.06, r + 0.06, '#8c7b6b'));
}

/** Tablón de anuncios del pasadizo (foto de 2015): vitrina con marco y papeles. `s` crece desde el fondo hacia el arco. Medidas estimadas sobre la foto. */
export function tablon(d: Malla, P: Pared, y: number) {
  const a = 3.5, b = 5.1, y0 = y + 1.35, y1 = y + 2.45, M = '#232224', w = 0.055;
  P.plano(d, a + w, b - w, y0 + w, y1 - w, 0.016, '#8b8478');
  // papeles, con su grueso y algo torcidos de sitio
  [[0.14, 0.42, 0.42, 0.86, '#ece7da'], [0.2, 0.41, 0.12, 0.36, '#f1efe8'], [0.62, 0.9, 0.3, 0.72, '#e2dac4'], [1.0, 1.21, 0.5, 0.8, '#f1efe8'], [1.02, 1.3, 0.16, 0.38, '#ded8c8']].forEach(([s0, s1, h0, h1, c], k) => {
    const A = [a + (s0 as number), a + (s1 as number)], H = [y0 + 0.06 + (h0 as number), y0 + 0.06 + (h1 as number)]; P.caja(d, A[0], A[1], H[0], H[1], 0.017, 0.02 + k * 0.0008, c as string);
    for (let r = 0; r < 5; r++) { const h = H[1] - 0.05 - r * 0.045; if (h > H[0] + 0.03) P.plano(d, A[0] + 0.03, A[1] - 0.03 - 0.06 * azar(k * 9 + r), h - 0.006, h + 0.006, 0.0215 + k * 0.0008, r ? '#aaa69c' : '#3a3a3d'); }
  });
  d.con(MAT.madera, () => { P.caja(d, a, b, y0, y0 + w, 0, 0.09, M); P.caja(d, a, b, y1 - w, y1, 0, 0.09, M); P.caja(d, a, a + w, y0 + w, y1 - w, 0, 0.09, M); P.caja(d, b - w, b, y0 + w, y1 - w, 0, 0.09, M); P.caja(d, (a + b) / 2 - 0.02, (a + b) / 2 + 0.02, y0 + w, y1 - w, 0.02, 0.085, M); P.caja(d, a - 0.03, b + 0.03, y1, y1 + 0.025, 0, 0.13, M); });
}

/** Cota de la cumbrera del Centro Social en el modelo. */
export const CUMBRE_SOCIAL = 2.03;
