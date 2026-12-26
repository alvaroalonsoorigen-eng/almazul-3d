/** Zona 8 (manzanas 12306, 13311, 11311 y 14317): lo que las fotos del Catastro enseñan en paredes que estaban lisas.
 *  u: metros desde la izquierda, vista la pared desde fuera; y: metros sobre la calle en ese punto. Medidas estimadas sobre la foto y ajustadas al largo del Catastro. */
import { azar } from '../datos';
import { barra } from './casas';
import { bajante, type Hueco } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';
import { actual, nube, suave, velo, velos, zonas as campo, motas } from './revocos';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
type K = { m: Malla; d: Malla; P: Pared; L: number; g: (u: number) => number; ale: number; cortes: Hueco[]; suelo: Suelo; tope?: number };

const en = (k: K, u: number, y: number, d: number): V3 => k.P.en(k.L - u, y, d);
const fuera = (k: K): V3 => [k.P.nx, 0, k.P.nz];
const libre = (k: K, u: number, y: number, r = 0.05) => !k.cortes.some((h) => u > k.L - h.b - r && u < k.L - h.a + r && y > h.y0 - r && y < h.y1 + r);
const conMarco = (k: K, tipo: number, f: () => void) => { const a = k.d.marco; k.d.marco = { ox: k.P.x, oz: k.P.z, ux: k.P.ux, uz: k.P.uz, tipo, L: k.L, g: k.g(k.L) + 0.1, g1: k.g(0) + 0.1 }; f(); k.d.marco = a; };

/** Ruido suave de -0,5 a 0,5. */
const onda = (x: number) => { const a = Math.floor(x), t = x - a, s = t * t * (3 - 2 * t); return azar(a * 7.31) * (1 - s) + azar((a + 1) * 7.31) * s - 0.5; };
/** Paño de otro aparejo pegado a la pared entre u0 y u1, desde el suelo hasta el perfil `alto`, con el borde de arriba roto si `roto` es mayor que 0. */
function pano8(k: K, u0: number, u1: number, abajo: (u: number) => number, alto: (u: number) => number, tipo: number, c: string, roto = 0, d = 0.012) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 0.16)), v = (i: number) => u0 + ((u1 - u0) * i) / n, y = (i: number) => k.g(v(i)) + alto(v(i)) + (roto ? roto * (onda(v(i) * 1.7 + k.P.x) + 0.45 * onda(v(i) * 5.3 + k.P.z)) : 0);
  const pinta = () => { for (let i = 0; i < n; i++) {
    const a = v(i), b = v(i + 1), m = (a + b) / 2, H = k.cortes.filter((h) => m > k.L - h.b && m < k.L - h.a).sort((p, q) => p.y0 - q.y0);
    let p0 = k.g(a) + abajo(a), p1 = k.g(b) + abajo(b); const t0 = y(i), t1 = y(i + 1);
    const q = (s0: number, s1: number) => { if (s0 > p0 + 0.005 || s1 > p1 + 0.005) k.d.quad(en(k, a, p0, d), en(k, b, p1, d), en(k, b, Math.max(p1, s1), d), en(k, a, Math.max(p0, s0), d), c, fuera(k)); };
    for (const h of H) { q(Math.min(h.y0, t0), Math.min(h.y0, t1)); p0 = Math.max(p0, Math.min(h.y1, t0)); p1 = Math.max(p1, Math.min(h.y1, t1)); }
    q(t0, t1);
  } };
  if (tipo) conMarco(k, tipo, pinta); else k.d.con(MAT.enfoscado, pinta);
}

/** Revoco caído, parche o mancha de borde irregular. Zonas [u, y, radio u, radio y, cantidad de 0 a 1]; no pisa los huecos. */
function mancha(k: K, zonas: [number, number, number, number, number][], c: string, tipo = 0, d = 0.008, E = 0.07) {
  if (tipo === 2 || k.tope) E = Math.min(E, 0.045);
  // En las tapias no se sabe el color exacto de debajo: allí se queda el contorno rasgado.
  if (!tipo && d < 0.0145 && !k.tope) { const { caja: q, A } = campo(k, zonas); velo(k, q, A, c, { d }); return; }
  const S = zonas[0][0] * 97 + k.P.x, memo = new Map<number, number>();
  const al = (x: number, y: number) => { const n = x * 4099 + y; let v = memo.get(n); if (v === undefined) memo.set(n, (v = azar(n + S))); return v; };
  const ru = (x: number, y: number) => { const a = Math.floor(x), b = Math.floor(y), i = (x - a) ** 2 * (3 - 2 * (x - a)), j = (y - b) ** 2 * (3 - 2 * (y - b)); return (al(a, b) * (1 - i) + al(a + 1, b) * i) * (1 - j) + (al(a, b + 1) * (1 - i) + al(a + 1, b + 1) * i) * j; };
  const F = (x: number, y: number) => {
    let q = -1; for (const [a, b, rx, ry, n] of zonas) q = Math.max(q, n * (1 - Math.hypot((x - a) / rx, (y - b) / ry)));
    if (q <= 0 || y > (k.tope ?? 99) || k.g(x) + y > k.ale - 0.04 || !libre(k, x, k.g(x) + y, 0.07)) return -0.2;
    return 0.42 * ru(x * 3.6, y * 3) + 0.3 * ru(x * 9 + 40, y * 7 + 9) + 0.28 * ru(x * 21 + 80, y * 17 + 30) - 0.7 + 0.42 * q;
  };
  const x0 = Math.max(0.02, Math.min(...zonas.map((z) => z[0] - z[2]))), x1 = Math.min(k.L - 0.02, Math.max(...zonas.map((z) => z[0] + z[2]))), y0 = Math.min(...zonas.map((z) => z[1] - z[3])), y1 = Math.max(...zonas.map((z) => z[1] + z[3]));
  const nx = Math.max(1, Math.floor((x1 - x0) / E)), ny = Math.ceil((y1 - y0) / E), V = Array.from({ length: ny + 1 }, (_, b) => Array.from({ length: nx + 1 }, (_, a) => F(x0 + a * E, y0 + b * E)));
  const pinta = (q: P2[]) => { const e = q.map(([a, b]) => en(k, a, k.g(a) + b, d)); for (let i = 1; i + 1 < e.length; i++) k.d.tri(e[0], e[i], e[i + 1], c, fuera(k)); };
  const todo = () => { for (let b = 0; b < ny; b++) for (let a = 0, ini = -1; a <= nx; a++) {
    const v = a < nx ? [V[b][a], V[b][a + 1], V[b + 1][a + 1], V[b + 1][a]] : [-1, -1, -1, -1], X = x0 + a * E, Y = y0 + b * E;
    if (v.every((q) => q > 0) && (ini < 0 || X - ini < 0.6)) { if (ini < 0) ini = X; continue; }
    if (ini >= 0) { pinta([[ini, Y], [X, Y], [X, Y + E], [ini, Y + E]]); ini = v.every((q) => q > 0) ? X : -1; if (ini >= 0) continue; }
    if (v.every((q) => q <= 0)) continue;
    const C: P2[] = [[X, Y], [X + E, Y], [X + E, Y + E], [X, Y + E]], q: P2[] = [];
    for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; if (v[i] > 0) q.push(C[i]); if (v[i] > 0 !== v[n] > 0) { const t = v[i] / (v[i] - v[n]); q.push([C[i][0] + (C[n][0] - C[i][0]) * t, C[i][1] + (C[n][1] - C[i][1]) * t]); } }
    pinta(q);
  } };
  if (tipo) conMarco(k, tipo, todo); else k.d.con(MAT.enfoscado, todo);
}
/** Caja pegada a la pared, con las cotas sobre la calle en su centro. */
const caja = (k: K, u0: number, u1: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number = MAT.hormigon) => k.d.con(mat, () => { const g = k.g((u0 + u1) / 2); k.P.caja(k.d, k.L - u1, k.L - u0, g + y0, g + y1, d0, d1, c); });

/** Castillo 10, cuerpo del portón: ladrillo hueco puesto de canto, con las celdillas a la vista, sobre un dintel de cemento. */
function porton10(k: K) {
  // Aparejo de soga y tizón: la soga lisa y el tizón con sus seis celdillas. Tono salmón parejo, con alguna pieza pajiza.
  const g = k.g(2.7), y0 = 3.28, F = 0.102, W = 0.366, n = Math.ceil((k.ale + 1.6 - g - y0) / F);
  pano8(k, 0, k.L, () => y0 - 0.1, () => k.ale - g - y0 > 0 ? k.ale - g : y0, 3, '#a87a5c', 0, 0.008);
  k.d.con(MAT.enfoscado, () => { for (let f = 0; f < n; f++) for (let i = -1; i * W < k.L; i++) {
    const o = i * W + (f % 2) * W * 0.5, y = g + y0 + f * F, y1 = y + F - 0.01; if (y1 > k.ale - 0.03) break;
    const q = (a: number, b: number, h0: number, h1: number, d: number, c: Parameters<Malla['quad']>[4]) => { a = Math.max(0.02, a); b = Math.min(k.L - 0.02, b); if (b - a > 0.008) k.d.quad(en(k, a, h0, d), en(k, b, h0, d), en(k, b, h1, d), en(k, a, h1, d), c, fuera(k)); };
    const t = azar(f * 31.7 + i * 7.1), v = azar(f * 13.3 + i * 3.7), c = matiz(t < 0.1 ? '#c59a6a' : '#b87150', v, 0.07), e = matiz(v < 0.12 ? '#c59a6a' : '#b06a4a', t, 0.07);
    q(o + 0.005, o + 0.239, y, y1, 0.014, c); q(o + 0.249, o + 0.361, y, y1, 0.014, e);
    for (let s = 0; s < 3; s++) q(o + 0.26 + s * 0.033, o + 0.284 + s * 0.033, y + 0.014, y1 - 0.014, 0.019, '#6e4434'); q(o + 0.256, o + 0.354, y + 0.041, y + 0.051, 0.024, e);
  } });
  k.d.con(MAT.hormigon, () => k.P.caja(k.d, k.L - 5.35, k.L - 0.35, g + 3.04, g + 3.26, -0.02, 0.05, '#8d8578'));
  // Jambas: mortero basto a la izquierda y cemento a la derecha; el resto, piedra rojiza con ripio.
  pano8(k, 0.02, 0.86, () => -0.5, () => 3.04, 2, '#9a7156', 0.05); mancha(k, [[0.45, 1.9, 0.6, 1.5, 0.8]], '#b08a62', 0, 0.018);
  pano8(k, 4.6, k.L, () => -0.5, () => 3.04, 2, '#9a7156', 0.05); caja(k, 4.58, 4.92, -0.5, 3.04, 0, 0.03, '#a08a70');
}
/** Castillo 10, cuerpo bajo: piedra rojiza hasta más de media altura y tapial encima (foto del Catastro). */
function bajo10(k: K, alto = 1.75) {
  pano8(k, 0, k.L, () => -0.6, (u) => alto - 0.12 * u / k.L, 2, '#9a7156', 0.3);
  if (k.L > 5.5 && k.L < 6.6) {
    // Remiendo de ladrillo suelto bajo el alero.
    k.d.con(MAT.enfoscado, () => { for (let f = 0; f < 4; f++) for (let i = 0; i < 4; i++) { if (azar(f * 5 + i) < 0.18) continue; const u = 1.5 + i * 0.26 + (f % 2) * 0.13, y = k.g(u) + alto + 0.18 + f * 0.095; if (y + 0.1 < k.ale) k.d.quad(en(k, u, y, 0.012), en(k, u + 0.24, y, 0.012), en(k, u + 0.24, y + 0.08, 0.012), en(k, u, y + 0.08, 0.012), matiz('#bd6a44', azar(f * 3 + i * 7), 0.12), fuera(k)); } });
    mancha(k, [[0.6, 1.4, 0.8, 1.2, 0.75]], '#a98360', 0, 0.02);
  }
}
/** Castillo 12, esquina de Hospital: cerco de humedad con verdín sobre el resalto del revoco (foto del Catastro). Nace en punta, engorda hacia la esquina y se afina al final. */
function ocre12(k: K, raya: (u: number) => number, izq: boolean) {
  // Verdín agarrado al resalto: una costra delgada hecha de motas, comida a trozos, con un escurrido muy tenue debajo.
  const G = (u: number) => { const q = u / k.L; return izq ? suave(0.12, 0.6, q) * (0.5 + 0.5 * q) : (0.45 + 0.55 * suave(0, 0.6, 1 - q)) * suave(0, 0.16, 1 - q); }, S = k.P.x + k.P.z;
  const linea = (u: number) => raya(u) + 0.12 * (nube(u * 0.9 + 4, 1) - 0.5) + 0.07 * (nube(u * 4 + 7, 2) - 0.5), z: [number, number, number, number] = [0, 1.1, k.L, 2.3];
  const banda = (u: number, y: number) => { const w = G(u), t = Math.abs(y - linea(u)) / (0.03 + 0.17 * w * nube(u * 2.3 + S, 11)); return w * Math.max(0, 1 - t * t) * 1.5 * suave(0.3, 0.62, nube(u * 2.1 + S, y * 2.5)); };
  velos(k, z, [[(u, y) => { const t = y - linea(u); return 0.42 * suave(0.05, 0.35, G(u)) * suave(t > 0 ? 0.07 : 0.34, 0, Math.abs(t)) * (0.25 + 1.1 * nube(u * 3 + S, y * 1.4)); }, '#a18a5c'],
    [(u, y) => 0.6 * suave(0.05, 0.7, banda(u, y)) * (0.35 + 0.9 * nube(u * 11 + S, y * 14)), '#927f54']], { E: 0.05, d: 0.012 });
  motas(k, z, Math.round(k.L * 900), banda, ['#9a8757', '#8f7f52', '#a5905d', '#887a50'], 0.026, 0.0165);
  mancha(k, [[k.L * 0.25, 1.0, 1.5, 0.8, 0.6], [k.L * 0.7, 2.7, 1.7, 0.8, 0.6]], '#c6a468'); mancha(k, [[k.L * 0.5, 0.05, k.L * 0.6, 0.45, 0.9]], '#a98a58');
}
/** Hierro de la acometida: perfil sujeto a la pared que sube por encima del tejado, con sus aisladores. */
function hierro(k: K, u: number) {
  const y0 = k.ale - 1.05, y1 = k.ale + 1.25;
  // El perfil va separado de la pared sobre dos cartelas empotradas, y la tornapunta sale de la de arriba.
  k.d.con(MAT.metal, () => { k.P.caja(k.d, k.L - u - 0.03, k.L - u + 0.03, y0, y1, 0.26, 0.32, '#a3a8a8'); for (const [y, c] of [[y0, '#6b4a3c'], [k.ale - 0.42, '#6b4a3c']] as [number, string][]) k.P.caja(k.d, k.L - u - 0.04, k.L - u + 0.04, y, y + 0.05, -0.02, 0.32, c); barra(k.d, k.P, [u, 0.06, k.ale - 0.4], [u, 0.27, k.ale + 0.85], 0.02, '#6d3f33'); k.P.caja(k.d, k.L - u - 0.2, k.L - u + 0.2, y1 - 0.12, y1 - 0.07, 0.26, 0.32, '#a3a8a8'); });
  k.d.con(MAT.plastico, () => { for (const q of [-0.17, 0.17]) k.P.caja(k.d, k.L - u + q - 0.035, k.L - u + q + 0.035, y1 - 0.07, y1 + 0.04, 0.255, 0.325, '#54706a'); });
}
/** Castillo 12, cochera: contraventana de madera cerrada, viga sobre el portón y la bajante de la linde. */
function cochera12(k: K) {
  const y = 3.12, w = 0.52; caja(k, 2.25 - w - 0.07, 2.25 + w + 0.07, y - 0.07, y + 1.17, 0, 0.03, '#7a5a3e', MAT.madera);
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const a = 2.25 + (q < 0 ? -w : 0.01) + (i * (w - 0.01)) / 3; caja(k, a + 0.006, a + (w - 0.01) / 3 - 0.006, y, y + 1.1, 0.03, 0.055, matiz('#5b3420', azar(i + q), 0.08).getStyle(), MAT.madera); }
  caja(k, 0.3, 3.95, 2.3, 2.44, 0, 0.09, '#6d4a32', MAT.madera);
  k.d.con(MAT.metal, () => bajante(k.d, k.P, k.L - 0.12, k.g(0.12) + 0.05, k.ale - 0.1, '#6f7a70'));
  mancha(k, [[0.5, 0.5, 0.6, 0.9, 0.7], [4.5, 0.6, 0.6, 1, 0.55]], '#a8865c');
}
/** Castillo 4: cal muy caída, con la piedra y el barro a la vista, y el pasamanos de la escalera. */
function encalada4(k: K, puerta: boolean) {
  const L = k.L; mancha(k, [[L * 0.2, 0.5, L * 0.3, 1.1, 0.95], [L * 0.62, 0.35, L * 0.45, 0.8, 1], [L * 0.5, 1.5, L * 0.5, 0.7, 0.5]], '#9a7d62', 2, 0.009); mancha(k, [[L * 0.55, 1.35, L * 0.25, 0.5, 0.95]], '#8d8069', 0, 0.013);
  if (puerta) { const a = cara(k, [-63.15, -79.25], [-60.1, -74.1]), T = a.P.nx < 0 ? a : cara(k, [-60.1, -74.1], [-63.15, -79.25]); mancha(T, [[1.6, 0.3, 1.8, 0.7, 1], [4.2, 0.3, 1.9, 0.8, 1], [3.2, 1.2, 1.6, 0.6, 0.6]], '#9a7d62', 2, 0.009); mancha(T, [[1.8, 1.3, 1.5, 0.6, 1.4]], '#b3a996', 0, 0.013); mancha(T, [[1.8, 1.28, 1.2, 0.45, 1.25]], '#9c8f79', 0, 0.0175); }
  if (puerta) k.d.con(MAT.metal, () => barra(k.d, k.P, [0.1, 0.1, k.g(0.1) + 1.3], [1.12, 0.1, k.g(1.1) + 1.95], 0.016, '#6b3a2a'));
}
/** Castillo 6: adobe arriba y, abajo, piedra rojiza con restos de revoco alrededor de los huecos. */
function adobe6(k: K, frente: boolean) {
  if (frente) { pano8(k, 0, k.L, () => -0.6, (u) => 1.5 + 0.5 * Math.sin(u * 0.55 + 0.6), 2, '#9a7156', 0.5); mancha(k, [[3.1, 1.7, 0.9, 0.9, 0.9], [2.2, 3.7, 0.7, 0.8, 0.85], [7.2, 1.8, 1.6, 1.4, 0.75], [9.6, 2.2, 1.8, 1.6, 0.6]], '#c39c78', 0, 0.02); }
  else { pano8(k, 0, k.L, () => -0.6, () => 1.1, 2, '#9a7156', 0.5); mancha(k, [[k.L * 0.45, 2.4, k.L * 0.55, 1.9, 0.85]], '#c08158', 0, 0.018); }
}
/** Tramo de tapia de la calle como pared en la que apoyar piezas: a y b en el sentido de la calle, con la cara a 0,25 m del eje. */
function cara(k: K, a: P2, b: P2): K {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, P = new Pared(a[0] + uz * 0.25, a[1] - ux * 0.25, ux, uz, L), g0 = k.suelo(...a), g1 = k.suelo(...b);
  return { ...k, P, L, cortes: [], g: (u) => g1 + ((g0 - g1) * u) / L, ale: 1e3, tope: 1.95 };
}
/** Castillo 8 y corral de al lado: revoco ocre con verdín arriba; junto a la puerta vieja, los machones de piedra. */
function corrales8(k: K) {
  // La tapia va de sur a norte y la calle queda al oeste: la normal de Pared (uz, -ux) debe mirar allí.
  const t = cara(k, [-48.1, -99], [-52.7, -92]), u = Math.hypot(-49.9 + 52.7, -96.2 + 92), T = t.P.nx < 0 ? t : cara(k, [-52.7, -92], [-48.1, -99]), q = t.P.nx < 0 ? u : t.L - u;
  T.cortes = [{ a: T.L - q - 0.97, b: T.L - q + 0.97, y0: T.g(q) - 1, y1: T.g(q) + 2.15 }];
  pano8(T, 0, T.L, () => -0.5, (x) => 1.15 - 0.09 * Math.abs(x - q), 2, '#9a7156', 0.45); pano8(T, q - 1.75, q - 0.97, () => -0.5, () => 2.05, 2, '#9a7156', 0.2, 0.075); pano8(T, q + 0.97, q + 1.6, () => -0.5, () => 2.1, 2, '#9a7156', 0.2, 0.075);
  mancha(T, [[T.L * 0.3, 2.05, T.L * 0.5, 0.45, 0.85], [T.L * 0.8, 2.0, T.L * 0.4, 0.4, 0.75]], '#a48a4c', 0, 0.02);
  const N = cara(k, [-48.1, -99], [-42.7, -107.2]), M = N.P.nx < 0 ? N : cara(k, [-42.7, -107.2], [-48.1, -99]);
  const c = Math.hypot(-44.2 + 42.7, -104.9 + 107.2), v = M === N ? c : M.L - c; M.cortes = [{ a: M.L - v - 1.25, b: M.L - v + 1.25, y0: M.g(v) - 1, y1: M.g(v) + 2.45 }];
  mancha(M, [[M.L * 0.65, 2.1, M.L * 0.45, 0.45, 0.8], [M.L * 0.35, 2.1, M.L * 0.3, 0.4, 0.7]], '#a98848', 0, 0.009); mancha(M, [[M.L * 0.6, 0.35, M.L * 0.45, 0.5, 0.7]], '#a37c52', 0, 0.011);
}
/** Hospital 1: gran parche de cemento sobre el revoco anaranjado. */
const parche1 = (k: K) => mancha(k, [[1.8, 3.9, 2.4, 1.6, 1.9], [2.3, 2.6, 2.3, 0.9, 1.7], [4.4, 3.2, 1.2, 1.0, 0.9]], '#ab906b', 0, 0.009);
/** Hospital 7: farol sobre la puerta y el hierro de la línea, con su cable pegado a la pared. */
function hospital7(k: K) {
  const g = k.g(5), h = 2.95;
  k.d.con(MAT.metal, () => { k.P.caja(k.d, k.L - 4.53, k.L - 4.47, g + 2.75, k.ale + 0.75, 0.05, 0.11, '#8b9294'); for (const y of [k.ale - g + 0.15, k.ale - g + 0.45]) k.P.caja(k.d, k.L - 4.62, k.L - 4.38, g + y, g + y + 0.04, 0.05, 0.13, '#8b9294'); });
  k.d.con(MAT.metal, () => { const a = k.g(1.7) + 2.75; k.P.caja(k.d, k.L - 1.73, k.L - 1.67, a + 0.22, a + 0.26, 0, 0.22, '#26282a'); k.P.caja(k.d, k.L - 1.79, k.L - 1.61, a + 0.19, a + 0.24, 0.12, 0.3, '#26282a'); });
  k.d.con(MAT.vidrio, () => { const a = k.g(1.7) + 2.75; k.P.caja(k.d, k.L - 1.76, k.L - 1.64, a, a + 0.19, 0.15, 0.27, '#c9cdc2'); });
  k.d.con(MAT.plastico, () => { barra(k.d, k.P, [0.02, 0.03, k.g(0) + h], [4.4, 0.03, g + h - 0.02], 0.012, '#2a2826'); barra(k.d, k.P, [4.6, 0.03, g + h - 0.02], [k.L - 0.02, 0.03, k.g(k.L) + h], 0.012, '#2a2826'); });
  mancha(k, [[4.5, 2.5, 1.6, 0.5, 0.5], [1.4, 3.4, 1.4, 0.7, 0.35]], '#cfc09c', 0, 0.009);
}
/** Colmenas 50, cochera alta: a la derecha, sobre la piedra, revoco de cemento sin pintar. */
const colmenas50 = (k: K) => { const y = (u: number) => (k.ale - k.g(u)); pano8(k, k.L * 0.47, k.L - 0.02, (u) => 9.9 - k.g(u), (u) => Math.min(y(u), 9), 3, '#b5ada0', 0, 0.009); };
/** Cochera de la carretera (Gómara D 2): zócalo de piedra rojiza y revoco lavado. */
const gomara2 = (k: K) => { pano8(k, 0, k.L, () => -0.6, () => 0.95, 2, '#a37d60', 0.2); mancha(k, [[k.L * 0.3, 1.8, k.L * 0.4, 1.1, 0.45]], '#ccb985'); };
/** San Pedro 56 (Street View de abril de 2024): blanca y limpia, con el riel, las guías y el postigo del portón en naranja. */
const nave56 = (k: K) => {
  const N = '#d98a2b', A = 6.5, B = 11.94; caja(k, A - 0.12, B + 0.2, 3.72, 3.86, 0, 0.12, '#c9c4b8');
  caja(k, 3.9, k.L - 0.05, 3.58, 3.66, 0.02, 0.09, N, MAT.metal);
  k.d.con(MAT.metal, () => { const y0 = k.g(9.2) + 0.06, y1 = k.g(9.2) + 3.44, f = (a: number, b: number, c: number, e: number) => k.P.caja(k.d, k.L - b, k.L - a, y0 + c, Math.min(y1, y0 + e), -0.2, 0.012, N);
    f(A + 0.02, A + 0.07, 0, 9); f(B - 0.07, B - 0.02, 0, 9); f(9.19, 9.25, 0, 9); f(6.95, 6.99, 0.08, 1.85); f(7.72, 7.76, 0.08, 1.85); f(6.95, 7.76, 1.81, 1.85); f(6.95, 7.76, 0.08, 0.12); });
  mancha(k, [[2.6, 0.05, 3.6, 0.4, 0.8], [13.3, 0.05, 1.4, 0.4, 0.8]], '#b7b0a6', 0, 0.009);
};
/** San Pedro 58: riel verde que sigue a la derecha del portón y paños remendados de cemento. */
const nave58 = (k: K) => {
  caja(k, 0.55, 7.2, 3.62, 3.72, 0.02, 0.1, '#7fae48', MAT.metal);
  pano8(k, 4.3, 7.7, () => 0.25, () => 1.75, 3, '#b3966c', 0.06, 0.009); pano8(k, 7.8, 10.2, () => 0.2, () => 1.7, 3, '#ab9270', 0.06, 0.012); mancha(k, [[7.5, 0.1, 5.5, 0.4, 0.8]], '#8f7f66', 0, 0.017);
};

/** Real 13 (Street View de abril de 2024): zócalo de piedra rojiza; por el costado, cal blanca y un cuerpo bajo de cemento junto a la puerta. */
function real13(k: K, frente: boolean) {
  const C = '#c79f85';
  if (frente) { pano8(k, 0, k.L, () => -0.5, () => 1.08, 6, C, 0, 0.035); mancha(k, [[k.L * 0.5, 2.75, k.L * 0.55, 0.3, 0.55], [1.2, 5.6, 1.2, 0.5, 0.5]], '#cdb98f', 0, 0.009); return; }
  pano8(k, 0, 3.9, () => -0.5, () => 1.0, 6, C, 0, 0.035); pano8(k, 3.9, k.L, () => -0.5, () => 2.05, 3, '#93886c', 0, 0.02);
}
/** Real 11: zócalo azulado gastado, con el cemento claro a la vista. */
const real11 = (k: K) => velo(k, [0, 0.1, k.L, 1.0], (u, y) => 0.6 * suave(0.98, 0.7, y) * suave(0.5, 0.72, nube(u * 0.55 + 6, y * 1.6) + 0.22 * (nube(u * 5, y * 7) - 0.5) + 0.1 * suave(0.5, 1.2, y)), '#aeb0aa', { E: 0.09, d: 0.045, tipo: 3, base: '#' + actual.zoc.getHexString() });
/** Real 3: abajo, imitación de sillares marcada en el revoco, y rodapié naranja. */
function real3(k: K, sillares: boolean) {
  // Por tramos: ni la banda ni el rodapié pisan el marco de la puerta.
  const M = sillares ? 0.175 : 0.3, H = k.cortes.filter((h) => h.y0 < k.g(k.L - (h.a + h.b) / 2) + 0.6).map((h) => [k.L - h.b - M, k.L - h.a + M]).sort((a, b) => a[0] - b[0]);
  if (!sillares) H.push([5.85, 7.75]); // la puerta en arco no figura entre los huecos
  let u = 0.02; for (const [a, b] of [...H, [k.L - 0.02, k.L]]) { if (a - u > 0.03) { if (sillares) pano8(k, u, a, () => 0.1, () => 1.12, 5, '#dccfae', 0, 0.045); pano8(k, u, a, () => -0.4, () => 0.32, 0, '#b8733c', 0, 0.055); const t = (v: number, e: number) => en(k, v, k.g(v) + 0.32, e); k.d.con(MAT.enfoscado, () => { for (let i = 0, n = Math.ceil((a - u) / 0.5); i < n; i++) { const p = u + ((a - u) * i) / n, q = u + ((a - u) * (i + 1)) / n; k.d.quad(t(p, 0), t(q, 0), t(q, 0.055), t(p, 0.055), '#b8733c', [0, 1, 0]); } }); } u = Math.max(u, b); }
}

const cerca = (P: Pared, x: number, z: number) => Math.hypot(P.x + (P.ux * P.L) / 2 - x, P.z + (P.uz * P.L) / 2 - z) < 0.7;
/** Se llama una vez por pared exterior, después de sus huecos. */
export function zona8(id: string, d: Malla, m: Malla, P: Pared, o: { g: (s: number) => number; ale: number }, cortes: Hueco[], suelo: Suelo) {
  const f = POR_ID[id]; if (!f || P.L < 0.6) return;
  f({ m, d, P, L: P.L, g: (u) => o.g(P.L - u), ale: o.ale, cortes, suelo });
}
const POR_ID: Record<string, ((k: K) => void) | undefined> = {
  '1230603WM7013S_part2': (k) => { if (cerca(k.P, -33.7, -111.9)) porton10(k); },
  '1230603WM7013S_part3': (k) => { if (cerca(k.P, -39.3, -109.4) || cerca(k.P, -40.9, -103.7) || cerca(k.P, -42.4, -107.6)) bajo10(k); },
  '1230618WM7013S_part2': (k) => { if (cerca(k.P, -21.5, -130)) { ocre12(k, () => 1.75, true); hierro(k, k.L - 0.95); } if (cerca(k.P, -25.8, -128.5)) { ocre12(k, (u) => 1.75 + 0.1 * Math.exp(-((u - 0.7) ** 2)) - 0.045 * u, false); hierro(k, 0.95); } },
  '1230619WM7013S_part1': (k) => { if (cerca(k.P, -30.6, -113.8)) cochera12(k); },
  '1230614WM7013S_part1': (k) => { if (cerca(k.P, -63.7, -80.3)) encalada4(k, true); if (cerca(k.P, -62.4, -83.3)) encalada4(k, false); },
  '1230615WM7013S_part1': (k) => { if (cerca(k.P, -54.5, -82.1)) { adobe6(k, true); corrales8(k); } if (cerca(k.P, -56.3, -89.1)) adobe6(k, false); },
  '1230607WM7013S_part2': (k) => { if (cerca(k.P, -7.7, -80.6)) parche1(k); },
  '1230604WM7013S_part1': (k) => { if (cerca(k.P, -7.5, -103.5)) hospital7(k); },
  '1331104WM7013S_part1': (k) => { if (cerca(k.P, -26.6, -142.4)) { const s = Math.hypot(k.P.x + 25.9, k.P.z + 139.5) < 1 ? 0.08 : k.L - 0.08; k.d.con(MAT.metal, () => bajante(k.d, k.P, s, k.g(k.L - s) + 0.05, k.ale - 0.05, '#4a3733')); } },
  '1331101WM7013S_part1': (k) => { if (cerca(k.P, -2.1, -157.3)) colmenas50(k); },
  '1131101WM7013S_part2': (k) => { if (cerca(k.P, -181.4, -118.4)) gomara2(k); if (cerca(k.P, -187, -114.9)) gomara2(k); },
  '1230608WM7013S_part1': (k) => { if (cerca(k.P, -13, -66.9)) real13(k, true); if (cerca(k.P, -7.4, -73.1)) real13(k, false); },
  '1230609WM7013S_part1': (k) => { if (cerca(k.P, -23.9, -63.5)) real11(k); },
  '1230612WM7013S_part1': (k) => { if (cerca(k.P, -46.8, -58)) real3(k, false); },
  '1230613WM7013S_part1': (k) => { if (cerca(k.P, -56.25, -55.75)) real3(k, true); },
  '1431701WM7013S_part1': (k) => { if (cerca(k.P, 134.1, -131.6)) nave56(k); },
  '1431702WM7013S_part2': (k) => { if (cerca(k.P, 158.2, -125.4)) nave58(k); },
};
