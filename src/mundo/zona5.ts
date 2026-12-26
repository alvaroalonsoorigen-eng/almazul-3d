/** Zona 5: naves, pajares y básculas de las afueras (manzanas 42033, 12311, 00220 y 12327).
 *  Leído en las fotos de fachada del Catastro y en la foto aérea del IGN. En todas las paredes, u es la distancia a la esquina izquierda vista desde fuera.
 *  Anchos: plano del Catastro repartido según la foto. Alturas: a escala con las puertas; son estimadas. */
import { azar, type Edificio } from '../datos';
import { caja_, puertaR, type Hueco } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { silo } from './campo';
import type { Segmento } from './edificios';
import { nube, rasgado, suave, velo } from './revocos';

type Suelo = (x: number, z: number) => number;
type P2 = [number, number];
const NEGRO = '#15120f', CHAPA = '#aeb3b4', HIERRO = '#55524d', MADERA = '#7a6047';

/** Tejados de un agua: hacia dónde suben, punto de la calle junto al lado bajo, alto de ese lado y lo que sube. */
const AGUAS: Record<string, [P2, P2, number, number] | undefined> = {
  '42033A00105404_part1': [[-0.226, -0.974], [-147.4, -181.5], 3.2, 0.5],
  '42033A00305036_part1': [[0.861, 0.509], [135.7, -66.5], 4.6, 1.7],
  '42033A00305022_part1': [[0.6, -0.8], [158.2, 3.6], 4, 1.45],
  '42033B00300374_part1': [[-0.994, -0.11], [73.7, 349.3], 2.35, 0.52],
  '42033B00100045_part2': [[-0.105, -0.994], [-238.2, -137.3], 2.3, 0.65],
  // Cobertizos adosados que salen en la aérea y no en el Catastro.
  '42033A00305061_n4': [[-1, 0.02], [319.8, -158], 2.5, 0.9],
  '42033B00240599_n1': [[0.9448, 0.3277], [393, -271.2], 2.05, 0.6],
  '42033B00240599_n2': [[0.9448, 0.3277], [387.2, -254.3], 2.05, 0.6],
  '42033B00100028_part1': [[-1, -0.03], [-318, -168.2], 3.95, 1.4],
};
export function agua5(e: Edificio) {
  const a = AGUAS[e.id]; if (!a) return;
  const [[tx, tz], en, bajo, sube] = a, v = e.p.flatMap((x, k) => (k % 2 ? [] : [x * tx + e.p[k + 1] * tz])), alto = Math.max(...v);
  return { tx, tz, centro: alto, semi: alto - Math.min(...v), en, bajo, sube };
}

type Cx = { m: Malla; d: Malla; P: Pared; g: (u: number) => number; ale: number; cortes: Hueco[]; c: string };
const corte = (x: Cx, u: number, w: number, y0: number, y1: number): Hueco => { const s = x.P.L - u, h = { a: s - w / 2, b: s + w / 2, y0, y1 }; x.cortes.push(h); return h; };
/** Cota del suelo al pie de un hueco: la más baja, para que no asome pared debajo de la hoja. */
const pie = (x: Cx, u: number, w: number) => Math.min(x.g(u - w / 2), x.g(u), x.g(u + w / 2));

/** Chapa nervada entre dos cotas; con `oxido`, manchas de herrumbre. */
function chapa(x: Cx, s0: number, s1: number, y0: number, y1: number, d: number, c: string, oxido = 0, sem = 1) {
  const { m, d: f, P } = x, n = Math.max(3, Math.round((s1 - s0) / 0.19)), a = (s1 - s0) / n;
  m.con(MAT.metal, () => P.plano(m, s0, s1, y0, y1, d, c));
  f.con(MAT.metal, () => { for (let i = 0; i < n; i++) {
    const q = s0 + i * a;
    P.caja(f, q + a * 0.28, q + a * 0.86, y0 + 0.01, y1 - 0.01, d + 0.005, d + 0.026, matiz(c, azar(sem * 3 + i), oxido ? 0.05 : 0.09), false);
  } });
  if (!oxido) return;
  // Herrumbre: baja de arriba y sube del pie con borde irregular, y se va perdiendo en tres pasos hasta el color de la chapa.
  const H = y1 - y0 - 0.02, cs = [0.62, 0.4, 0.18].map((t) => mezcla(c, '#7d5a48', t)), W = s1 - s0, N = n * 2, S: V3 = [P.nx, 0, P.nz];
  const largo = (t: number, pie: number) => Math.max(0.03, oxido * 0.75 * (0.5 + 0.28 * Math.sin(t * 2.3 + sem + pie * 2) + 0.2 * Math.sin(t * 6.1 + sem * 3 + pie) + 0.42 * (azar(Math.round(t * 40) + sem * 7 + pie * 90) - 0.5))) * H * (pie ? 0.55 : 1);
  f.con(MAT.metal, () => { for (let i = 0; i < N; i++) {
    const t0 = i / 2, t1 = (i + 1) / 2, k = Math.floor(t0), alta = i % 2 === 0, a0 = s0 + k * a + a * (alta ? 0.28 : 0.86), a1 = Math.min(s0 + W, alta ? s0 + k * a + a * 0.86 : s0 + (k + 1) * a + a * 0.28), D = d + (alta ? 0.031 : 0.006);
    for (const p of [0, 1]) { const u = largo(t0 * 0.7, p), v = largo(t1 * 0.7, p), y = (z: number, w: number) => p ? y0 + 0.01 + z * w : y1 - 0.01 - z * w;
      for (const [w0, w1, q] of [[0, 0.4, 0], [0.4, 0.75, 1], [0.75, 1, 2]]) f.quad(P.en(a0, y(u, w0), D), P.en(a1, y(v, w0), D), P.en(a1, y(v, w1), D), P.en(a0, y(u, w1), D), cs[q], S); }
  } });
}
const mezcla = (a: string, b: string, t: number) => '#' + [1, 3, 5].map((k) => Math.round(parseInt(a.slice(k, k + 2), 16) * (1 - t) + parseInt(b.slice(k, k + 2), 16) * t).toString(16).padStart(2, '0')).join('');

/** Portón corredero por fuera de la pared: dos hojas de chapa colgadas de su guía. */
function corredera(x: Cx, u: number, w: number, h: number, c: string, g0: number, g1: number, o: { postigo?: number; guia?: string; hojas?: number } = {}) {
  const { d: f, P } = x, L = P.L, s0 = L - u - w / 2, s1 = L - u + w / 2, y0 = pie(x, u, w) + 0.03, y1 = Math.min(x.g(u) + h, x.ale + 0.4), n = o.hojas ?? 2;
  x.m.con(MAT.metal, () => P.caja(x.m, s0, s1, y0, y1, 0, 0.04, c));
  for (let k = 0; k < n; k++) chapa(x, s0 + ((s1 - s0) * k) / n + 0.012, s0 + ((s1 - s0) * (k + 1)) / n - 0.012, y0, y1 - 0.03, 0.045, c, 0, u * 7 + k);
  f.con(MAT.metal, () => {
    P.caja(f, L - g1, L - g0, y1 + 0.02, y1 + 0.12, 0, 0.1, o.guia ?? HIERRO);
    for (let k = 0; k < n * 2; k++) { const s = s0 + (s1 - s0) * ((k + 0.5) / (n * 2)); P.caja(f, s - 0.03, s + 0.03, y1 - 0.14, y1 + 0.03, 0.05, 0.085, HIERRO); }
    for (let k = 1; k < n; k++) { const s = s0 + ((s1 - s0) * k) / n; P.caja(f, s - 0.012, s + 0.012, y0, y1 - 0.03, 0.05, 0.08, HIERRO); P.caja(f, s + 0.05, s + 0.09, y0 + 1, y0 + 1.22, 0.07, 0.1, '#2d2b29'); }
    if (o.postigo !== undefined) { const s = L - o.postigo; for (const q of [s - 0.42, s + 0.4]) P.caja(f, q, q + 0.02, y0 + 0.12, y0 + 2.05, 0.05, 0.079, HIERRO); P.caja(f, s - 0.42, s + 0.42, y0 + 2.05, y0 + 2.07, 0.05, 0.079, HIERRO); }
  });
}

/** Portón de dos hojas de chapa metido en su hueco. */
function hojas(x: Cx, u: number, w: number, h: number, c: string, o: { oxido?: number; dintel?: string; prof?: number } = {}) {
  const y0 = w > 2.5 ? pie(x, u, w) + 0.15 : Math.max(x.g(u - w / 2), x.g(u), x.g(u + w / 2)) + 0.05, y1 = Math.min(x.g(u) + h, x.ale + 0.6), H = corte(x, u, w, y0, y1), D = o.prof ?? 0.12, { P, d: f } = x, mid = (H.a + H.b) / 2;
  caja_(x.m, P, H, D, x.c, c, MAT.metal, '#8f8577');
  for (const [a, b, k] of [[H.a + 0.03, mid - 0.008, 0], [mid + 0.008, H.b - 0.03, 1]]) chapa(x, a, b, y0 + 0.01, y1 - 0.05, -D + 0.006, c, o.oxido ?? 0, u * 5 + k * 31);
  f.con(MAT.metal, () => { P.caja(f, mid - 0.13, mid - 0.09, y0 + 1, y0 + 1.2, -D + 0.02, -D + 0.055, '#2d2b29'); for (const s of [H.a + 0.01, H.b - 0.04]) P.caja(f, s, s + 0.03, y0, y1 - 0.01, -D + 0.004, -D + 0.04, HIERRO); });
  if (o.dintel) f.con(MAT.hormigon, () => P.caja(f, H.a - 0.25, H.b + 0.25, y1, y1 + 0.24, 0, 0.012, o.dintel!));
  return H;
}

/** Hueco sin cristal: se ve lo oscuro de dentro. `dintel` es un madero. */
function vano(x: Cx, u: number, w: number, y0: number, y1: number, o: { dintel?: string; prof?: number; reja?: number } = {}) {
  const h = corte(x, u, w, y0, y1), { P, d: f } = x; caja_(x.m, P, h, o.prof ?? 0.32, x.c, NEGRO, MAT.tela);
  if (o.dintel) f.con(MAT.madera, () => P.caja(f, h.a - 0.18, h.b + 0.18, y1, y1 + 0.13, -0.02, 0.015, o.dintel!));
  if (o.reja) f.con(MAT.metal, () => { for (let k = 1; k <= o.reja!; k++) { const s = h.a + ((h.b - h.a) * k) / (o.reja! + 1); P.caja(f, s - 0.008, s + 0.008, y0, y1, -0.1, -0.084, HIERRO, false); } });
  return h;
}
/** Contraventana cerrada de tablas o chapa. */
function tapada(x: Cx, u: number, w: number, y0: number, y1: number, c: string, dintel?: string) {
  const h = corte(x, u, w, y0, y1), { P, d: f } = x; caja_(x.m, P, h, 0.07, x.c, c, MAT.metal);
  f.con(MAT.metal, () => { const n = Math.round(w / 0.12); for (let k = 0; k < n; k++) P.caja(f, h.a + (w * k) / n + 0.01, h.a + (w * (k + 1)) / n - 0.01, y0 + 0.01, y1 - 0.01, -0.066, -0.045, matiz(c, azar(k + u), 0.1), false); });
  if (dintel) f.con(MAT.enfoscado, () => P.caja(f, h.a - 0.12, h.b + 0.12, y1, y1 + 0.16, 0, 0.018, dintel));
}
/** Paño con otro aparejo pegado a la pared (4 a 12 mm por delante), que esquiva los huecos. `alto` da su borde de arriba. */
function parche(x: Cx, u0: number, u1: number, alto: (u: number) => number, tipo: number, c: string, d = 0.012, bajo?: (u: number) => number) {
  const { m, P } = x, L = P.L, us = [u0, u1, ...x.cortes.flatMap((h) => [L - h.a, L - h.b])].filter((v) => v >= u0 && v <= u1); for (let v = u0 + 0.8; v < u1; v += 0.8) us.push(v);
  us.sort((a, b) => a - b); const antes = m.marco; m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo, L };
  for (let k = 0; k + 1 < us.length; k++) {
    const a = us[k], b = us[k + 1]; if (b - a < 0.01) continue;
    const h = x.cortes.find((q) => L - (a + b) / 2 > q.a && L - (a + b) / 2 < q.b), ya = bajo?.(a) ?? x.g(a) - 0.5, yb = bajo?.(b) ?? x.g(b) - 0.5;
    const pinta = (a0: number, b0: number, a1: number, b1: number) => { if (a1 > a0 + 0.01 && b1 > b0 + 0.01) m.quad(P.en(L - a, a0, d), P.en(L - b, b0, d), P.en(L - b, b1, d), P.en(L - a, a1, d), c, [P.nx, 0, P.nz]); };
    if (!h) pinta(ya, yb, alto(a), alto(b)); else { pinta(ya, yb, Math.min(alto(a), h.y0), Math.min(alto(b), h.y0)); pinta(Math.max(ya, h.y1), Math.max(yb, h.y1), alto(a), alto(b)); }
  }
  m.marco = antes;
}
const tubo = (x: Cx, u: number, y0: number, y1: number, r: number, c: string) => x.d.con(MAT.metal, () => x.P.caja(x.d, x.P.L - u - r, x.P.L - u + r, y0, y1, 0.02, 0.02 + r * 2, c));

/** Pared por sus dos extremos (en cualquier orden) y lo que lleva. */
const MUROS: [string, P2, P2, (x: Cx) => void][] = [
  // Nave junto a la carretera: portón rojo corredero, ventanuco con marco bajo el pico y farol en el alero.
  ['42033A00305010_part2', [-10.4, 114.5], [-13.9, 101.8], (x) => {
    const y = x.g(5.95) + 4.95, h = corte(x, 5.92, 0.72, y, y + 0.95); caja_(x.m, x.P, h, 0.2, x.c, NEGRO, MAT.tela);
    x.d.con(MAT.enfoscado, () => { for (const [a, b, p, q] of [[-0.16, 0, -0.16, 1.11], [0.72, 0.88, -0.16, 1.11], [0, 0.72, 0.95, 1.11], [0, 0.72, -0.16, 0]]) x.P.caja(x.d, h.a + a, h.a + b, y + p, y + q, 0, 0.03, '#b3a28d'); });
    corredera(x, 5.97, 5.01, 4.55, '#7f3f39', 0.4, 11.4, { guia: '#7a5548', postigo: 6.6 });
  }],
  ['42033A00305161_part1', [-22, 88.1], [-25.5, 75.6], (x) => corredera(x, 5.7, 4.7, 4.45, '#35604a', 1.4, 10.5, { guia: '#3d5a45', postigo: 5.3 })],
  ['42033A00205044_part1', [248.4, -256.7], [248.2, -243.7], (x) => corredera(x, 7.0, 5.2, 4.5, '#72985f', 1.7, 12.7, { guia: '#6b8a4c' })],
  ['42033B00100018_part1', [-352.8, -227.8], [-343, -203.7], (x) => { corredera(x, 11.2, 5.3, 4.2, CHAPA, 6.2, 17.2, { hojas: 3 }); vano(x, 20.3, 0.85, x.g(20.3) + 2.55, x.g(20.3) + 3.5); }],
  ['42033B00240599_part2', [403.7, -248], [419.1, -241.7], (x) => {
    corredera(x, 7.3, 5.9, 4.6, CHAPA, 2.2, 13.8, { postigo: 9.2 });
    for (const [u, w] of [[2.1, 1.3], [13.4, 1.6]]) vano(x, u, w, x.g(u) + 2.75, x.g(u) + 3.6, { prof: 0.2 });
    x.d.con(MAT.metal, () => x.P.caja(x.d, x.P.L / 2 - 0.2, x.P.L / 2 + 0.2, x.ale + 1, x.ale + 1.2, 0, 0.22, '#3f4144'));
  }],
  // Cocheras del camino de Quiñonería: bloque con portón corredero, y piñón ocre con dos hojas blancas.
  ['42033A00105404_part1', [-156, -179.5], [-147.4, -181.5], (x) => corredera(x, 5.2, 3.2, 2.95, '#d4d7d6', 0.7, 8.6, { hojas: 1, guia: '#6e4a3f' })],
  ['42033A00105404_n1', [-147.4, -181.5], [-138.8, -183.5], (x) => { hojas(x, 5.97, 3.4, 2.95, '#dcdfde'); tubo(x, 0.35, x.ale - 0.25, x.ale - 0.13, 0.05, '#5a5048'); }],
  ['42033A00105404_n3', [-129.6, -185.6], [-125, -187], (x) => { const y = x.g(2.1) + 0.15; puerta(x, 2.1, 1.05, y, 1.85); }],
  // Pajar de un agua: portón verde oxidado, dos contraventanas granates y el pie de piedra encalada.
  ['42033A00305036_part1', [135.7, -66.5], [140.1, -63.9], (x) => {
    const h = hojas(x, 2.62, 3.7, 4, '#5a7a4b', { oxido: 0.45, prof: 0.08 });
    x.d.con(MAT.metal, () => { for (const k of [0.3, 0.55, 0.85]) x.P.caja(x.d, h.a + 3.7 * k - 0.02, h.a + 3.7 * k + 0.02, h.y1 - 0.05, h.y1 + 0.3, 0.01, 0.05, '#6d4433'); });
  }],
  ['42033A00305036_part1', [141.1, -75.5], [135.7, -66.5], (x) => {
    for (const [u, w] of [[3.39, 0.7], [6.7, 0.75]]) tapada(x, u, w, x.g(u) + 2.75, x.g(u) + 3.85, '#6d2a2b', '#d5c6a8');
    // Encalado del pie: mancha pálida con el barro asomando a ronchas, que se pierde hacia la esquina del portón.
    velo(x, [0, -0.2, 8.6, 2.5], (u, y) => suave(-0.08, 0.14, Math.min(rasgado(x, u, y, 1.9, 0.35, 0.22), rasgado(x, y + 9, u, 7.7, 0.7, 0.3))) * (0.98 - 0.75 * suave(0.52, 0.68, nube(u * 1.5 + 3, y * 1.9))), '#d3c09c', { E: 0.09 });
  }],
  // Pajar de adobe del camino: puerta de chapa oscura, sin timbre ni nada más.
  ['42033A00305022_part1', [158.2, 3.6], [161.2, -0.4], (x) => {
    const y = x.g(1.5) + 0.04, h = corte(x, 1.5, 1.1, y, y + 2.1); caja_(x.m, x.P, h, 0.14, x.c, '#3a3530', MAT.metal);
    x.d.con(MAT.metal, () => { for (const s of [h.a + 0.01, h.b - 0.05]) x.P.caja(x.d, s, s + 0.04, y, y + 2.1, -0.136, -0.1, '#262320'); x.P.caja(x.d, h.a + 0.9, h.a + 0.96, y + 1, y + 1.1, -0.136, -0.09, '#6d675d'); });
    x.d.con(MAT.madera, () => x.P.caja(x.d, h.a - 0.3, h.b + 0.35, y + 2.1, y + 2.22, -0.03, 0.02, '#6a4c39'));
  }],
  // Pajar de piedra y barro: hojas de chapa galvanizada con tejadillo de madera y teja, y ventanuco abierto.
  ['42033A00305165_part1', [19.7, 205.8], [26.4, 203.6], (x) => {
    const h = hojas(x, 5, 1.75, 2.4, '#b9c0c4', { prof: 0.05 }), y = h.y1 + 0.3, { P, d: f } = x, a = h.a - 0.35, b = h.b + 0.3;
    f.con(MAT.madera, () => { P.caja(f, a, b, h.y1 + 0.02, h.y1 + 0.2, 0, 0.1, '#8a4b30'); for (let s = a + 0.05; s < b; s += 0.32) P.caja(f, s, s + 0.08, y - 0.08, y, 0, 0.75, '#5b4030'); });
    f.con(MAT.madera, () => f.quad(P.en(a, y + 0.02, 0), P.en(b, y + 0.02, 0), P.en(b, y + 0.02, 0.8), P.en(a, y + 0.02, 0.8), '#6b4a36', [0, -1, 0]));
    f.con(MAT.teja, () => { f.quad(P.en(a, y + 0.26, 0), P.en(b, y + 0.26, 0), P.en(b, y + 0.06, 0.84), P.en(a, y + 0.06, 0.84), '#a5673f', [P.nx * 0.2, 1, P.nz * 0.2]); f.quad(P.en(a, y + 0.02, 0.84), P.en(b, y + 0.02, 0.84), P.en(b, y + 0.06, 0.84), P.en(a, y + 0.06, 0.84), '#8a5334', [P.nx, 0, P.nz]); });
  }],
  ['42033A00305165_part1', [17.4, 199.1], [19.7, 205.8], (x) => { vano(x, 3, 0.62, x.g(3) + 1.55, x.g(3) + 2.3, { dintel: '#8c7860' }); }],
  // Pajar de adobe con pie de piedra: boca abierta arriba y portón de tablas.
  ['42033B00300393_part2', [385.47, -131.41], [384.8, -137.7], (x) => {
    const L = x.P.L; vano(x, L * 0.41, 0.95, x.g(L * 0.41) + 3.05, x.g(L * 0.41) + 4.1, { dintel: '#7c5a46', prof: 0.45 });
    const u = L * 0.74, y = pie(x, u, 2.1) + 0.03, h = corte(x, u, 2.1, y, x.g(u) + 1.95); caja_(x.m, x.P, h, 0.16, x.c, '#8a7c6c', MAT.madera);
    x.d.con(MAT.madera, () => { for (let k = 0; k < 13; k++) x.P.caja(x.d, h.a + 0.02 + (2.06 * k) / 13, h.a + 0.012 + (2.06 * (k + 1)) / 13, y + azar(k) * 0.06, h.y1 - 0.02, -0.156, -0.125, matiz('#94877a', azar(k * 3.1), 0.16), false); x.P.caja(x.d, h.a - 0.35, h.b + 0.2, h.y1, h.y1 + 0.12, -0.03, 0.02, '#77563f'); });
    parche(x, 0.03, L - 0.03, (q) => x.g(q) + (q > u + 1.1 ? 2.6 : 1.65 + 0.12 * Math.sin(q * 3)), 2, '#8f6858');
  }],
  ['42033B00100028_part1', [-318, -168.2], [-322, -168.3], (x) => hojas(x, 1.95, 3.35, 3.55, '#8fb3a6', { oxido: 0.24, prof: 0.06 })],
  ['42033B00300372_part1', [277.3, 252.7], [289.2, 250.9], (x) => hojas(x, 6.3, 4.7, 4, '#8b8d8a', { dintel: '#a58a6c' })],
  // Granja de la carretera: piñón blanco sobre zócalo de cemento, ventanuco verde, bajante en la esquina y tubo de la luz.
  ['42033A00305061_part1', [313.25, -229.4], [305.3, -229.2], (x) => {
    const y = x.g(4.2) + 3.3, h = corte(x, 4.2, 0.62, y, y + 0.9), L = x.P.L; caja_(x.m, x.P, h, 0.12, x.c, '#4b5552', MAT.vidrio);
    x.d.con(MAT.madera, () => { for (const [a, b, p, q] of [[0, 0.05, 0, 0.9], [0.57, 0.62, 0, 0.9], [0.05, 0.57, 0, 0.05], [0.05, 0.57, 0.85, 0.9], [0.05, 0.26, 0.05, 0.85]]) x.P.caja(x.d, h.a + a, h.a + b, y + p, y + q, -0.11, -0.07, '#6f9a86'); });
    tubo(x, 0.14, x.g(0.14) + 2.3, x.ale - 0.1, 0.05, '#8d9294'); tubo(x, 3.95, x.ale + 0.3, x.ale + 0.98, 0.012, '#2f2f30'); tubo(x, 1.35, x.g(1.3) + 1.7, x.ale - 0.25, 0.012, '#2f2f30');
    x.d.con(MAT.plastico, () => { x.P.caja(x.d, L - 3.95, L - 1.35, x.ale - 0.28, x.ale - 0.255, 0.02, 0.045, '#2f2f30'); x.P.caja(x.d, L - 1.72, L - 1.48, x.ale - 1.35, x.ale - 1, 0, 0.09, '#d5d6d2'); });
  }],
  // Su costado: respiraderos apaisados bajo el alero. Solo los tres que enseña la foto.
  ['42033A00305061_part1', [313.95, -190.5], [313.25, -229.4], (x) => { for (const k of [1.2, 6.3, 11.3]) { const u = x.P.L - k; vano(x, u, 1.3, x.ale - 0.9, x.ale - 0.38, { prof: 0.2 }); } }],
  // Naves gemelas: los huecos de los costados que se miran no tienen cristal.
  ['42033A00305162_part1', [183.95, -193.8], [177.9, -216.6], (x) => { for (const [u, w] of [[12.3, 0.9], [20, 0.8], [22.1, 1]]) vano(x, u, w, x.g(u) + 1.1, x.g(u) + 2.2, { prof: 0.2 }); }],
  ['42033A00305162_part3', [184.7, -219.9], [189.97, -188.3], (x) => { for (const [u, w] of [[1.7, 1.4], [5.3, 1.4], [8.6, 1.3], [11.8, 1.3], [15.3, 1.5]]) vano(x, u, w, x.g(u) + 1.05, x.g(u) + 2.1, { prof: 0.2 }); }],
  // Caseta de la luz: puerta de tablas con su placa, rejilla de marco blanco, tubos de la acometida y aisladores.
  ['002201600WM70C_part1', [-76.6, 66.5], [-77.8, 64.1], (x) => {
    const y = x.g(1.5) + 0.05, { P, d: f } = x, L = P.L, G = x.g(1.6); puerta(x, 1.5, 0.95, y, 2.15);
    f.con(MAT.hormigon, () => P.caja(f, L - 2.1, L - 0.92, y + 2.15, y + 2.33, 0, 0.025, '#b7a695')); f.con(MAT.plastico, () => P.caja(f, L - 1.62, L - 1.38, y + 1.45, y + 1.62, -0.06, -0.045, '#e4e1d6'));
    const h = corte(x, 1.6, 0.72, G + 4.4, G + 5.3); caja_(x.m, P, h, 0.1, x.c, '#25272a', MAT.metal);
    f.con(MAT.metal, () => { for (const [a, b, p, q] of [[-0.05, 0, -0.05, 0.95], [0.72, 0.77, -0.05, 0.95], [0, 0.72, 0.9, 0.95], [0, 0.72, -0.05, 0]]) P.caja(f, h.a + a, h.a + b, h.y0 + p, h.y0 + q, 0, 0.03, '#d3d2cb'); for (let k = 1; k < 9; k++) P.caja(f, h.a, h.b, h.y0 + k * 0.1, h.y0 + k * 0.1 + 0.015, -0.095, -0.07, '#5c6064', false); });
    for (const [u, y0] of [[2.36, 0.05], [2.48, 2.4]]) tubo(x, u, G + y0, x.ale - 0.25, 0.03, '#4a4643');
    f.con(MAT.metal, () => { for (const v of [0.45, 0.95, 1.45]) { P.caja(f, L - 0.16, L - 0.12, x.ale - v, x.ale - v + 0.04, 0, 0.26, '#4b4a48'); P.caja(f, L - 0.18, L - 0.1, x.ale - v + 0.04, x.ale - v + 0.16, 0.18, 0.26, '#6b4a38'); } });
  }],
  // Cuerpo delantero de la granja 0599: piñón de bloque con ventanuco y armario del contador; costado blanco con dos hojas verdes.
  ['42033B00240599_n3', [357.3, -242.54], [363.3, -238.2], (x) => {
    const y = x.g(3.1) + 2.25; vano(x, 3.1, 0.62, y, y + 0.85, { prof: 0.2 }); const { P, d: f } = x, a = P.L - 7.05, g = x.g(6.75);
    f.con(MAT.plastico, () => { P.caja(f, a, a + 0.6, g + 0.35, g + 1.65, 0, 0.16, '#d9dad6'); P.caja(f, a + 0.05, a + 0.55, g + 0.4, g + 1.6, 0.16, 0.172, '#c9cbc8'); });
  }],
  ['42033B00240599_n3', [363.3, -238.2], [366.93, -243.35], (x) => hojas(x, 3.7, 3.4, 2.95, '#5f8f6c')],
  // Casetas de las dos básculas.
  ['42033B00300374_part1', [70.1, 348.9], [73.7, 349.3], (x) => {
    const y = x.g(2.1) + 0.06, h = corte(x, 2.1, 1.15, y, y + 2.15); caja_(x.m, x.P, h, 0.1, x.c, '#7e8b92', MAT.metal, '#a39c90'); chapa(x, h.a + 0.05, h.b - 0.05, y + 0.02, y + 2.1, -0.094, '#84919a', 0, 5);
    x.d.con(MAT.metal, () => { for (const s of [h.a, h.b - 0.05]) x.P.caja(x.d, s, s + 0.05, y, y + 2.15, -0.094, -0.05, '#5f6a70'); x.P.caja(x.d, h.a + 0.1, h.a + 0.15, y + 1, y + 1.14, -0.07, -0.03, '#2e3032'); });
  }],
  // Costado de poniente: ventana de cerco pardo con reja en cuadrícula.
  ['42033B00300374_part1', [70.7, 344.9], [70.1, 348.9], (x) => {
    const y = x.g(2.35) + 0.85, h = corte(x, 2.35, 1.4, y, y + 1.2), { P, d: f } = x, c = '#5d483a'; caja_(x.m, P, h, 0.14, x.c, '#1d2122', MAT.vidrio);
    f.con(MAT.madera, () => { for (const [a, b, p, q] of [[0, 0.09, 0, 1.2], [1.31, 1.4, 0, 1.2], [0.09, 1.31, 0, 0.09], [0.09, 1.31, 1.11, 1.2]]) P.caja(f, h.a + a, h.a + b, y + p, y + q, -0.13, 0.01, c); });
    f.con(MAT.metal, () => { for (let k = 1; k < 6; k++) P.caja(f, h.a + 0.09 + k * 0.203 - 0.009, h.a + 0.09 + k * 0.203 + 0.009, y + 0.09, y + 1.11, -0.06, -0.04, '#33302d'); for (let k = 1; k < 4; k++) P.caja(f, h.a + 0.09, h.b - 0.09, y + 0.09 + k * 0.255 - 0.009, y + 0.09 + k * 0.255 + 0.009, -0.045, -0.025, '#33302d'); });
  }],
  ['42033B00100045_part2', [-238.6, -141.1], [-238.2, -137.3], (x) => { const y = x.g(2.15) + 0.06, h = vano(x, 2.15, 0.85, y, y + 2.1, { prof: 0.2, reja: 6 }); x.d.con(MAT.metal, () => { for (const q of [0.03, 0.75, 1.35, 2.04]) x.P.caja(x.d, h.a, h.b, y + q, y + q + 0.04, -0.105, -0.08, HIERRO); }); }],
];
function puerta(x: Cx, u: number, w: number, y: number, alto: number) { const h = corte(x, u, w, y, y + alto); puertaR(x.m, x.d, x.P, h, 1, MADERA as never, x.c as never, u); }

/** Devuelve true si la pared es de esta zona y ya queda dibujada. */
export function pared5(id: string, m: Malla, d: Malla, P: Pared, suelo: Suelo, ale: number, cortes: Hueco[], c: string) {
  const q = P.en(P.L, 0, 0), ce = (a: P2, x: number, z: number) => Math.hypot(a[0] - x, a[1] - z) < 0.35;
  const f = MUROS.find(([i, a, b]) => i === id && ((ce(a, P.x, P.z) && ce(b, q[0], q[2])) || (ce(b, P.x, P.z) && ce(a, q[0], q[2])))); if (!f) return false;
  f[3]({ m, d, P, ale, cortes, c, g: (u) => { const s = Math.max(0, Math.min(P.L, P.L - u)), p = P.en(s, 0, 0.6); return suelo(p[0], p[2]); } }); return true;
}

/** Báscula: plataforma de chapa con su cerco de hierro sobre foso de hormigón, y rampas en los dos extremos. `e` son las cuatro esquinas del Catastro, los lados cortos 0-1 y 2-3. */
function bascula(m: Malla, suelo: Suelo, e: P2[], sube: number, rampa: [number, number], c: string, gasto = '#7f7e79') {
  const y = Math.max(...e.map(([a, b]) => suelo(a, b)), suelo((e[0][0] + e[2][0]) / 2, (e[0][1] + e[2][1]) / 2)) + sube, v = (p: P2, h: number): V3 => [p[0], h, p[1]], mix = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const cx = e.reduce((t, p) => t + p[0] / 4, 0), cz = e.reduce((t, p) => t + p[1] / 4, 0), l = Math.hypot(e[2][0] - e[1][0], e[2][1] - e[1][1]);
  m.con(MAT.hormigon, () => e.forEach((p, k) => { const q = e[(k + 1) % 4]; m.quad(v(p, y - 0.42), v(q, y - 0.42), v(q, y - 0.004), v(p, y - 0.004), '#a39b8d', [(p[0] + q[0]) / 2 - cx, 0, (p[1] + q[1]) / 2 - cz]); }));
  // Chapa en cinco paños con su junta, y rodadas gastadas a lo largo.
  const en = (t: number, s: number): P2 => mix(mix(e[0], e[3], t), mix(e[1], e[2], t), s);
  m.con(MAT.metal, () => { for (let i = 0; i < 5; i++) { const t0 = 0.008 + (i * 0.984) / 5, t1 = 0.008 + ((i + 1) * 0.984) / 5 - 0.0025; [[0.04, 0.2, 0], [0.2, 0.36, 1], [0.36, 0.64, 0], [0.64, 0.8, 1], [0.8, 0.96, 0]].forEach(([a, b, g]) => m.quad(v(en(t0, a), y), v(en(t1, a), y), v(en(t1, b), y), v(en(t0, b), y), matiz(g ? gasto : c, azar(i * 3 + a * 10), 0.06), [0, 1, 0])); } });
  m.con(MAT.metal, () => { const b = '#4d463f'; for (const [s0, s1] of [[0, 0.035], [0.965, 1]]) m.quad(v(en(0, s0), y + 0.012), v(en(1, s0), y + 0.012), v(en(1, s1), y + 0.012), v(en(0, s1), y + 0.012), b, [0, 1, 0]); });
  m.con(MAT.hormigon, () => m.quad(v(e[0], y - 0.006), v(e[1], y - 0.006), v(e[2], y - 0.006), v(e[3], y - 0.006), '#6b645b', [0, 1, 0]));
  // Rampas de hormigón: bajan hasta el suelo.
  const ux = (e[2][0] - e[1][0]) / l, uz = (e[2][1] - e[1][1]) / l;
  m.con(MAT.hormigon, () => { for (const [a, b, s, r] of [[e[0], e[1], -1, rampa[0]], [e[3], e[2], 1, rampa[1]]] as [P2, P2, number, number][]) {
    const n = 5, p = (q: P2, k: number): V3 => { const x = q[0] + ux * s * (r * k) / n, z = q[1] + uz * s * (r * k) / n; return [x, Math.max(suelo(x, z) + 0.03, y + (suelo(q[0] + ux * s * r, q[1] + uz * s * r) + 0.02 - y) * (k / n)) - 0.002, z]; };
    for (let k = 0; k < n; k++) { m.quad(p(a, k), p(b, k), p(b, k + 1), p(a, k + 1), matiz('#b1a897', azar(k + r), 0.05), [0, 1, 0]); if (r > 3) for (const [q, w] of [[a, b], [b, a]]) { const A = p(q, k), B = p(q, k + 1); m.quad([A[0], A[1] - 0.4, A[2]], [B[0], B[1] - 0.4, B[2]], B, A, '#a0988a', [q[0] - w[0], 0, q[1] - w[1]]); } }
  } });
}

/** Naves sin cubierta en la foto aérea: solo quedan las paredes. */
export const sinTecho5 = (id: string) => id === '42033B00300372_part1';
/** Por dentro de la nave 42033B00300372: caras interiores, coronación de los muros, solera y las chapas de la cubierta tiradas al oeste. */
function nave372(m: Malla, suelo: Suelo, ale: number) {
  const e: P2[] = [[277.3, 252.7], [289.2, 250.9], [287.1, 236.1], [275.2, 237.8]], cx = 282.2, cz = 244.4, G = 0.24, C = '#a98a72';
  const pico = 1.2, w = 12.03, q = e.map((p, k): P2 => { const a = e[(k + 1) % 4], b = e[(k + 3) % 4], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]); return [p[0] + ((a[0] - p[0]) / la + (b[0] - p[0]) / lb) * G, p[1] + ((a[1] - p[1]) / la + (b[1] - p[1]) / lb) * G]; });
  const mix = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y = (p: P2) => suelo(p[0], p[1]);
  for (let k = 0; k < 4; k++) {
    const a = e[k], b = e[(k + 1) % 4], p = q[k], r = q[(k + 1) % 4], pinon = k % 2 === 0, n: V3 = [cx - (a[0] + b[0]) / 2, 0, cz - (a[1] + b[1]) / 2], L = Math.hypot(r[0] - p[0], r[1] - p[1]), ts = pinon ? [0, 0.5, 1] : [0, 1], h = (t: number) => ale + (pinon ? pico * (1 - Math.abs(t * 2 - 1)) : 0) + 0.02;
    m.marco = { ox: p[0], oz: p[1], ux: (r[0] - p[0]) / L, uz: (r[1] - p[1]) / L, tipo: 8, L };
    // En el piñón de la entrada la cara de dentro deja libre el portón, que se ve por detrás.
    const cortes = k === 0 ? [0, (6.3 - 2.35) / w, 0.5, (6.3 + 2.35) / w, 1] : ts;
    for (let i = 0; i + 1 < cortes.length; i++) { const t0 = cortes[i], t1 = cortes[i + 1], A = mix(p, r, t0), B = mix(p, r, t1), puerta = k === 0 && t0 > 0.2 && t1 < 0.8, b0 = puerta ? y(A) + 4 : y(A) - 0.3, b1 = puerta ? y(B) + 4 : y(B) - 0.3; m.quad([A[0], b0, A[1]], [B[0], b1, B[1]], [B[0], h(t1), B[1]], [A[0], h(t0), A[1]], C, n); }
    m.marco = null;
    m.con(MAT.hormigon, () => { for (let i = 0; i + 1 < ts.length; i++) { const A = mix(a, b, ts[i]), B = mix(a, b, ts[i + 1]), D = mix(p, r, ts[i]), F = mix(p, r, ts[i + 1]); m.quad([A[0], h(ts[i]), A[1]], [B[0], h(ts[i + 1]), B[1]], [F[0], h(ts[i + 1]), F[1]], [D[0], h(ts[i]), D[1]], '#a39888', [0, 1, 0]); } });
    if (k === 0) m.con(MAT.metal, () => { const A = mix(p, r, cortes[1]), B = mix(p, r, cortes[3]); m.quad([A[0], y(A) - 0.1, A[1]], [B[0], y(B) - 0.1, B[1]], [B[0], y(B) + 4, B[1]], [A[0], y(A) + 4, A[1]], '#7c7e7b', n); });
  }
  m.con(MAT.tierra, () => { const N = 5; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const p = (s: number, t: number): V3 => { const a = mix(mix(q[0], q[1], s / N), mix(q[3], q[2], s / N), t / N); return [a[0], y(a) + 0.05, a[1]]; }; m.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), matiz('#cbb393', azar(i * 5 + j), 0.05), [0, 1, 0]); } });
  // Chapas de la cubierta caídas: posición, giro y largo leídos en la aérea.
  m.con(MAT.metal, () => { for (const [i, [x, z, g, l]] of ([[269.2, 235.4, 1.5, 5.5], [272.6, 236.6, 1.75, 6], [271.3, 240.4, 1.1, 5], [273.6, 243.2, 1.7, 5.5], [270.8, 244.6, 0.5, 5], [272.2, 247.4, 0.75, 6], [274.3, 249.6, 0.55, 5.5], [271, 249.2, 0.85, 5], [275, 252.4, 0.8, 4.5], [268.6, 239.6, 1.35, 4]] as [number, number, number, number][]).entries()) {
    const c = Math.cos(g), s = Math.sin(g), an = 0.52, n = 6, sube = 0.02 + 0.025 * (i % 3), v = (a: number, b: number, h: number): V3 => { const X = x + c * a - s * b, Z = z + s * a + c * b; return [X, suelo(X, Z) + h, Z]; };
    for (let k = 0; k < n; k++) { const b0 = -an + (2 * an * k) / n, b1 = -an + (2 * an * (k + 1)) / n, h0 = sube + (k % 2 ? 0.05 : 0), h1 = sube + (k % 2 ? 0 : 0.05), t = 0.06 * azar(i * 3.3); m.quad(v(-l / 2, b0, h0), v(l / 2, b0, h0 + t), v(l / 2, b1, h1 + t), v(-l / 2, b1, h1), matiz('#939ca3', azar(i * 7 + k), 0.1), [0, 1, 0]); }
  } });
}

/** Cancela de hierro entre dos puntos, siguiendo la cuesta: marco, chapa hasta `chapaH` y, si sube más, barrotes hasta `alto`. */
function cancela(m: Malla, suelo: Suelo, segs: Segmento[], a: P2, b: P2, alto: number, chapaH: number, cMarco: string, cChapa: string) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, ga = suelo(a[0], a[1]), gb = suelo(b[0], b[1]);
  const v = (t: number, h: number, d: number): V3 => [a[0] + ux * t - uz * d, ga + ((gb - ga) * t) / L + h, a[1] + uz * t + ux * d];
  const pieza = (t0: number, t1: number, h0: number, h1: number, e: number, c: Parameters<Malla['quad']>[4]) => {
    for (const s of [1, -1]) m.quad(v(t0, h0, e * s), v(t1, h0, e * s), v(t1, h1, e * s), v(t0, h1, e * s), c, [-uz * s, 0, ux * s]);
    for (const [h, s] of [[h1, 1], [h0, -1]]) m.quad(v(t0, h, -e), v(t1, h, -e), v(t1, h, e), v(t0, h, e), c, [0, s, 0]);
    for (const [t, s] of [[t0, -1], [t1, 1]]) m.quad(v(t, h0, -e), v(t, h0, e), v(t, h1, e), v(t, h1, -e), c, [ux * s, 0, uz * s]);
  };
  m.con(MAT.metal, () => {
    for (const t of [0.02, L / 2 - 0.09, L / 2 + 0.01, L - 0.1]) pieza(t, t + 0.08, t < 0.1 || t > L - 0.2 ? -0.5 : 0.08, alto + 0.05, 0.045, cMarco);
    const n = Math.round(L / 0.3); for (let k = 0; k < n; k++) pieza(0.1 + ((L - 0.2) * k) / n, 0.1 + ((L - 0.2) * (k + 1)) / n, 0.1, chapaH, 0.012 + (k % 2) * 0.006, matiz(cChapa, azar(k + L), 0.07));
    for (const h of alto > chapaH + 0.2 ? [0.08, chapaH, alto - 0.06] : [0.08, alto - 0.06]) pieza(0.1, L - 0.1, h, h + 0.06, 0.03, cMarco);
    if (alto > chapaH + 0.2) { const q = Math.round(L / 0.16); for (let k = 1; k < q; k++) pieza((L * k) / q - 0.008, (L * k) / q + 0.008, chapaH + 0.05, alto - 0.05, 0.008, cMarco); }
  });
  segs.push([a[0], a[1], b[0], b[1]]);
}

/** Muros de adobe de una caseta sin tejado, con su grueso. */
function sinTejado(m: Malla, suelo: Suelo, segs: Segmento[], r: P2[], alto: number[], c: string, puerta: number) {
  const cx = r.reduce((t, p) => t + p[0] / r.length, 0), cz = r.reduce((t, p) => t + p[1] / r.length, 0), dn = ([a, b]: P2): P2 => { const l = Math.hypot(a - cx, b - cz); return [a - ((a - cx) / l) * 0.55, b - ((b - cz) / l) * 0.55]; };
  r.forEach((p0, k) => {
    const q0 = r[(k + 1) % r.length], L0 = Math.hypot(q0[0] - p0[0], q0[1] - p0[1]), h0 = alto[k], h1 = alto[(k + 1) % r.length];
    for (const [t0, t1] of k === puerta ? [[0, 0.5 - 0.5 / L0], [0.5 + 0.5 / L0, 1]] : [[0, 1]]) {
      const at = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = at(p0, q0, t0), q = at(p0, q0, t1), pi = at(dn(p0), dn(q0), t0), qi = at(dn(p0), dn(q0), t1), N: V3 = [(p0[0] + q0[0]) / 2 - cx, 0, (p0[1] + q0[1]) / 2 - cz];
      const n = Math.max(2, Math.round((L0 * (t1 - t0)) / 0.6)), top = (t: number) => { const u = t0 + (t1 - t0) * t; return h0 + (h1 - h0) * u - 0.28 * azar(Math.round(u * 40) + k * 9 + p0[0]); };
      for (const [a, b, s] of [[p, q, 1], [qi, pi, -1]] as [P2, P2, number][]) {
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; m.marco = { ox: a[0], oz: a[1], ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, tipo: 47, L };
        for (let i = 0; i < n; i++) { const A = at(a, b, i / n), B = at(a, b, (i + 1) / n), T = (j: number) => top(s > 0 ? j / n : 1 - j / n); m.quad([A[0], suelo(A[0], A[1]) - 0.4, A[1]], [B[0], suelo(B[0], B[1]) - 0.4, B[1]], [B[0], suelo(B[0], B[1]) + T(i + 1), B[1]], [A[0], suelo(A[0], A[1]) + T(i), A[1]], c, [N[0] * s, 0, N[2] * s]); }
        m.marco = null;
      }
      m.con(MAT.barro, () => { for (let i = 0; i < n; i++) { const V = (a: P2, b: P2, j: number): V3 => { const w = at(a, b, j / n); return [w[0], suelo(w[0], w[1]) + top(j / n), w[1]]; }; m.quad(V(p, q, i), V(p, q, i + 1), V(pi, qi, i + 1), V(pi, qi, i), matiz(c, azar(i + k), 0.1), [0, 1, 0]); } for (const [a, b] of [[p, pi], [q, qi]] as [P2, P2][]) { const g = suelo(a[0], a[1]), t = top(a === p ? 0 : 1); m.quad([a[0], g - 0.3, a[1]], [b[0], g - 0.3, b[1]], [b[0], g + t, b[1]], [a[0], g + t, a[1]], c, [a === p ? p[0] - q[0] : q[0] - p[0], 0, a === p ? p[1] - q[1] : q[1] - p[1]]); } });
      segs.push([p[0], p[1], q[0], q[1]]);
    }
  });
}

export function sueltos5(suelo: Suelo, m: Malla, segs: Segmento[]) {
  bascula(m, suelo, [[65.9, 354.6], [69.3, 355.1], [71.5, 339.4], [68.3, 339]], 0.06, [2.4, 2.4], '#655950', '#6e6157');
  bascula(m, suelo, [[-245.8, -143.7], [-245.5, -140.5], [-229.2, -141.9], [-229.5, -145.6]], 0.14, [5, 4], '#5d615a');
  nave372(m, suelo, 5.4);
  // Silos de pienso de las granjas, a la medida de la aérea; el alto es estimado.
  for (const q of [[316.9, -186.4, 1.35, 5.2], [316.8, -183.5, 1.35, 5.2], [391.6, -265.2, 1.2, 4.4], [390.3, -261.8, 1.2, 4.4], [384.2, -245, 1.2, 4.4], [186.3, -193, 1.3, 4.6], [199.8, -206.2, 1.25, 4.6], [200.7, -200.8, 1.35, 4.6]] as [number, number, number, number][]) silo(m, suelo, segs, q, true);
  silo(m, suelo, segs, [356.7, -239.4, 1.3, 4.6], true, true);
  // Cancelas de la granja 0599 y de la entrada entre el corralón de ladrillo y la granja 5061 (Street View de 2024).
  cancela(m, suelo, segs, [368, -238.28], [374.4, -238.2], 2.05, 1, '#7a5648', '#7e8286');
  cancela(m, suelo, segs, [325.5, -223], [319.4, -222.5], 1.05, 1, '#8d9296', '#9aa0a5');
  // Caseta de adobe hundida detrás del pajar 5165: la foto aérea la enseña sin tejado.
  sinTejado(m, suelo, segs, [[35.6, 193.9], [38.7, 192.9], [39.9, 196.4], [36.7, 197.4]], [2.5, 2.3, 2.6, 2.2], '#8f6550', 2);
}
