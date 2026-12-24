/** Plaza Mayor de cerca: tejas con relieve, canalones, fachada de Mayor 5 y chimenea del Centro Social.
 *  Manda Street View de abril de 2024; lo que allí no se ve sale de las fotos del Catastro (otoño de 2017) y de otras de 2015. Alturas y vuelos, estimados sobre foto. */
import { balconR, bajante, caja_, placa, recercado, ventanaR, type Hueco } from './carpinteria';
import { pano } from './casas';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import type { Fachada } from '../datos';
import { brazo } from './ayuntamiento';
import type { Segmento } from './edificios';

/** Tejados que se ven desde la plaza. `teja`: color leído en la foto; `pers`: cuánto bajan las persianas, si se ve; `mixta`: teja ancha de hormigón en vez de curva. */
export const PLAZA: Record<string, { teja?: string; mixta?: 1; al?: string; vuelo?: number; limas?: 1; pers?: number; f?: Partial<Fachada> } | undefined> = {
  '1130505WM7013S_part1': { teja: '#9c7d66', mixta: 1, al: 'no', vuelo: 0.42 },
  '1130506WM7013S_part4': { teja: '#9a6b5c', al: 'no', vuelo: 0.35, f: { pt: 3, kc: '#6b5342' } },
  '1130508WM7013S_part1': { teja: '#a07c65', mixta: 1, al: 'no', vuelo: 0.6, limas: 1, f: { h: 'P@6.3:1.0 R@8.3:1.3' } },
  '1331204WM7013S_part1': { al: 'no', vuelo: 0.3, limas: 1, f: { cu: 1, gi: 1, otras: [{ frente: [-19.6, -173.8, -7.8, -175.9], h: '_', c: '#e3c7b0' }] } }, '1331204WM7013S_part2': { al: 'no', vuelo: 0.3 }, '1231723WM7013S_part1': { pers: 0.55 }, '1231724WM7013S_part1': { f: { c: '#dcc79c', rc: '#5f5c66', zc: '#5f5c66' } }, '1231726WM7013S_part1': {}, '1229401WM7013S_part3': {}, '1229415WM7013S_part1': {},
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
  const MAD = '#94592f', CAL = '#efede4';
  const cerco = (h: Hueco, w: number, pie: boolean) => { cortes.push(h); recercado(d, P, h, w, OCRE, pie, 0.03); };
  // ventanas de abajo, con su reja baja de forja
  for (const [v, w, ba, sem] of [[1.93, 1.24, 0.5, 21], [6.65, 1.8, 0.52, 33]]) {
    const h = hu(v, w, g + 1.5, g + 2.68); cerco(h, 0.24, false);
    ventanaR(m, d, P, h, { carp: MAD, pared: OCRE, prof: 0.24, sem, persiana: ba, colorPersiana: CAL, alfeizar: '#d8ccaa' });
    if (w > 1.5) d.con(MAT.madera, () => { for (const q of [-0.3, 0.3]) P.caja(d, S(v) + q - 0.04, S(v) + q + 0.04, h.y0 + 0.05, h.y1 - 0.05, -0.228, -0.17, MAD); });
    d.con(MAT.metal, () => { for (const y of [0.05, 0.2]) P.caja(d, h.a, h.b, h.y0 + y, h.y0 + y + 0.014, -0.03, -0.016, NEGRO); const n = Math.round(w / 0.075); for (let k = 0; k <= n; k++) { const s = h.a + (w * k) / n; P.caja(d, s - 0.005, s + 0.005, h.y0 + 0.02, h.y0 + 0.23, -0.028, -0.018, NEGRO); } });
  }
  // balcones
  const yb = ale - 2.75;
  for (const [v, w, ba, sem] of [[1.92, 0.75, 0.78, 5], [4.08, 0.95, 0.8, 8], [6.28, 0.87, 0.72, 13]]) {
    const h = hu(v, w, yb + 0.02, yb + 2.12); cerco(h, 0.24, true); ventanaR(m, d, P, h, { carp: CAL, pared: OCRE, prof: 0.24, sem, persiana: ba, colorPersiana: CAL });
    balconR(d, m, P, S(v) - 0.5, S(v) + 0.5, yb, OCRE);
  }
  // puerta blanca de tablas, con los churretes del agua, y farolillo
  const H = 0.66, q = hu(4.25, 1.05, g + H, g + H + 2.2), D = 0.3; cerco(q, 0.3, true); caja_(m, P, q, D, OCRE, '#d9d4c6', MAT.madera, '#a39a86');
  d.con(MAT.madera, () => { const n = 8, w = (q.b - q.a) / n; for (let k = 0; k < n; k++) P.caja(d, q.a + k * w + 0.003, q.a + (k + 1) * w - 0.003, q.y0 + 0.015, q.y1 - 0.01, -D + 0.004, -D + 0.03 + azar(k * 3) * 0.004, matiz('#ebe7db', azar(k * 7 + 2), 0.04)); });
  d.con(MAT.enfoscado, () => { for (let k = 0; k < 17; k++) { const s = q.a + 0.05 + (q.b - q.a - 0.1) * azar(k * 5 + 1), w = 0.004 + 0.007 * azar(k * 3 + 4), h = 0.35 + 1.05 * azar(k * 11 + 6); P.plano(d, s - w, s + w, q.y0 + 0.02, q.y0 + 0.02 + h, -D + 0.0352, k % 3 ? '#cfc6b1' : '#b5a98f'); } });
  d.con(MAT.metal, () => { const s = q.a + 0.12; P.caja(d, s - 0.02, s + 0.02, q.y0 + 0.92, q.y0 + 1.1, -D + 0.034, -D + 0.044, '#8c7a4a'); P.caja(d, s - 0.01, s + 0.1, q.y0 + 1.03, q.y0 + 1.045, -D + 0.05, -D + 0.07, '#8c7a4a'); });
  { const s = S(4.25), y = q.y1 - 0.42, z = -0.12; d.con(MAT.metal, () => { tubo(d, P.en(s, y + 0.27, z), P.en(s, q.y1, z), 0.006, NEGRO, 5); P.caja(d, s - 0.08, s + 0.08, y + 0.2, y + 0.225, z - 0.08, z + 0.08, NEGRO); P.caja(d, s - 0.045, s + 0.045, y + 0.225, y + 0.27, z - 0.045, z + 0.045, NEGRO); P.caja(d, s - 0.055, s + 0.055, y - 0.015, y, z - 0.055, z + 0.055, NEGRO); for (const a of [-1, 1]) for (const b of [-1, 1]) P.caja(d, s + a * 0.06 - 0.006, s + a * 0.06 + 0.006, y, y + 0.2, z + b * 0.06 - 0.006, z + b * 0.06 + 0.006, NEGRO); });
    d.con(MAT.vidrio, () => P.caja(d, s - 0.052, s + 0.052, y, y + 0.2, z - 0.052, z + 0.052, '#cfcab8')); }
  placa(d, P, [{ ...q, y1: q.y1 + 0.19 }], 5, g + H + 0.4); // por encima del recercado, como en la foto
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
      const c = P.L - 4.25, e = (s: number, q: number) => { const v = P.en(s, 0, q); return [v[0], v[2]]; }, k: [number, number][] = [[c - 1.87, 0], [c - 1.87, 1.31], [c + 1.87, 1.31], [c + 1.87, 0]];
      for (let i = 0; i < 3; i++) o.segs.push([...e(...k[i]), ...e(...k[i + 1])] as unknown as Segmento);
    } else if (costado) { const [x] = P.en(0, 0, 0); if (Math.abs(x + 102.3) < 0.3) banda(-0.028, 0.42); else banda(P.L - 0.42, P.L + 0.028); }
  }
  // Mayor 8: recercados dentados, buzón blanco y tapa en el zócalo (Street View, 2024; sitios estimados)
  if (id === '1231724WM7013S_part1' && Math.abs(P.L - 7.93) < 0.06) {
    m.con(MAT.enfoscado, () => { for (const h of o.cortes) for (let k = 0; h.y0 + k * 0.5 + 0.1 < h.y1; k++) for (const [e, f] of [[h.a, -1], [h.b, 1]]) { const s = e + f * 0.13, y0 = h.y0 + k * 0.5 + 0.08; P.caja(m, Math.min(s, s + f * 0.13), Math.max(s, s + f * 0.13), y0, Math.min(h.y1 + 0.1, y0 + 0.25), 0, 0.021, o.c); } });
    const s = P.L - 6.0, g = o.g(s); d.con(MAT.plastico, () => { P.caja(d, s - 0.15, s + 0.15, g + 1.2, g + 1.55, 0, 0.1, '#eeede8'); P.caja(d, s - 0.1, s + 0.1, g + 1.46, g + 1.48, 0.1, 0.104, '#55565a'); P.caja(d, P.L - 3.85, P.L - 3.55, o.g(P.L - 3.7) + 0.16, o.g(P.L - 3.7) + 0.42, 0.03, 0.05, '#e4e2db'); });
  }
  // Mayor 4: poyo bajo de hormigón pegado a la pared, junto a Mayor 5 (Street View, 2024)
  if (id === '1130506WM7013S_part4' && Math.abs(P.L - 5.35) < 0.06 && Math.abs(P.en(0, 0, 0)[0] + 109.3) < 0.3) { const g = o.g(0.7); m.con(MAT.hormigon, () => P.caja(m, 0.15, 1.2, g - 0.4, g + 0.42, 0, 0.4, '#a59b8a')); const A = P.en(0.15, 0, 0.4), B = P.en(1.2, 0, 0.4); o.segs.push([A[0], A[2], B[0], B[2]] as unknown as Segmento); }
  if (id === '1130508WM7013S_part1') {
    const GRIS = '#a3a59f', esquina = Math.abs(P.L - 8.18) < 0.06, plaza = Math.abs(P.L - 9.79) < 0.06;
    // Costado oeste: una ventana alta y estrecha cerca de la esquina (Street View, 2024; tamaño estimado)
    if (Math.abs(P.L - 3.7) < 0.06) { const [X] = P.en(0, 0, 0), s = X > -113 ? 0.95 : P.L - 0.95, q: Hueco = { a: s - 0.33, b: s + 0.33, y0: o.ale - 2.35, y1: o.ale - 0.7 }; o.cortes.push(q); ventanaR(m, d, P, q, { carp: '#2a2a2d', pared: '#ece2bf', prof: 0.16, sem: 5, metal: true, alfeizar: '#d9ceae' }); }
    if (!esquina && !plaza) return;
    const [x] = P.en(0, 0, 0), ini = Math.abs(x + 105.3) < 0.3, a = ini ? -z - 0.07 : -o.vuelo, b = ini ? P.L + o.vuelo : P.L + z + 0.07;
    canalon(d, P, a, b, y, z, GRIS);
    if (plaza) { const S = (u: number) => (ini ? u : P.L - u), v = (u: number, w: number, sem: number, pe: number) => { const q: Hueco = { a: S(u) - w / 2, b: S(u) + w / 2, y0: o.ale - 1.75, y1: o.ale - 0.5 }; o.cortes.push(q);
        ventanaR(m, d, P, q, { carp: '#2a2a2d', pared: '#ece2bf', prof: 0.16, sem, metal: true, persiana: pe, colorPersiana: '#37373a', alfeizar: '#d9ceae' }); d.con(MAT.metal, () => P.caja(d, q.a - 0.03, q.b + 0.03, q.y1 - 0.2, q.y1 + 0.02, -0.1, 0.07, '#2b2b2e')); };
      v(3.1, 1.65, 3, 0.2); v(7.98, 1.05, 7, 0.2); brazo(d, P, S(5.95), o.ale - 0.62); }
  }
}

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
