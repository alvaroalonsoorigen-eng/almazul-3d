/** Plaza Mayor, atrio de la iglesia, frontón y pista deportiva de Almazul.
 *  Situado con Street View (abril de 2024 y julio de 2018), fotos del Catastro y ortofoto del IGN. Las medidas son estimadas sobre esas imágenes. */
import { SUELTOS, azulejoNumero } from './numeros';
import { CUMBRE_SOCIAL, chimeneaSocial } from './plaza';
import { sueloPlaza } from './plazadetalle';
import { anotaCable, faldonCerrado } from './bordes';
import { Color, ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { pano } from './casas';
import { bajante } from './carpinteria';
import { arbusto, hojas, poste } from './piezas';
import { Pared } from './pared';
import LETRAS from './letras.json';
import CALLE from './calle.json';
import type { Segmento } from './edificios';
import { ATRIO, cotaAtrio, HUELLA_ATRIO, PLACA_PARROQUIA, TABICA_ATRIO } from './monumentos';
import { COTA_GRADA, PATIO } from './propio';

export type P2 = [number, number];
/** Mobiliario leído en Street View (abril de 2024) y ajustado a las paredes del modelo. h: altura sobre el suelo; r: hacia dónde mira la pared, en grados; est: altura estimada. */
type Pegado = { x: number; z: number; h: number; r: number };
type Apoyo = { x: number; z: number; h: number; r?: number };
const DE_CALLE = CALLE as unknown as { postes: { x: number; z: number; h: number; madera?: boolean }[]; cables: { a: Apoyo; b: Apoyo; g: number; n: number; f: number }[]; placas: (Pegado & { l: string[]; w: number; a: number; f?: number; tam: number[] })[]; palomillas: Pegado[]; contenedores: { x: number; z: number; hacia: P2; crema?: boolean; chico?: boolean; sobre?: number }[]; tapas: P2[]; rejillas: [number, number, number][]; bancos: { x: number; z: number; r: number }[]; focos: { x: number; z: number; h: number; alto: number; hacia: P2 }[] };
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], GRIS = '#9aa0a4', NEGRO = '#22252a';
const FIRME = 0.175, PINTURA = 0.2;

/** Letras de verdad para las señales: contornos de Inter Bold (licencia libre OFL), con la altura de la mayúscula igual a 1. */
const GLIFOS = LETRAS as unknown as Record<string, [number, number[][]]>;
const area2 = (q: Vector2[]) => q.reduce((s, a, k) => { const b = q[(k + 1) % q.length]; return s + a.x * b.y - b.x * a.y; }, 0);
const TRIS: Record<string, P2[][]> = {};
function glifo(ch: string): P2[][] {
  if (TRIS[ch]) return TRIS[ch];
  const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => Array.from({ length: l.length / 2 }, (_, k) => new Vector2(l[k * 2], l[k * 2 + 1]))), mayor = [...cs].sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)))[0], sg = mayor ? Math.sign(area2(mayor)) : 1;
  const fuera = cs.filter((c) => Math.sign(area2(c)) === sg), huecos = cs.filter((c) => Math.sign(area2(c)) !== sg), o: P2[][] = [];
  const caben = (c: Vector2[], h: Vector2[]) => { const X = c.map((v) => v.x), Y = c.map((v) => v.y); return h.every((v) => v.x >= Math.min(...X) && v.x <= Math.max(...X) && v.y >= Math.min(...Y) && v.y <= Math.max(...Y)); };
  for (const c of fuera) { const h = huecos.filter((q) => caben(c, q)), T = ShapeUtils.triangulateShape(c, h), v = [...c, ...h.flat()]; for (const f of T) o.push(f.map((k): P2 => [v[k].x, v[k].y])); }
  return (TRIS[ch] = o);
}
const anchoTexto = (t: string, h: number, max = Infinity) => Math.min(max, [...t].reduce((s, c) => s + (GLIFOS[c]?.[0] ?? 0.4), 0) * h * 0.84);

export function detalles(suelo: Suelo, m: Malla, segs: Segmento[]) {
  /** Pared mirando a un lado: s de izquierda a derecha vista desde fuera. */
  const frente = (izq: P2, der: P2) => { const l = Math.hypot(der[0] - izq[0], der[1] - izq[1]), p = new Pared(izq[0], izq[1], (der[0] - izq[0]) / l, (der[1] - izq[1]) / l, l); p.nx = -p.uz; p.nz = p.ux; return p; };
  /** Panel centrado en (x, z) cuya cara mira al punto h. */
  const hacia = (x: number, z: number, h: P2) => { const l = Math.hypot(h[0] - x, h[1] - z), nx = (h[0] - x) / l, nz = (h[1] - z) / l, p = new Pared(x, z, nz, -nx, 1); p.nx = nx; p.nz = nz; return p; };
  const texto = (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string, centro = true, max = t.length * h * 0.95) => {
    const w = anchoTexto(t, h, max), e = w / ([...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0) || 1); let x0 = centro ? s - w / 2 : s;
    m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) { const [a, b, q] = f.map(([u, v]) => P.en(x0 + u * e, y + v * h, d)); m.tri(a, b, q, c, [P.nx, 0, P.nz]); } x0 += (GLIFOS[ch]?.[0] ?? 0.4) * e; } });
  };
  const disco = (P: Pared, s: number, y: number, r: number, d: number, c: string, n = 24) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; m.tri(P.en(s, y, d), P.en(s + Math.cos(a) * r, y + Math.sin(a) * r, d), P.en(s + Math.cos(b) * r, y + Math.sin(b) * r, d), c, [P.nx, 0, P.nz]); } };
  const poli = (P: Pared, q: P2[], d: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) m.tri(P.en(q[i][0], q[i][1], d), P.en(q[j][0], q[j][1], d), P.en(q[k][0], q[k][1], d), c, [P.nx, 0, P.nz]); };
  const palo = (x: number, z: number, h: number, g = 0.06, c = GRIS, y0 = -0.3) => { m.con(MAT.metal, () => poste(m, x, z, suelo(x, z) + y0, suelo(x, z) + h, g, c)); segs.push([x - 0.08, z, x + 0.08, z], [x, z - 0.08, x, z + 0.08]); };

  // ---- suelos ----
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  /** Suelo recortado por un contorno cualquiera, en triángulos pequeños que siguen el terreno. */
  const firme = (r: P2[], sobre: number, mat: number, c: string, C = 2, salta?: (x: number, z: number) => boolean) => m.con(mat, () => {
    if (sobre > 0.075 && sobre <= FIRME + 0.005) faldonCerrado(m, r, suelo, sobre, c, mat, false, salta); else if (sobre > FIRME + 0.05) faldonCerrado(m, r, suelo, sobre, c, mat, true);
    for (const t of ShapeUtils.triangulateShape(r.map((p) => new Vector2(...p)), [])) { const T = t.map((k) => r[k]), xs = T.map((p) => p[0]), zs = T.map((p) => p[1]);
      for (let i = Math.floor(Math.min(...xs) / C); i * C < Math.max(...xs); i++) { const q0 = corta(corta(T, 0, i * C, true), 0, (i + 1) * C, false); if (q0.length < 3) continue;
        for (let j = Math.floor(Math.min(...zs) / C); j * C < Math.max(...zs); j++) { const q = corta(corta(q0, 1, j * C, true), 1, (j + 1) * C, false); for (let k = 1; k + 1 < q.length; k++) m.tri(...([q[0], q[k], q[k + 1]].map(([x, z]): V3 => [x, suelo(x, z) + sobre, z]) as [V3, V3, V3]), c, ARRIBA); } } }
  });
  const parte = (l: P2[], paso: number) => { const o: { p: P2; u: P2; s: number }[] = []; let s = 0; for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / paso)), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let i = 0; i < n + (k + 2 === l.length ? 1 : 0); i++) o.push({ p: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n], u, s: s + (d * i) / n }); s += d; } return o; };
  const cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso = 1.5, v = 0.04) => m.con(mat, () => { const f = parte(l, paso).map(({ p, u }) => [-1, -0.5, 0, 0.5, 1].map((t): V3 => { const x = p[0] - u[1] * t * w * 0.5, z = p[1] + u[0] * t * w * 0.5; return [x, suelo(x, z) + sobre, z]; })); for (let k = 0; k + 1 < f.length; k++) for (let i = 0; i < 4; i++) m.quad(f[k][i], f[k][i + 1], f[k + 1][i + 1], f[k + 1][i], matiz(c, azar(k + l[0][0]), v), ARRIBA); });
  const raya = (a: P2, b: P2, w: number) => cinta([a, b], w, PINTURA, MAT.enfoscado, '#d9d6cc', 0.8, 0.03);
  const trazos = (l: P2[], w: number, on: number, off: number) => { const q = parte(l, 0.25); let ini = -1; q.forEach((e, k) => { const den = e.s % (on + off) < on && k + 1 < q.length; if (den && ini < 0) ini = k; if (!den && ini >= 0) { raya(q[ini].p, e.p, w); ini = -1; } }); };
  /** Paso de cebra: cruza de a a b, con bandas de largo `lar`. */
  const cebra = (a: P2, b: P2, lar: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; for (let s = 0.25; s + 0.5 < d; s += 1) { const c: P2 = [a[0] + u[0] * (s + 0.25), a[1] + u[1] * (s + 0.25)]; raya([c[0] - u[1] * lar * 0.5, c[1] + u[0] * lar * 0.5], [c[0] + u[1] * lar * 0.5, c[1] - u[0] * lar * 0.5], 0.5); } };
  const ALTO = 0.13;
  /** Acera de losas u hormigón con bordillo por el lado de la calle. borde: línea exterior; muro: línea de fachada en el mismo sentido. */
  const acera = (borde: P2[], muro: P2[], c = '#8f8a80', mat: number = MAT.hormigon, cb = '#a9a294', tosco = false) => {
    firme([...borde, ...[...muro].reverse()], FIRME + ALTO, mat, c, 1.2);
    const [cx, cz] = [muro[0], muro[muro.length - 1]].reduce((s, p) => [s[0] + p[0] / 2, s[1] + p[1] / 2], [0, 0]);
    m.con(MAT.piedra, () => { const f = parte(borde, tosco ? 0.78 : 1), mv = (i: number): P2 => { const e = f[i], d = tosco && i > 0 && i < f.length - 1 ? (azar(i * 7 + 3) - 0.5) * 0.05 : 0; return [e.p[0] + e.u[0] * d, e.p[1] + e.u[1] * d]; };
      for (let k = 0; k + 1 < f.length; k++) { const a = mv(k), b = mv(k + 1), u = f[k].u, an = tosco ? 0.18 + 0.02 * azar(k * 11 + 1) : 0.17, su = tosco ? (azar(k * 5 + 2) - 0.5) * 0.004 : 0, gi = tosco ? (azar(k * 9 + 4) - 0.5) * 0.015 : 0; let n: P2 = [-u[1], u[0]]; if ((cx - a[0]) * n[0] + (cz - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
      const j = tosco ? 0.006 + 0.01 * azar(k) : 0.012, A: P2 = [a[0] + u[0] * j, a[1] + u[1] * j], B: P2 = [b[0] - u[0] * j, b[1] - u[1] * j], v = (p: P2, o: number, h: number): V3 => [p[0] + n[0] * o, suelo(...p) + FIRME + h, p[1] + n[1] * o], t = matiz(cb, azar(k * 3 + a[0]), 0.1);
      m.quad(v(A, 0, ALTO + 0.01 + su), v(B, 0, ALTO + 0.01 + su), v(B, an + gi, ALTO + su), v(A, an - gi, ALTO + su), t, ARRIBA); m.quad(v(A, an - gi, ALTO + su), v(B, an + gi, ALTO + su), v(B, an + gi + 0.02, -0.1), v(A, an - gi + 0.02, -0.1), t, [n[0], 0, n[1]]); for (const [q, g] of [[A, -1], [B, 1]] as [P2, number][]) if (tosco || (g < 0 ? k === 0 : k + 2 === f.length)) m.quad(v(q, 0, -0.1), v(q, an + g * gi + 0.02, -0.1), v(q, an + g * gi, ALTO + su), v(q, 0, ALTO + su), t, [u[0] * g, 0, u[1] * g]); } });
  };
  const tapa = (x: number, z: number, r = 0.34) => m.con(MAT.metal, () => { const y = suelo(x, z) + PINTURA; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, e = (t: number, q: number, h = 0): V3 => [x + Math.cos(t) * q, y + h, z + Math.sin(t) * q]; m.quad(e(a, r), e(b, r), e(b, r - 0.05), e(a, r - 0.05), '#6d6a66', ARRIBA); m.tri(e(a, r - 0.05), e(b, r - 0.05), [x, y, z], '#3b3836', ARRIBA); }
    // Relieve en cuadrícula de la fundición, recortado al círculo.
    const R = r - 0.06, h = 0.004;
    for (let g = -3; g <= 3; g++) { const o = (g / 3.6) * R, l = Math.sqrt(R * R - o * o), w = 0.014; const v = (u: number, t: number, giro: boolean): V3 => [x + (giro ? t : u), y + h, z + (giro ? u : t)];
      m.quad(v(-l, o - w, false), v(l, o - w, false), v(l, o + w, false), v(-l, o + w, false), '#5d5955', ARRIBA);
      m.quad(v(-l, o - w, true), v(l, o - w, true), v(l, o + w, true), v(-l, o + w, true), '#5d5955', ARRIBA); } });

  // ---- mobiliario ----
  /** Señal de dirección blanca en flecha: borde y punta negros, kilómetros junto a la punta y emblema en la cola. */
  const direccion = (x: number, z: number, cam: P2, y: number, l1: string, l2: string, km: string, izq: boolean, via = '', w = 1.45, emblema = true, cVia = '#e6b422') => {
    const P = hacia(x, z, cam), b = suelo(x, z) + y, H = via ? 0.6 : 0.44, a = w / 2, k = izq ? -1 : 1, h0 = via ? 0 : 0;
    const f = (e: number, t: number): P2[] => [[(-a + e) * k, b + e], [(a - 0.21 - e * 0.5) * k, b + e], [(a - t) * k, b + H / 2], [(a - 0.21 - e * 0.5) * k, b + H - e], [(-a + e) * k, b + H - e]];
    m.con(MAT.plastico, () => { poli(P, f(0, 0), 0.03, NEGRO); poli(P, f(0.016, 0.06), 0.036, '#f3f2ee'); });
    m.con(MAT.metal, () => { const q = f(0, 0); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; m.quad(P.en(p[0], p[1], 0.03), P.en(n[0], n[1], 0.03), P.en(n[0], n[1], 0), P.en(p[0], p[1], 0), '#8d9296'); }); const Q = new Pared(P.x, P.z, P.ux, P.uz, 1); Q.nx = -P.nx; Q.nz = -P.nz; poli(Q, q, 0, '#a5a9ab'); });
    // Zona útil, medida desde la cola; en las flechas a la izquierda va en espejo y el texto se alinea a la cola.
    const q0 = -a + (emblema ? 0.3 : 0.12), q1 = a - 0.2 - (km ? 0.2 : 0.02), max = q1 - q0, linea = (t: string, yy: number, h: number) => { const n = anchoTexto(t, h, max); texto(P, t, izq ? -q0 - n : q0, yy, h, 0.041, NEGRO, false, max); };
    if (emblema) { const s = (-a + 0.17) * k, c = b + h0 + (via ? 0.2 : H / 2); m.con(MAT.plastico, () => { const e = (r: number): P2[] => [[s - 0.055 * r, c + 0.05 * r], [s - 0.055 * r, c - 0.03 * r], [s, c - 0.085 * r], [s + 0.055 * r, c - 0.03 * r], [s + 0.055 * r, c + 0.05 * r]]; poli(P, e(1), 0.04, '#7c3a2a'); poli(P, e(0.8), 0.043, '#d9a45a'); P.plano(m, s - 0.022, s + 0.022, c - 0.035, c + 0.025, 0.046, '#a8402f'); poli(P, [[s - 0.045, c + 0.06], [s + 0.045, c + 0.06], [s + 0.055, c + 0.1], [s + 0.02, c + 0.08], [s, c + 0.105], [s - 0.02, c + 0.08], [s - 0.055, c + 0.1]], 0.04, '#c98a3a'); }); }
    if (l2 && !emblema) { linea(l1, b + 0.245, 0.11); linea(l2, b + 0.085, 0.11); } else if (l2) { linea(l1, b + 0.225, 0.13); linea(l2, b + 0.085, 0.085); } else linea(l1, b + H / 2 - 0.065, 0.13);
    if (via) { const c = ((q0 + q1) / 2) * k; P.plano(m, c - 0.29, c + 0.29, b + 0.42, b + 0.54, 0.038, cVia); texto(P, via, c, b + 0.445, 0.07, 0.041, cVia === '#2c6a4c' ? '#f3f2ee' : NEGRO); }
    if (km) texto(P, km, (a - 0.29) * k, b + (via ? 0.2 : H / 2) - 0.065, 0.13, 0.041, NEGRO);
  };
  const patas = (x: number, z: number, cam: P2, h: number, s = 0.45) => { const P = hacia(x, z, cam); for (const q of [-s, s]) { const [a, , b] = P.en(q, 0, -0.075); palo(a, b, h, 0.07); } };
  /** Señal azul de paso de peatones. */
  const paso = (x: number, z: number, cam: P2, h = 2.3) => { palo(x, z, h + 0.3); const P = hacia(x, z, cam), y = suelo(x, z) + h; m.con(MAT.plastico, () => { dorso(P, [[-0.3, y - 0.3], [0.3, y - 0.3], [0.3, y + 0.3], [-0.3, y + 0.3]]); P.caja(m, -0.3, 0.3, y - 0.3, y + 0.3, 0.045, 0.06, '#1f56a8'); poli(P, [[-0.21, y - 0.19], [0.21, y - 0.19], [0, y + 0.2]], 0.064, '#f2f2ee'); disco(P, 0, y + 0.075, 0.03, 0.067, NEGRO, 10); poli(P, [[-0.03, y + 0.04], [0.03, y + 0.04], [0.025, y - 0.05], [-0.025, y - 0.05]], 0.067, NEGRO); poli(P, [[-0.025, y - 0.05], [0, y - 0.05], [-0.05, y - 0.15], [-0.08, y - 0.15]], 0.067, NEGRO); poli(P, [[0, y - 0.05], [0.025, y - 0.05], [0.08, y - 0.15], [0.05, y - 0.15]], 0.067, NEGRO); for (let k = 0; k < 4; k++) P.plano(m, -0.15 + k * 0.08, -0.11 + k * 0.08, y - 0.185, y - 0.165, 0.067, NEGRO); }); };
  /** Reverso gris de chapa: se ve por detrás en cualquier señal. */
  const dorso = (P: Pared, q: P2[], d = 0.036) => m.con(MAT.metal, () => { const Q = { ...P, nx: -P.nx, nz: -P.nz, en: (a: number, b: number, e: number) => P.en(a, b, e) } as Pared; poli(Q, q, d, '#a5a9ab'); });
  const redonda = (P: Pared, y: number, r: number, fondo: string) => m.con(MAT.plastico, () => { dorso(P, Array.from({ length: 24 }, (_, k): P2 => [Math.cos((k / 24) * Math.PI * 2) * r, y + Math.sin((k / 24) * Math.PI * 2) * r])); disco(P, 0, y, r, 0.05, '#c9242c'); disco(P, 0, y, r * 0.8, 0.054, fondo); });
  /** Barandilla de barrotes con pilastras de hormigón. */
  const barandilla = (l: P2[], c: string, h = 1, pil = 0, pasoB = 0.13) => { for (let k = 0; k + 1 < l.length; k++) { const P = frente(l[k], l[k + 1]), g = (s: number) => { const [x, , z] = P.en(s, 0, 0); return suelo(x, z) + FIRME + (pil ? 0.18 : 0); }, n = Math.max(1, Math.round(P.L / 2.6));
    segs.push([...l[k], ...l[k + 1]]);
    for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n, q = (s: number, y: number, d: number) => P.en(s, g(a) + ((g(b) - g(a)) * (s - a)) / (b - a) + y, d); m.con(MAT.metal, () => { for (const [y0, y1] of [[0.08, 0.12], [h - 0.05, h]]) { m.quad(q(a, y0, 0.02), q(b, y0, 0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, [P.nx, 0, P.nz]); m.quad(q(a, y0, -0.02), q(b, y0, -0.02), q(b, y1, -0.02), q(a, y1, -0.02), c, [-P.nx, 0, -P.nz]); m.quad(q(a, y1, -0.02), q(b, y1, -0.02), q(b, y1, 0.02), q(a, y1, 0.02), c, ARRIBA); }
      for (let s = a + pasoB / 2; s < b; s += pasoB) for (const v of [-1, 1]) { m.quad(q(s - 0.01, 0.1, 0), q(s + 0.01, 0.1, 0), q(s + 0.01, h - 0.04, 0), q(s - 0.01, h - 0.04, 0), c, [P.nx * v, 0, P.nz * v]); m.quad(q(s, 0.1, -0.01), q(s, 0.1, 0.01), q(s, h - 0.04, 0.01), q(s, h - 0.04, -0.01), c, [P.ux * v, 0, P.uz * v]); } }); }
    for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; if (pil) m.con(MAT.hormigon, () => { P.caja(m, s - pil / 2, s + pil / 2, g(s) - 1.2, g(s) + h + 0.06, -pil / 2, pil / 2, '#a8a49a'); P.caja(m, s - pil / 2 - 0.04, s + pil / 2 + 0.04, g(s) + h + 0.06, g(s) + h + 0.13, -pil / 2 - 0.04, pil / 2 + 0.04, '#b5b1a6'); }); else m.con(MAT.metal, () => P.caja(m, s - 0.025, s + 0.025, g(s) - 0.2, g(s) + h + 0.04, -0.025, 0.025, c)); }
    if (pil) m.con(MAT.hormigon, () => { for (let i = 0; i < n; i++) { const a = (P.L * i) / n, b = (P.L * (i + 1)) / n; P.caja(m, a, b, Math.min(g(a), g(b)) - 1.2, (g(a) + g(b)) / 2 + 0.05, -0.17, 0.17, '#9d998f'); } }); } };
  const cable = (a: V3, b: V3, flecha: number, g = 0.018) => m.con(MAT.plastico, () => { anotaCable(a, b, flecha); const n = 14, p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * flecha * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k < n; k++) { const q = p(k / n), r = p((k + 1) / n), s = (v: V3, h: number): V3 => [v[0], v[1] + h, v[2]]; for (const v of [-1, 1]) m.quad(s(q, -g), s(r, -g), s(r, g), s(q, g), '#1c1c1e', [v * (b[2] - a[2]), 0, -v * (b[0] - a[0])]); const l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (-(b[2] - a[2]) / l) * g, nz = ((b[0] - a[0]) / l) * g; for (const v of [-1, 1]) m.quad([q[0] - nx, q[1], q[2] - nz], [q[0] + nx, q[1], q[2] + nz], [r[0] + nx, r[1], r[2] + nz], [r[0] - nx, r[1], r[2] - nz], '#1c1c1e', [0, v, 0]); } });
  /** Farola alta con brazo hacia un punto; de madera o de metal. */
  const farola = (x: number, z: number, cam: P2, h: number, madera: boolean) => { const P = hacia(x, z, cam), y = suelo(x, z), c = madera ? '#6d5643' : '#a3a8ab'; m.con(madera ? MAT.madera : MAT.metal, () => poste(m, x, z, y - 0.4, y + h, madera ? 0.2 : 0.13, c)); m.con(MAT.metal, () => { P.caja(m, -0.03, 0.03, y + h - 0.45, y + h - 0.39, 0, 1.1, GRIS); P.caja(m, -0.13, 0.13, y + h - 0.44, y + h - 0.37, 0.95, 1.5, '#5b6064'); P.caja(m, -0.1, 0.1, y + h - 0.45, y + h - 0.44, 1, 1.45, '#f4efda'); }); segs.push([x - 0.12, z, x + 0.12, z], [x, z - 0.12, x, z + 0.12]); };
  const caja = (P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number) => m.con(mat, () => P.caja(m, a, b, y0, y1, d0, d1, c));

  /** Barra de sección cuadrada entre dos puntos cualesquiera. */
  const barra = (a: V3, b: V3, g: number, c: string) => { const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d), u = d.map((v) => v / l), p = Math.abs(u[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], cr = (x: number[], y: number[]) => [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], e0 = cr(u, p), n0 = Math.hypot(...e0), e = e0.map((v) => v / n0), f = cr(u, e), q = (o: V3, s: number, r: number): V3 => [o[0] + (e[0] * s + f[0] * r) * g, o[1] + (e[1] * s + f[1] * r) * g, o[2] + (e[2] * s + f[2] * r) * g]; for (const [s0, r0, s1, r1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) m.quad(q(a, s0, r0), q(a, s1, r1), q(b, s1, r1), q(b, s0, r0), c, [0, 1, 2].map((k) => e[k] * (s0 + s1) + f[k] * (r0 + r1)) as V3); m.quad(q(b, -1, -1), q(b, 1, -1), q(b, 1, 1), q(b, -1, 1), c, u as V3); };
  /** Contorno natural: parte los lados y los mueve un poco, para que la hierba no acabe en línea recta. */
  const suelto = (r: P2[], amp = 0.4, paso = 0.8): P2[] => r.flatMap((a, k) => { const b = r[(k + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / paso)); return Array.from({ length: n }, (_, i): P2 => { const q = (azar(k * 31 + i * 7 + a[0]) - 0.5) * 2 * amp; return [a[0] + ((b[0] - a[0]) * i) / n - ((b[1] - a[1]) / l) * q, a[1] + ((b[1] - a[1]) * i) / n + ((b[0] - a[0]) / l) * q]; }); });
  const enPoli = (r: P2[], x: number, z: number) => { let o = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) o = !o; return o; };

  // ---- naturaleza ----
  /** Canto irregular de veinte caras. */
  const roca = (x: number, y: number, z: number, r: number, c: string, alto = 0.75) => m.con(MAT.piedra, () => { const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v, k): V3 => { const e = (r / 1.9) * (0.75 + 0.5 * azar(x * 17 + z * 5 + k)), g = azar(x + z) * 6.28; return [x + (v[0] * Math.cos(g) - v[2] * Math.sin(g)) * e * 1.15, y + v[1] * e * alto, z + (v[0] * Math.sin(g) + v[2] * Math.cos(g)) * e]; });
    for (const [a, b, q] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) { const n: V3 = [(V[a][0] + V[b][0] + V[q][0]) / 3 - x, (V[a][1] + V[b][1] + V[q][1]) / 3 - y, (V[a][2] + V[b][2] + V[q][2]) / 3 - z]; m.tri(V[a], V[b], V[q], matiz(c, azar(a * 7 + b + x), 0.12), n); } });
  /** Mata de monte: hojas sobre un volumen irregular pegado al suelo. */
  const mata = (x: number, z: number, r: number, h: number, t: string[], n = 190) => m.con(MAT.hoja, () => { const y = suelo(x, z); hojas(m, Math.round(n * r), x * 13 + z * 7, 0.24, t, (a, b) => { const g = a * 6.283, s = Math.pow(b, 0.6), k = Math.sqrt(Math.max(0, 1 - s * s)) * 0.9 + 0.1, e = 0.8 + 0.35 * azar(Math.floor(a * 7) + x); return { p: [x + Math.cos(g) * k * r * e, y + s * h * e, z + Math.sin(g) * k * r * e], n: [Math.cos(g) * k, s + 0.2, Math.sin(g) * k] }; }); });
  /** Hierba alta y juncos: briznas en abanico. */
  const junco = (x: number, z: number, h: number, c: string, y = suelo(x, z)) => m.con(MAT.hoja, () => { for (let k = 0; k < 7; k++) { const a = azar(x * 9 + k) * 6.283, d = 0.1 + 0.28 * azar(z * 5 + k), e = h * (0.6 + 0.6 * azar(k + x + z)), w = 0.022; m.tri([x - Math.sin(a) * w, y - 0.05, z + Math.cos(a) * w], [x + Math.sin(a) * w, y - 0.05, z - Math.cos(a) * w], [x + Math.cos(a) * d, y + e, z + Math.sin(a) * d], matiz(c, azar(k * 3 + x), 0.18), [Math.cos(a), 0.6, Math.sin(a)]); } });
  /** Abeto: faldas de ramas caídas en pisos. */
  const abeto = (x: number, z: number, h: number, r: number) => { const y = suelo(x, z); m.con(MAT.madera, () => poste(m, x, z, y - 0.3, y + h * 0.9, 0.36, '#57443a')); m.con(MAT.hoja, () => hojas(m, 4200, x * 3 + z, 0.31, ['#27402c', '#2f4c33', '#22382a', '#38573a'], (a, b) => { const p = Math.floor(b * 13) / 13, f = (b * 13) % 1, g = a * 6.283, q = r * Math.pow(1 - p, 0.85) * (0.35 + 0.65 * f) * (0.85 + 0.3 * azar(Math.floor(a * 9) + p * 50)) + 0.1; return { p: [x + Math.cos(g) * q, y + 1.6 + (h - 1.6) * p + (1 - f) * 0.55, z + Math.sin(g) * q], n: [Math.cos(g), -0.12, Math.sin(g)] }; })); segs.push([x - 0.25, z, x + 0.25, z], [x, z - 0.25, x, z + 0.25]); };
  /** Cedro azul: ramas sueltas en pisos, con aire entre ellas y la guía al descubierto. */
  const cedro = (x: number, z: number, h: number, r: number) => { const y = suelo(x, z), T = ['#5d7f7c', '#6f918c', '#4d6c6a', '#84a29b'], N = 46; m.con(MAT.madera, () => poste(m, x, z, y - 0.3, y + h, 0.2, '#5a4d45'));
    for (let k = 0; k < N; k++) { const p = k / N, a = k * 2.4 + azar(k + x) * 0.7, l = Math.max(0.25, r * Math.pow(1 - p, 0.8) * (0.7 + 0.45 * azar(k * 3 + z))), b = y + 1.4 + (h - 1.7) * p, cs = Math.cos(a), sn = Math.sin(a), e = (t: number, v: number, u: number): V3 => [x + cs * l * t - sn * v, b + l * (0.28 * t - 0.36 * t * t) + u, z + sn * l * t + cs * v];
      m.con(MAT.madera, () => { m.quad(e(0, -0.03, 0), e(0, 0.03, 0), e(0.95, 0.01, 0), e(0.95, -0.01, 0), '#5a4d45', ARRIBA); m.quad(e(0, 0, -0.03), e(0, 0, 0.03), e(0.95, 0, 0.01), e(0.95, 0, -0.01), '#5a4d45', [-sn, 0, cs]); });
      m.con(MAT.hoja, () => hojas(m, Math.round(26 + l * 34), k * 7 + x, 0.2, T, (c, d) => { const t = 0.12 + 0.88 * c, w = (d - 0.5) * 0.7 * l * (1.05 - t); return { p: e(t, w, -0.06 - Math.abs(w) * 0.22 + 0.1 * azar(c * 99 + d)), n: [cs * 0.3, 1, sn * 0.3] }; })); }
    segs.push([x - 0.2, z, x + 0.2, z], [x, z - 0.2, x, z + 0.2]); };
  const caja3 = (x: number, z: number, a: number, b: number, y0: number, y1: number, c: string, mat: number, giro = 0) => { const u: P2 = [Math.cos(giro), Math.sin(giro)], P = frente([x - u[0] * a / 2, z - u[1] * a / 2], [x + u[0] * a / 2, z + u[1] * a / 2]); caja(P, 0, a, y0, y1, -b / 2, b / 2, c, mat); };
  const choca = (x: number, z: number, r: number) => segs.push([x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]);
  /** Árbol grande: tronco, ramas maestras y copa de hojas sueltas. */
  const grande = (x: number, z: number, h: number, r: number, base: number, t: string[], corteza: string, n = 3600, plana = 1, hoja = 0.3) => { const y = suelo(x, z), cy = y + (h + base) / 2, ry = ((h - base) / 2) * plana;
    m.con(MAT.madera, () => { poste(m, x, z, y - 0.3, y + base + 0.8, 0.42, corteza); for (let k = 0; k < 6; k++) { const a = k * 1.05 + azar(x + k), q = r * 0.55, p0: V3 = [x, y + base * 0.8, z], p1: V3 = [x + Math.cos(a) * q, cy + ry * 0.3 * azar(k + z), z + Math.sin(a) * q], w = 0.09; for (const [ex, ez] of [[-Math.sin(a), Math.cos(a)], [Math.sin(a), -Math.cos(a)]]) m.quad([p0[0] - ex * w, p0[1], p0[2] - ez * w], [p0[0] + ex * w, p0[1], p0[2] + ez * w], [p1[0] + ex * w * 0.4, p1[1], p1[2] + ez * w * 0.4], [p1[0] - ex * w * 0.4, p1[1], p1[2] - ez * w * 0.4], corteza, [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3]); } });
    m.con(MAT.hoja, () => hojas(m, n, x * 3 + z, hoja, t, (a, b) => { const g = a * 6.283 * 7, v = 1 - 2 * b, s = Math.sqrt(Math.max(0, 1 - v * v)), e = (0.72 + 0.3 * azar(Math.floor(a * 23) + Math.floor(b * 9) * 31 + x)) * (0.78 + 0.22 * azar(a * 999)); return { p: [x + Math.cos(g) * s * r * e, cy + v * ry * e, z + Math.sin(g) * s * r * e], n: [Math.cos(g) * s, v + 0.25, Math.sin(g) * s] }; }));
    choca(x, z, 0.28); };
  /** Muro de mampostería con albardilla, a cota de coronación dada. */
  const cerca = (l: P2[], alto: (x: number, z: number) => number, g: number, c: string, rem: string) => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], P = frente(a, b), n = Math.max(1, Math.round(P.L / 1.1)); segs.push([...a, ...b]);
    for (let i = 0; i < n; i++) { const s0 = (P.L * i) / n, s1 = (P.L * (i + 1)) / n, cima = (s: number) => { const p = P.en(s, 0, 0); return alto(p[0], p[2]); }, [x, , z] = P.en((s0 + s1) / 2, 0, 0), ya = cima(s0), yb = cima(s1), y1 = Math.min(ya, yb), y0 = Math.min(suelo(x, z), y1) - 2.4;
      m.con(MAT.piedra, () => { for (const v of [1, -1]) { m.marco = { ox: a[0], oz: a[1], ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; m.quad(P.en(s0, y0, (v * g) / 2), P.en(s1, y0, (v * g) / 2), P.en(s1, yb, (v * g) / 2), P.en(s0, ya, (v * g) / 2), c, [P.nx * v, 0, P.nz * v]); } m.marco = null; { const e = g / 2 + 0.01, c_ = matiz(rem, azar(i * 7 + a[0]), 0.1).getStyle(), q = (s: number, h: number, d: number) => P.en(s ? s1 - 0.008 : s0 + 0.008, (s ? yb : ya) + h, d); m.quad(q(0, 0.12, -e), q(1, 0.12, -e), q(1, 0.12, e), q(0, 0.12, e), c_, ARRIBA); m.quad(q(0, 0, -e), q(1, 0, -e), q(1, 0, e), q(0, 0, e), c_, [0, -1, 0]); for (const v of [1, -1]) { m.quad(q(0, 0, e * v), q(1, 0, e * v), q(1, 0.12, e * v), q(0, 0.12, e * v), c_, [P.nx * v, 0, P.nz * v]); const k_ = v > 0 ? 1 : 0; m.quad(q(k_, 0, -e), q(k_, 0, e), q(k_, 0.12, e), q(k_, 0.12, -e), c_, [P.ux * v, 0, P.uz * v]); } } if (i === 0 || i === n - 1) { P.caja(m, i ? s1 - 0.05 : 0, i ? s1 : 0.05, y0, y1, -g / 2, g / 2, c); } }); } } };

  // ==================== atrio de la iglesia ====================
  firme(ATRIO, 0.02, MAT.tierra, '#a98f72', 2); firme([[-48.6, -9.2], [-29.4, -11.4], [-29.2, -6.4], [-48.4, -5.4]], 0.05, MAT.hormigon, '#a99b8a', 2);
  { const sube = (x: number) => cotaAtrio(x) + 1.15, l: P2[] = [[-48.5, -3.3], [-48.5, -1.2]]; const c: P2[] = [[-46.9, 2.2], [-46.4, 3.3], [-45.7, 4], [-44.8, 4.1]]; cerca([...l, ...c, [-37, 2.05], [-28.9, 0], [-29.1, -6]], (x) => sube(x), 0.5, '#a07c66', '#9a8a78'); }
  firme([[-49.6, -9.9], [-49.6, -3.3], [-48.5, -3.3], [-48.5, -9.9]], 0.05, MAT.piedra, '#8d7a60', 1.2); // descansillo
  // escalinata: huella de losa con el canto claro, en ochavo hasta el quiebro del muro
  for (let k = 0; k < 5; k++) { const y = cotaAtrio(-49.6) - k * TABICA_ATRIO, D = (k + 1) * HUELLA_ATRIO, c = matiz('#8d7a60', azar(k * 3), 0.08), li = (e: number): P2[] => (e <= 0 ? [[-49.6, -9.9], [-49.6, -3.3], [-49.6, -3.3], [-48.5, -3.3]] : [[-49.6 - e, -9.9], [-49.6 - e, -3.3 + e * 0.4142], [-49.6 - e * 0.4142, -3.3 + e], [-48.5, -3.3 + e]]), A = li(k * HUELLA_ATRIO), B = li(D - 0.07), C = li(D), en = (p: P2, h: number): V3 => [p[0], h, p[1]];
    m.con(MAT.piedra, () => { for (let i = 0; i < 3; i++) { const u: P2 = [C[i + 1][0] - C[i][0], C[i + 1][1] - C[i][1]], n: V3 = [-u[1], 0, u[0]]; m.quad(en(A[i], y), en(A[i + 1], y), en(B[i + 1], y), en(B[i], y), c, ARRIBA); m.quad(en(B[i], y), en(B[i + 1], y), en(C[i + 1], y - 0.008), en(C[i], y - 0.008), '#a89c88', ARRIBA); m.quad(en(C[i], y - 0.008), en(C[i + 1], y - 0.008), en(C[i + 1], y - 1.4), en(C[i], y - 1.4), '#978871', n); } }); }
  // El castaño, el cedro azul y el árbol de copa ancha van con el resto del arbolado: arboleda.ts.
  // rótulo de la placa de la puerta
  { const { izq, der, y } = PLACA_PARROQUIA, P = frente(izq, der), G = '#f1e6da', d = 0.054; m.con(MAT.plastico, () => { for (const [a, b, c, e] of [[0.012, P.L - 0.012, 0.012, 0.017], [0.012, P.L - 0.012, 0.283, 0.288], [0.012, 0.017, 0.012, 0.288], [P.L - 0.017, P.L - 0.012, 0.012, 0.288]]) P.plano(m, a, b, y + c, y + e, d, G); }); texto(P, 'PARROQUIA DE', P.L / 2, y + 0.205, 0.034, d, G); texto(P, 'NUESTRA SRA.', P.L / 2, y + 0.13, 0.034, d, G); texto(P, 'DE LA BLANCA', P.L / 2, y + 0.055, 0.034, d, G); }

  // ==================== plaza Mayor ====================
  {
    // La mancha larga del arco hacia el Centro Social va pintada en el propio hormigón (aparejo.ts, manchaPlaza).
    sueloPlaza(m, suelo, cinta, choca);
    // tapas: la primera, con su cerco de hormigón claro
    { const [x, z] = [-90.1, -68.7]; m.con(MAT.hormigon, () => { for (let k = 0; k < 24; k++) { const v = (t: number, r: number): V3 => { const a = (t / 24) * 6.2832, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; return [X, suelo(X, Z) + 0.181, Z]; }; m.quad(v(k, 0.3), v(k + 1, 0.3), v(k + 1, 0.56), v(k, 0.56), '#c3b8a6', ARRIBA); } }); tapa(x, z); }
    tapa(-89, -67.1); tapa(-100, -64); }
  // ==================== ante Colmenas 54 (Street View de abril de 2024, medio metro de error) ====================
  { const grieta = (l: P2[], w: number, sem: number) => { const q = parte(l, 0.35).map(({ p, u }, k): P2 => { const o = (azar(k * 7 + sem) - 0.5) * 0.14; return [p[0] - u[1] * o, p[1] + u[0] * o]; }); cinta(q, w, 0.178, MAT.asfalto, '#454344', 0.6, 0.12); };
    grieta([[-23.8, -178.8], [-26.6, -179.4], [-29.1, -179.5]], 0.03, 5); grieta([[-26.9, -179.4], [-27.5, -178.7]], 0.022, 13); grieta([[-28.9, -174.4], [-29.4, -177.1]], 0.024, 29);
    for (const [x, z] of [[-24.0, -180.2], [-24.95, -180.1]]) { m.con(MAT.hormigon, () => { for (let k = 0; k < 24; k++) { const v = (t: number, r: number): V3 => { const a = (t / 24) * 6.2832, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; return [X, suelo(X, Z) + 0.181, Z]; }; m.quad(v(k, 0.3), v(k + 1, 0.3), v(k + 1, 0.45), v(k, 0.45), '#a9a39a', ARRIBA); } }); tapa(x, z); }
    // Mazo trenzado que llega de la esquina del alero de Colmenas 37 a la caja de la fachada.
    const y = suelo(-20.85, -181.2) + 4.45; cable([-24.75, suelo(-24.2, -182.4) + 6.3, -182.75], [-20.4, y, -182.4], 0.18, 0.022); }
  // El hormigón de la plaza y el asfalto del cruce salen de scripts/firmes.json (calles.ts).
  // acera del Ayuntamiento, con bordillo de piedra
  // El asfalto del pasadizo corta la acera y se junta a ras con el hormigón de la plaza, con el borde limpio (Street View, 2024).
  { const G = (s: number, v: number): P2 => [-93.1 + 0.4856 * s - 0.8742 * v, -79.3 + 0.8742 * s + 0.4856 * v], co = '#a89d8f', bo = '#7b7d80', FIN = 30.3, GR = (s: number) => -1.5 + (s - 21.67) * 0.0988; // GR: pie de las gradas
    acera([G(-0.03, 1.7), G(8.75, 1.7)], [G(-0.03, 0.07), G(9.2, 0.07)], co, MAT.hormigon, bo, true); acera([G(13.15, 1.7), G(FIN, 1.7)], [G(12.85, 0.07), G(20.68, 0.07), G(20.72, -0.9), G(21.75, -1.47), G(FIN, GR(FIN))], co, MAT.hormigon, bo, true);
    // La acera pasa la esquina y sigue recta ante las gradas hasta el asfalto de la calle Real, donde baja a ras (fotos de 2015; largo del rebaje estimado).
    { const N = 6, r = (k: number, v: number, h = 0): V3 => { const s = FIN + (1.5 * k) / N, [x, z] = G(s, v < 0 ? GR(s) : v); return [x, suelo(x, z) + 0.17 + 0.136 * (1 - k / N) + 0.008 + h, z]; }, [ox, oz] = [-0.8742, 0.4856];
      for (let k = 0; k < N; k++) { m.con(MAT.hormigon, () => { for (const [a, b] of [[-1, 0.2], [0.2, 0.95], [0.95, 1.7]]) m.quad(r(k, a), r(k + 1, a), r(k + 1, b), r(k, b), co, ARRIBA); }); m.con(MAT.piedra, () => { m.quad(r(k, 1.7), r(k + 1, 1.7), r(k + 1, 1.87), r(k, 1.87), bo, ARRIBA); m.quad(r(k, 1.87, -0.4), r(k + 1, 1.87, -0.4), r(k + 1, 1.87), r(k, 1.87), bo, [ox, 0, oz]); }); } }
    const lengua: P2[] = [[9.37, 0.05], [9.2, 0.07], [8.74, 1.7], [8.74, 1.9], [13.16, 1.9], [13.16, 1.7], [12.85, 0.07], [12.67, 0.05]];
    firme(lengua.map(([s, v]) => G(s, v)), 0.19, MAT.asfalto, '#5d5651', 1.2, () => true);
    // canto de la capa de asfalto, para que no se vea el aire por debajo
    m.con(MAT.asfalto, () => { for (let k = 0; k < 6; k++) { const e = (i: number, v: number, h: number): V3 => { const [x, z] = G(8.74 + (4.42 * i) / 6, v); return [x, suelo(x, z) + h, z]; }; m.quad(e(k, 1.9, 0.19), e(k + 1, 1.9, 0.19), e(k + 1, 1.93, 0.166), e(k, 1.93, 0.166), '#5d5651', ARRIBA); } }); }
  // acera estrecha con bordillo ante Real 15 y 17 (Street View de abril de 2024 y foto del Catastro; ancho aproximado)
  // acera con bordillo ante Real 13 (Street View de abril de 2024; ancho aproximado)
  acera([[-18.6, -64.05], [-6.6, -68.1]], [[-18.85, -64.83], [-6.95, -68.9]], '#aaa295', MAT.hormigon, '#978f83');
  acera([[1.45, -70.8], [11.2, -73.05], [21.85, -75.45]], [[1.25, -71.65], [11, -73.95], [21.65, -76.35]], '#a39b8f', MAT.hormigon, '#8f887d');
  // suelo de asfalto del pasadizo del Ayuntamiento, de pared a pared (foto de 2015)
  { const G = (s: number, v: number): P2 => [-93.1 + 0.4856 * s - 0.8742 * v, -79.3 + 0.8742 * s + 0.4856 * v]; firme([G(9.37, 0.05), G(12.67, 0.05), G(12.67, -7.45), G(9.37, -7.45)], 0.19, MAT.asfalto, '#5d5651', 1.2); }
  choca(-93.1 + 0.4856 * 1.8 - 0.8742 * 0.62, -79.3 + 0.8742 * 1.8 + 0.4856 * 0.62, 0.2); // papelera de ayuntamiento.ts
  // rótulo del Ayuntamiento, sobre el arco
  { const P = frente([-93.1, -79.3], [-83.1, -61.3]), y = suelo(-82.7 - 4.9, -69.7) + 0.05; for (const [a, b] of [[0, 0], [0.012, 0], [0, 0.012], [0.012, 0.012]]) texto(P, 'AYUNTAMIENTO', 10.98 + a, y + 3.46 + b, 0.32, 0.02, '#4a2b27', true, 3.2);
    // Dintel por dentro del pasadizo: tapa el revés de las letras, que se leían en espejo desde atrás.
    m.con(MAT.enfoscado, () => P.plano(m, 9.4, 12.64, y + 3.27, y + 3.94, -0.12, '#c3a08c')); }
  // rótulos, luminoso y bases de sombrilla del Centro Social: centrosocial.ts y plazadetalle.ts
  // plataforma con gradas junto al costado de Real 1: tres alturas y, pegado a la casa, un banco corrido (Street View, 2024; medidas estimadas)
  { const P = frente([-78.7, -62.2], [-74.5, -52.5]); caja(P, 0.3, P.L - 0.1, COTA_GRADA, COTA_GRADA + 0.4, 0, 0.42, '#a0968a', MAT.hormigon);
    // Cada altura es un macizo horizontal, con su frente a plomo, el canto gastado y los dos extremos cerrados hasta el suelo.
    for (let k = 0; k < 3; k++) { const y = COTA_GRADA - k * 0.18, d0 = k ? 1.7 + 0.5 * (k - 1) - 0.06 : 0, d1 = 1.7 + 0.5 * k, c = matiz('#aaa092', azar(k), 0.05).getStyle(), e = 0.025; caja(P, 0, P.L + 0.02, y - 1.6, y - e, d0, d1, c, MAT.hormigon); caja(P, 0, P.L + 0.02, y - e, y, d0, d1 - e, c, MAT.hormigon); m.con(MAT.hormigon, () => m.quad(P.en(0, y - e, d1), P.en(P.L + 0.02, y - e, d1), P.en(P.L + 0.02, y, d1 - e), P.en(0, y, d1 - e), '#bdb4a6', [P.nx, 1, P.nz])); } }
  // solar junto a la calle del Castillo: el borde de tierra lo remata la lámina de calles.ts, en curva y sin picos
  // Soledad 10: murete con pilares, dos barras granates por tramo y cancela (Catastro y Street View de abril de 2024; trazado, en la foto aérea)
  { const T: [P2, P2, number][] = [[[-31.6, 33.5], [-32.5, 31.55], 2], [[-33.25, 30.55], [-37.1, 25.2], 3]], CR = '#cdb489', GT = '#7e2f2c', pilar = 0.13;
    for (const [a, b, n] of T) { const P = frente(a, b), t = P.L / n, y = (q: number) => { const [x, , z] = P.en(q, 0, 0); return suelo(x, z) + 0.17; }; segs.push([...a, ...b]);
      m.con(MAT.enfoscado, () => { for (let k = 0; k <= n; k++) { const q = Math.max(pilar, Math.min(P.L - pilar, k * t)), h = y(q); P.caja(m, q - pilar, q + pilar, h - 0.5, h + 0.9, -0.13, 0.13, CR); if (k < n) { const c = (k + 0.5) * t; P.caja(m, k * t + 0.1, (k + 1) * t - 0.1, y(c) - 0.5, y(c) + 0.48, -0.1, 0.1, CR); } } });
      m.con(MAT.metal, () => { for (let k = 0; k < n; k++) { const c = y((k + 0.5) * t); for (const h of [0.62, 0.78]) P.caja(m, k * t + 0.1, (k + 1) * t - 0.1, c + h - 0.02, c + h + 0.02, -0.02, 0.02, GT); } }); }
    const P = frente(T[0][1], T[1][0]), h = suelo(-32.9, 31.05) + 0.17; segs.push([...T[0][1], ...T[1][0]]);
    m.con(MAT.metal, () => { for (const q of [0.05, 0.92]) P.caja(m, 0.03, P.L - 0.03, h + q, h + q + 0.035, -0.018, 0.018, GT); const n = 9; for (let k = 0; k <= n; k++) { const q = 0.045 + ((P.L - 0.09) * k) / n; P.caja(m, q - 0.011, q + 0.011, h + 0.05, h + 0.95, -0.011, 0.011, GT); } }); }
  // fuente: cuerpo de piedra irregular con juntas en relieve, pilón y caños en un patio hundido, murete de hormigón y barandilla azul
  const fuente = () => {
    const G = suelo(-96.5, -52) + 0.17, B = G - PATIO.hondo, COR = G + 0.28, H = '#a69c8c', HO = '#8d8577', VE = '#2f62b8', x0 = PATIO.x1, zc = -52, J = '#b3a78f';
    const PIEDRAS = ['#b09a78', '#bba786', '#a68a63', '#b5a283', '#c0ad8b', '#8d6656', '#ae9068', '#b9a585', '#aa8f6a', '#b8a27d'];
    // solera y escalones que bajan desde la plaza
    m.con(MAT.hormigon, () => m.quad([PATIO.x0, B, PATIO.zp], [x0, B, PATIO.zp], [x0, B, PATIO.z1], [PATIO.x0, B, PATIO.z1], '#b2a794', ARRIBA));
    // El primer escalón queda a ras de la plaza y se mete bajo el pavimento: más alto, asomaba una lámina rota en la entrada.
    const YE = suelo(-99.15, PATIO.z0 - 0.4) + 0.166; caja3((PATIO.x0 + x0) / 2, PATIO.z0 - 0.35, x0 - PATIO.x0, 0.7, B - 0.3, YE, H, MAT.hormigon);
    for (let k = 0; k < PATIO.n; k++) { const e = (PATIO.zp - PATIO.z0) / PATIO.n, y1 = k ? G - (PATIO.hondo * k) / PATIO.n : YE; caja3((PATIO.x0 + x0) / 2, PATIO.z0 + e * (k + 0.5), x0 - PATIO.x0, e, B - 0.3, y1, k % 2 ? H : '#9c9282', MAT.hormigon); }
    // murete de hormigón con su albardilla
    const murete = (a: P2, b: P2) => { const P = frente(a, b); m.con(MAT.hormigon, () => { P.caja(m, 0, P.L, B - 0.3, COR - 0.05, -0.19, 0.19, HO); P.caja(m, -0.02, P.L + 0.02, COR - 0.05, COR, -0.23, 0.23, H); }); segs.push([...a, ...b]); };
    murete([x0 + 0.02, PATIO.z0], [x0 + 0.02, zc - 1.62]); murete([x0 + 0.02, zc + 1.62], [x0 + 0.02, PATIO.z1 + 0.19]); murete([x0 - 0.18, PATIO.z1], [PATIO.x0, PATIO.z1]);
    // barandilla azul de tres tubos
    const tubos = (a: P2, b: P2) => { const P = frente(a, b), n = Math.max(1, Math.round(P.L / 1.7)); m.con(MAT.metal, () => { for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; P.caja(m, s - 0.022, s + 0.022, COR - 0.02, COR + 0.92, -0.022, 0.022, VE); } for (const h of [0.28, 0.6, 0.9]) P.caja(m, 0, P.L, COR + h, COR + h + 0.042, -0.021, 0.021, VE); }); };
    tubos([x0 + 0.02, PATIO.z0 + 0.1], [x0 + 0.02, zc - 1.8]); tubos([x0 + 0.02, zc + 1.8], [x0 + 0.02, PATIO.z1]); tubos([x0 + 0.02, PATIO.z1], [PATIO.x0 + 0.05, PATIO.z1]);
    // plataforma baja delante, con un tramo del canto pintado de rojo apagado
    { const q: P2[] = [[-97.4, -57], [-94.6, -57], [-94.6, -54.6], [-97.4, -54.6]], y = G + 0.02, v = (p: P2): V3 => [p[0], y + 0.1, p[1]];
      m.con(MAT.hormigon, () => { m.quad(v(q[0]), v(q[1]), v(q[2]), v(q[3]), '#b5a48f', ARRIBA); q.forEach((a, k) => { const P = frente(q[(k + 1) % 4], a); P.caja(m, 0, P.L, y - 0.6, y + 0.1, -0.12, 0.01, k === 0 ? '#9c6a55' : '#a1968a'); }); }); }
    // basamento con losa de remate; d crece hacia el patio
    const W = frente([x0 - 0.36, zc - 1.62], [x0 - 0.36, zc + 1.62]), oe = W.nx < 0 ? 1 : -1;
    const bs = (s0: number, s1: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number) => m.con(mat, () => W.caja(m, s0, s1, y0, y1, oe > 0 ? d0 : -d1, oe > 0 ? d1 : -d0, c));
    bs(0, 3.24, B - 0.3, COR - 0.1, -0.98, 0, '#a58a6d', MAT.piedra);
    for (let f = 0; f < 2; f++) for (let k = 0; k < 4; k++) { const e = f ? 0.4 : 0, a = Math.max(0.01, k * 0.95 - e), b = Math.min(3.23, (k + 1) * 0.95 - e - 0.03); bs(a, b, B + 0.02 + f * 0.56, B + 0.55 + f * 0.55, 0, 0.02, ['#ad9071', '#9c7f63', '#b69a7b', '#a4876b'][(k + f * 2) % 4], MAT.piedra); }
    bs(-0.05, 3.29, COR - 0.1, COR + 0.02, -1.05, 0.07, H, MAT.hormigon);
    // pilón de hormigón con agua y cinco caños
    { const a = 0.1, b = 3.14, w = 0.98, g = 0.17, h = 0.44;
      for (const [s0, s1, d0, d1] of [[a, b, w - g, w], [a, a + g, 0, w], [b - g, b, 0, w]]) bs(s0, s1, B - 0.1, B + h, d0, d1, H, MAT.hormigon);
      const q = (s: number, d: number): V3 => W.en(s, B + 0.3, d * oe); m.con(MAT.agua, () => m.quad(q(a + g, 0), q(b - g, 0), q(b - g, w - g), q(a + g, w - g), '#6f8574', ARRIBA));
      for (let k = 0; k < 5; k++) { const s = 0.42 + k * 0.6; bs(s - 0.045, s + 0.045, B + 0.6, B + 0.69, 0.02, 0.05, '#6d5a42', MAT.metal); bs(s - 0.02, s + 0.02, B + 0.625, B + 0.665, 0.03, 0.2, '#8a6a43', MAT.metal);
        const p = (t: number, v: number): V3 => W.en(s + v, B + 0.63 - 0.34 * t * t, (0.2 + 0.2 * t) * oe);
        m.con(MAT.agua, () => { for (let i = 0; i < 5; i++) for (const v of [1, -1]) m.quad(p(i / 5, -0.014), p(i / 5, 0.014), p((i + 1) / 5, 0.014), p((i + 1) / 5, -0.014), '#cfe0e2', [W.nx * oe * v, 0.6 * v, W.nz * oe * v]); }); }
      // losa inclinada junto al pilón, por el lado de los escalones
      m.con(MAT.hormigon, () => { const z0 = zc - 2.5, z1 = zc - 1.56, xa = x0 - 0.17, xb = x0 - 1.32, A: V3 = [xa, B + 0.36, z0], C: V3 = [xb, B + 0.2, z0], D: V3 = [xb, B + 0.2, z1], E: V3 = [xa, B + 0.36, z1], f = (v: V3): V3 => [v[0], B - 0.05, v[2]]; m.quad(A, C, D, E, H, ARRIBA); m.quad(f(A), f(C), C, A, HO, [0, 0, -1]); m.quad(f(C), f(D), D, C, HO, [-1, 0, 0]); });
      segs.push([x0, zc - 2.5, x0 - 1.32, zc - 2.5], [x0 - 1.32, zc - 2.5, x0 - 1.32, zc - 1.5]); }
    // cuerpo: perfil acampanado de dos tramos (media anchura según la altura)
    const PERFIL: P2[][] = [[[1.45, 0], [1.44, 0.3], [1.36, 0.55], [1.2, 0.78], [1.02, 0.98], [0.87, 1.18], [0.77, 1.36], [0.73, 1.5]], [[0.66, 1.5], [0.655, 1.9], [0.3, 2.28]]], Y0 = COR + 0.02, xm = x0 + 0.13;
    /** Recorta un polígono con el semiplano a·x + b·y <= k. */
    const rec = (q: P2[], a: number, b: number, k: number) => { const o: P2[] = []; q.forEach((p, i) => { const n = q[(i + 1) % q.length], f0 = a * p[0] + b * p[1] - k, f1 = a * n[0] + b * n[1] - k; if (f0 <= 0) o.push(p); if (f0 * f1 < 0) { const s = f0 / (f0 - f1); o.push([p[0] + (n[0] - p[0]) * s, p[1] + (n[1] - p[1]) * s]); } }); return o; };
    PERFIL.forEach((pf, tr) => {
      const gr = tr ? 0.33 : 0.4, base = pf[0][1], top = pf[pf.length - 1][1], con: P2[] = [...pf, ...[...pf].reverse().map(([w, h]): P2 => [-w, h])], v = (z: number, h: number, l: number): V3 => [xm + l, Y0 + h, zc + z];
      m.con(MAT.hormigon, () => { for (let k = 0; k + 1 < pf.length; k++) for (const g of [1, -1]) { const [w0, h0] = pf[k], [w1, h1] = pf[k + 1]; m.quad(v(w0 * g, h0, -gr), v(w0 * g, h0, gr), v(w1 * g, h1, gr), v(w1 * g, h1, -gr), k % 2 ? '#8b8375' : '#958c7c', [0, w0 - w1, g * (h1 - h0)]); } const wt = pf[pf.length - 1][0]; m.quad(v(-wt, top, -gr), v(wt, top, -gr), v(wt, top, gr), v(-wt, top, gr), '#8b8375', ARRIBA); });
      // piedras irregulares: celdas de Voronoi recortadas por el perfil, con junta de mortero en relieve
      const med = (h: number) => { for (let k = 0; k + 1 < pf.length; k++) if (h <= pf[k + 1][1]) return pf[k][0] + ((pf[k + 1][0] - pf[k][0]) * (h - pf[k][1])) / (pf[k + 1][1] - pf[k][1]); return pf[pf.length - 1][0]; }, borde = tr ? 0.04 : 0.13;
      for (const g of [1, -1]) {
        const L_ = g * gr, sem: P2[] = [], paso = tr ? 0.36 : 0.44, N: V3 = [g, 0, 0], pt = (p: P2, e: number): V3 => v(p[0], p[1], L_ + g * e);
        for (let h = base + 0.12, c = 0; h < top; h += paso * 0.82, c++) for (let z = -1.6 + (c % 2) * paso * 0.5; z < 1.6; z += paso) { const n = c * 31 + z * 17 + g * 5 + tr * 3, q: P2 = [z + (azar(n) - 0.5) * paso * 0.75, h + (azar(n + 9) - 0.5) * paso * 0.6]; if (Math.abs(q[0]) < med(Math.max(base, Math.min(top, q[1]))) + 0.1) sem.push(q); }
        m.con(MAT.hormigon, () => { for (const [i, j, k] of ShapeUtils.triangulateShape(con.map((q) => new Vector2(...q)), [])) m.tri(v(...con[i], L_), v(...con[j], L_), v(...con[k], L_), J, N); });
        const corte = (q: P2[], i: number, o: P2, menos: number) => { const s = sem[i], a = o[0] - s[0], b = o[1] - s[1], l = Math.hypot(a, b); return l > 1.4 ? q : rec(q, a / l, b / l, (a * (o[0] + s[0]) + b * (o[1] + s[1])) / 2 / l - menos); };
        // tramos de altura: en cada uno el contorno es un trapecio
        for (let k = 0; k + 1 < pf.length; k++) {
          const [w0, h0] = pf[k], [w1, h1] = pf[k + 1], a0 = k === 0 && !tr ? h0 + 0.02 : h0, a1 = k === pf.length - 2 ? h1 - 0.03 : h1, tz: P2[] = [[borde - w0, a0], [w0 - borde, a0], [w1 - borde, a1], [borde - w1, a1]];
          sem.forEach((_s, i) => {
            let q = tz; sem.forEach((o, e) => { if (e !== i && q.length > 2) q = corte(q, i, o, 0.021); });
            if (q.length > 2) { const c = matiz(PIEDRAS[Math.floor(azar(i * 13 + tr * 5 + g) * PIEDRAS.length)], azar(i * 3 + g), 0.08); m.con(MAT.piedra, () => { for (let e = 1; e + 1 < q.length; e++) m.tri(pt(q[0], 0.006), pt(q[e], 0.006), pt(q[e + 1], 0.006), c, N); }); }
            for (let j = i + 1; j < sem.length; j++) {
              const s = sem[i], o = sem[j], a = o[0] - s[0], b = o[1] - s[1], l = Math.hypot(a, b); if (l > 1.1) continue;
              const nx = a / l, ny = b / l, c0 = (nx * (o[0] + s[0]) + ny * (o[1] + s[1])) / 2; let f = rec(rec(tz, nx, ny, c0 + 0.02), -nx, -ny, 0.02 - c0);
              sem.forEach((p, e) => { if (e !== i && e !== j && f.length > 2) f = corte(f, i, p, -0.012); }); if (f.length < 3) continue;
              m.con(MAT.hormigon, () => { for (let e = 1; e + 1 < f.length; e++) m.tri(pt(f[0], 0.026), pt(f[e], 0.026), pt(f[e + 1], 0.026), '#cfc5b0', N);
                f.forEach((p, e) => { const n = f[(e + 1) % f.length], d = nx * (p[0] + n[0]) / 2 + ny * (p[1] + n[1]) / 2 - c0; if (Math.abs(d) > 0.012) m.quad(pt(p, 0), pt(n, 0), pt(n, 0.026), pt(p, 0.026), '#a59a84', [0, ny * Math.sign(d), nx * Math.sign(d)]); }); });
            }
          });
        }
      }
    });
    // farol: pie de fundición y globo troncocónico transparente con tapa gris (Street View, 2024)
    { const y = Y0 + 2.28; caja3(xm, zc, 0.5, 0.5, y - 0.02, y + 0.05, '#8b8375', MAT.hormigon);
      m.con(MAT.metal, () => { for (const [h0, h1, a, b] of [[0.05, 0.12, 0.15, 0.13], [0.12, 0.34, 0.12, 0.07], [0.34, 0.4, 0.085, 0.085], [0.4, 0.78, 0.045, 0.035], [0.78, 0.82, 0.07, 0.07]]) for (let k = 0; k < 8; k++) { const p = (q: number, w: number, h: number): V3 => [xm + Math.cos((q * Math.PI) / 4) * w, y + h, zc + Math.sin((q * Math.PI) / 4) * w], md = ((k + 0.5) * Math.PI) / 4; m.quad(p(k, a, h0), p(k + 1, a, h0), p(k + 1, b, h1), p(k, b, h1), NEGRO, [Math.cos(md), 0.2, Math.sin(md)]); } });
      const an = (h0: number, h1: number, a: number, b: number, c: string, mat: number) => m.con(mat, () => { for (let k = 0; k < 16; k++) { const p = (t: number, r: number, h: number): V3 => [xm + Math.cos((t * Math.PI) / 8) * r, y + h, zc + Math.sin((t * Math.PI) / 8) * r], g = ((k + 0.5) * Math.PI) / 8; m.quad(p(k, a, h0), p(k + 1, a, h0), p(k + 1, b, h1), p(k, b, h1), c, [Math.cos(g), a > b ? 0.6 : 0, Math.sin(g)]); } });
      an(0.82, 0.86, 0.12, 0.12, NEGRO, MAT.metal); an(0.86, 1.26, 0.12, 0.2, '#dfe3e2', MAT.vidrio); an(1.26, 1.29, 0.225, 0.225, '#8d9195', MAT.metal); an(1.29, 1.38, 0.225, 0.03, '#9a9ea1', MAT.metal);
      // papelera azul colgada de la barandilla
      caja3(x0 + 0.2, zc + 2.6, 0.26, 0.34, COR + 0.3, COR + 0.82, '#2c5cae', MAT.plastico); caja3(x0 + 0.2, zc + 2.6, 0.2, 0.28, COR + 0.82, COR + 0.825, '#14181f', MAT.plastico); }
    segs.push([x0 - 1.36, zc - 1.55, x0 - 1.36, zc + 1.55], [x0 - 1.36, zc + 1.55, x0, zc + 1.62], [x0 + 0.66, zc - 1.62, x0 + 0.66, zc + 1.62], [x0, zc - 1.62, x0 + 0.66, zc - 1.62], [x0, zc + 1.62, x0 + 0.66, zc + 1.62]);
  };
  // parque infantil
  { const AZUL = '#2f63ad', MAD = '#a9794a', y = (x: number, z: number) => suelo(x, z);
    const junto = (x: number) => x > -101.2; // por el lado del patio de la fuente remata el murete, no un arcén
    firme([[-115.6, -55.5], [-100.3, -56.2], [-100.3, -47.6], [-116, -47.6]], 0.13, MAT.tierra, '#b7a386', 2, junto); firme([[-107.3, -55.4], [-100.6, -55.6], [-100.6, -47.8], [-107.3, -47.8]], 0.2, MAT.asfalto, '#35353a', 1.5, junto);
    // la plaza sigue hasta el murete del parque: va en la lámina de calles.ts (MURETE)
    const l: P2[] = [[-115.5, -55.4], [-102.2, -56]], l2: P2[] = [[-100.2, -57.6], [-100.2, -47.4], [-110, -47.4]];
    for (const t of [l, l2]) { for (let k = 0; k + 1 < t.length; k++) { const P = frente(t[k], t[k + 1]), [mx, , mz] = P.en(P.L / 2, 0, 0); caja(P, 0, P.L, y(mx, mz) - 1.6, y(mx, mz) + 0.42, -0.1, 0.1, '#a59c8e', MAT.hormigon); const n = Math.round(P.L / 1.8), b = y(mx, mz) + 0.42; m.con(MAT.metal, () => { for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; P.caja(m, s - 0.025, s + 0.025, b, b + 0.72, -0.025, 0.025, AZUL); } for (const h of [0.34, 0.7]) P.caja(m, 0, P.L, b + h, b + h + 0.045, -0.022, 0.022, AZUL); }); segs.push([...t[k], ...t[k + 1]]); } }
    // losetas de caucho: juntas cada medio metro largo
    m.con(MAT.asfalto, () => { for (let x_ = -107.3; x_ < -100.7; x_ += 1) for (let z_ = -55.4; z_ < -48; z_ += 1) { const b = y(x_, z_) + 0.203, v = (a: number, c: number): V3 => [x_ + a, y(x_ + a, z_ + c) + 0.203, z_ + c]; void b; m.quad(v(0, 0), v(0.015, 0), v(0.015, 1), v(0, 1), '#222226', ARRIBA); m.quad(v(0, 0), v(1, 0), v(1, 0.015), v(0, 0.015), '#222226', ARRIBA); } });
    // columpio de dos plazas: patas en A con travesaños blancos (sitio según la ortofoto)
    { const P = frente([-104.8, -51.9], [-101.3, -51.9]), b = y(-103, -51.9) + 0.2, W = P.L; m.con(MAT.madera, () => { P.caja(m, -0.1, W + 0.1, b + 2.2, b + 2.31, -0.055, 0.055, MAD); for (const s of [0, W]) for (const v of [-1, 1]) barra(P.en(s, b - 0.05, v * 0.85), P.en(s, b + 2.26, v * 0.03), 0.05, MAD); }); m.con(MAT.plastico, () => { for (const s of [0, W]) for (const [h0, h1, a] of [[0.7, 0.86, 0.58], [1.45, 1.75, 0.26]]) P.caja(m, s - 0.025, s + 0.025, b + h0, b + h1, -a, a, '#eceae4'); });
      for (const s of [0.95, 2.55]) { m.con(MAT.metal, () => { for (const e of [-0.22, 0.22]) { P.caja(m, s + e - 0.006, s + e + 0.006, b + 0.5, b + 2.2, -0.006, 0.006, GRIS); P.caja(m, s + e - 0.03, s + e + 0.03, b + 2.13, b + 2.2, -0.03, 0.03, '#6d7276'); } }); m.con(MAT.plastico, () => { P.caja(m, s - 0.23, s + 0.23, b + 0.46, b + 0.5, -0.09, 0.09, NEGRO); P.caja(m, s - 0.23, s + 0.23, b + 0.445, b + 0.46, -0.07, 0.07, '#3a3a3e'); }); } segs.push([-104.8, -52.75, -104.8, -51.05], [-101.3, -52.75, -101.3, -51.05]); }
    // torre con plataforma y paneles blancos, tobogán rojo a la derecha y rampa blanca a la izquierda
    { const P = frente([-106.2, -49.35], [-106.2, -50.6]), W = P.L, b = y(-106.8, -50) + 0.2, BL = '#efeee9', RO = '#c4302b', H = 1.25;
      m.con(MAT.madera, () => { for (const s of [0, W - 0.09]) for (const v of [-1.25, -0.09]) P.caja(m, s, s + 0.09, b - 0.2, b + 2.45, v, v + 0.09, MAD); for (const v of [-1.22, -0.06]) P.caja(m, 0.09, W - 0.09, b + H - 0.16, b + H - 0.05, v, v + 0.05, MAD); });
      m.con(MAT.plastico, () => { P.caja(m, 0, W, b + H - 0.05, b + H, -1.25, 0, BL); for (const v of [-1.22, -0.05]) { P.caja(m, 0.09, W - 0.09, b + H + 0.1, b + H + 0.72, v, v + 0.02, BL); P.caja(m, 0.12, W - 0.12, b + 0.3, b + 0.8, v, v + 0.02, BL); }
        // panel alto recortado, con su ojo redondo, a las dos caras
        const s0 = -0.06, s1 = W + 0.06, y0 = b + 2, y1 = b + 2.66, cs = W / 2, cy = b + 2.34, R = 0.16, N = 24; for (const z of [0.012, -0.012]) for (let k = 0; k < N; k++) { const g = (k / N) * 6.2832, h = ((k + 1) / N) * 6.2832, borde = (a: number): V3 => { const c = Math.cos(a), s = Math.sin(a), t = Math.min(c > 0 ? (s1 - cs) / c : c < 0 ? (s0 - cs) / c : 9, s > 0 ? (y1 - cy + 0.05 * Math.cos(a * 4)) / s : s < 0 ? (y0 - cy) / s : 9); return P.en(cs + c * t, cy + s * t, z); }, aro = (a: number): V3 => P.en(cs + Math.cos(a) * R, cy + Math.sin(a) * R, z); m.quad(aro(g), aro(h), borde(h), borde(g), BL, [P.nx * Math.sign(z), 0, P.nz * Math.sign(z)]); }
        // tobogán con sus costados y la salida tendida
        const F_: P2[] = [[0, H], [0.25, H - 0.03], [1.75, 0.36], [2.05, 0.27], [2.35, 0.26]], q = (k: number, e: number, v: number) => P.en(W + F_[k][0], b + F_[k][1] + e, v); for (let k = 0; k + 1 < F_.length; k++) { m.quad(q(k, 0, -0.88), q(k, 0, -0.38), q(k + 1, 0, -0.38), q(k + 1, 0, -0.88), RO, ARRIBA); m.quad(q(k, -0.03, -0.88), q(k, -0.03, -0.38), q(k + 1, -0.03, -0.38), q(k + 1, -0.03, -0.88), '#8f231f', [0, -1, 0]); for (const v of [-0.88, -0.38]) for (const g of [1, -1]) m.quad(q(k, -0.03, v), q(k + 1, -0.03, v), q(k + 1, 0.15, v), q(k, 0.15, v), '#b32a26', [P.nx * g, 0, P.nz * g]); }
        // rampa con tacos
        const r_ = (t: number, v: number, e = 0) => P.en(-1.25 * t, b + H * (1 - t) + e, v); m.quad(r_(0, -1.05), r_(0, -0.2), r_(1, -0.2), r_(1, -1.05), BL, [-P.ux, 1, -P.uz]); m.quad(r_(0, -1.05, -0.05), r_(0, -0.2, -0.05), r_(1, -0.2, -0.05), r_(1, -1.05, -0.05), '#cfcdc6', [P.ux, -1, P.uz]); for (const v of [-1.05, -0.2]) m.quad(r_(0, v, -0.05), r_(1, v, -0.05), r_(1, v), r_(0, v), '#dddbd4', [P.nx * (v > -0.5 ? 1 : -1), 0, P.nz * (v > -0.5 ? 1 : -1)]); for (let k = 1; k < 5; k++) { const o = r_(k / 5, -0.95, 0), e = r_(k / 5, -0.3, 0); barra([o[0], o[1] + 0.02, o[2]], [e[0], e[1] + 0.02, e[2]], 0.022, '#2f63ad'); } });
      m.con(MAT.metal, () => { for (const v of [-0.8, -0.46]) P.caja(m, W + 2.1, W + 2.14, b - 0.1, b + 0.25, v, v + 0.03, GRIS); });
      segs.push([-107.5, -48.1, -106.2, -48.1], [-106.2, -48.1, -106.2, -52.9], [-106.2, -52.9, -107.5, -52.9], [-107.5, -52.9, -107.5, -48.1]); }
    fuente(); }

  // ==================== frontón ====================
  { const F: P2[] = [[-35.8, 8.9], [-27.3, 5.4], [-24.5, 14.1], [-21.1, 22.3], [-30.2, 24.15], [-32.3, 20.4]]; firme([[-36, 8.8], [-32, 20.4], [-34.9, 19.2]], 0.175, MAT.hormigon, '#a0998c', 1.8, () => true); firme(F, 0.18, MAT.hormigon, '#a0998c', 1.8, () => true);
    // raya azul de falta, a 16 m del frontis (foto del Catastro)
    cinta([[-30.6, 23.6], [-22.68, 20.87]], 0.07, 0.195, MAT.enfoscado, '#4f7bb0', 1, 0.02);
    // poyo de piedra en dos tramos y barandilla azul de aspas con su roseta
    { const P = frente([-24.3, 15], [-20.9, 23.7]), b = suelo(-22.6, 19.4) + FIRME, n = 5, Z = '#2f63b0'; segs.push([-24.3, 15, -20.9, 23.7]);
      m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; caja(P, 0, P.L, b - 0.9, b + 0.62, 0, 0.55, '#a89a86', MAT.piedra); caja(P, 0, P.L, b - 0.9, b + 0.3, -0.5, 0, '#a19380', MAT.piedra); m.marco = null;
      // testeros del poyo con su propio aparejo: con el del frente, la piedra salía estirada
      for (const [u, g] of [[-0.004, -1], [P.L + 0.004, 1]]) { pano(m, P, [u, 0], [u, 0.55], b - 0.9, b + 0.565, 2, '#a89a86', [g, 0]); pano(m, P, [u, -0.5], [u, 0], b - 0.9, b + 0.245, 2, '#a19380', [g, 0]); }
      // tabica del escalón bajo por el lado de la calle: `caja` no cierra el fondo y la grada parecía volar
      pano(m, P, [0, -0.503], [P.L, -0.503], b - 0.9, b + 0.255, 2, '#a19380', [0, -1]);
      // losas de coronación, sueltas y con su junta
      for (const [h, z0, z1, n_] of [[0.62, -0.03, 0.58, 9], [0.3, -0.53, 0, 11]]) for (let k = 0; k < n_; k++) caja(P, (P.L * k) / n_ + 0.006, (P.L * (k + 1)) / n_ - 0.006, b + h - 0.05, b + h + 0.012 + 0.006 * azar(k * 3 + n_), z0 - 0.015 * azar(k), z1, matiz('#a99f8e', azar(k * 7 + n_), 0.12).getStyle(), MAT.hormigon);
      m.con(MAT.metal, () => { const y0 = b + 0.62; for (let i = 0; i <= n; i++) { const q = (P.L * i) / n; P.caja(m, q - 0.022, q + 0.022, y0, y0 + 0.95, 0.24, 0.284, Z); }
        for (const h of [0.86, 0.93]) P.caja(m, 0, P.L, y0 + h, y0 + h + 0.03, 0.245, 0.279, Z);
        for (let i = 0; i < n; i++) { const p0 = (P.L * i) / n, p1 = (P.L * (i + 1)) / n, c = (p0 + p1) / 2; for (const [h0, h1] of [[0.06, 0.86], [0.86, 0.06]]) for (const v of [1, -1]) m.quad(P.en(p0, y0 + h0 - 0.012, 0.262), P.en(p1, y0 + h1 - 0.012, 0.262), P.en(p1, y0 + h1 + 0.012, 0.262), P.en(p0, y0 + h0 + 0.012, 0.262), Z, [P.nx * v, 0, P.nz * v]); P.caja(m, c - 0.09, c + 0.09, y0 + 0.37, y0 + 0.55, 0.245, 0.28, Z); } }); }
    // franja baja del frontis, que sobresale un poco, y contrafuertes de hormigón por fuera de la pared izquierda
    { const y = suelo(-31, 9) + 0.17, P = frente([-35.8, 8.9], [-27.3, 5.4]); caja(P, 0.02, P.L - 0.02, y - 0.3, y + 0.82, 0, 0.045, '#d9b96c', MAT.enfoscado); const Q = frente([-35.8, 8.9], [-32.1, 20.2]); for (const [q, h] of [[0.3, 6], [6, 4.4], [Q.L - 0.35, 3.4]]) caja(Q, q - 0.25, q + 0.25, y - 2, y + h, 0.48, 0.95, '#96928a', MAT.hormigon); } }

  // ==================== pista deportiva ====================
  { const Q: P2[] = [[-167, -162.2], [-123.6, -163.8], [-122.8, -142.2], [-166.4, -140]], b = (x: number, z: number) => suelo(x, z); firme(Q, 0.12, MAT.hormigon, '#98948b', 2.5);
    const en = (s: number, t: number): P2 => [-164 + s * 0.9985 + t * 0.03, -142.2 - s * 0.03 - t * 0.9985], ln = (s0: number, t0: number, s1: number, t1: number, c = '#cfd3d2') => cinta([en(s0, t0), en(s1, t1)], 0.06, 0.135, MAT.enfoscado, c, 1.5, 0.03);
    // campo grande azul claro, con semicírculo ante cada canasta (radio estimado)
    { const AZ = '#8db0ca'; ln(1, 1, 39, 1, AZ); ln(39, 1, 39, 18, AZ); ln(39, 18, 1, 18, AZ); ln(1, 18, 1, 1, AZ); for (const [s, g] of [[1, 1], [39, -1]]) for (let k = 0; k < 14; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 14, c = a + Math.PI / 14; ln(s + g * Math.cos(a) * 5, 9.5 + Math.sin(a) * 5, s + g * Math.cos(c) * 5, 9.5 + Math.sin(c) * 5, AZ); } }
    // campo de tenis, medido en la ortofoto (23,7 x 11 m): perímetro, individuales, saque y red
    { const X0 = -156.5, X1 = -132.8, Z0 = -157, Z1 = -146, li = (a: P2, c: P2) => cinta([a, c], 0.055, 0.137, MAT.enfoscado, '#ddd3a6', 1.5, 0.03), zm = (Z0 + Z1) / 2; for (const z of [Z0, Z0 + 1.37, Z1 - 1.37, Z1]) li([X0, z], [X1, z]); for (const x of [X0, X1]) li([x, Z0], [x, Z1]); for (const x of [-151, -138.2]) li([x, Z0 + 1.37], [x, Z1 - 1.37]); li([-151, zm], [-138.2, zm]); }
    // malla alta con un poste cada 2,9 m: a ras al este y al sur, sobre murete al norte; solo los dos paños de la esquina sureste llevan tubo
    const lado = (p: P2, r: P2, h: number, tubo: boolean, mur: boolean) => { const P = frente(p, r), n = Math.max(1, Math.round(P.L / 2.9)), [mx, , mz] = P.en(P.L / 2, 0, 0), y0 = b(mx, mz) + 0.12, e0 = mur ? 0.3 : 0.04; segs.push([...p, ...r]); if (mur) caja(P, 0, P.L, y0 - 0.5, y0 + 0.3, -0.1, 0.1, '#a19b90', MAT.hormigon);
      m.con(MAT.metal, () => { for (let i = 0; i <= n; i++) { const s = (P.L * i) / n, q = tubo || mur ? 0 : (azar(i * 7 + p[0]) - 0.5) * 0.22; for (const v of [-0.045, 0.045]) barra(P.en(s, y0 - 0.25, v), P.en(s + q * 0.4, y0 + h, v + q), 0.022, '#8b9195'); }
        for (const e of [e0 + 0.04, h * 0.5, h - 0.04]) { const g = tubo ? 0.022 : 0.005; if (tubo || e > 1) P.caja(m, 0, P.L, y0 + e - g, y0 + e + g, -g, g, '#8b9195'); }
        const H = h - e0, f = (s: number, e: number, s2: number, e2: number) => { const a = Math.max(0, -s / (s2 - s || 1)), g = 0.006; void a; for (const v of [1, -1]) m.quad(P.en(s - g, y0 + e, 0), P.en(s + g, y0 + e, 0), P.en(s2 + g, y0 + e2, 0), P.en(s2 - g, y0 + e2, 0), '#a7acae', [P.nx * v, 0, P.nz * v]); };
        for (let s = -H; s < P.L; s += 0.42) { const a = Math.max(0, s), c = Math.min(P.L, s + H); if (c - a < 0.05) continue; f(a, e0 + a - s, c, e0 + c - s); f(a, h - (a - s), c, h - (c - s)); } }); };
    { const este = frente(Q[1], Q[2]), sur = frente(Q[2], Q[3]), q = (P: Pared, s: number): P2 => { const v = P.en(s, 0, 0); return [v[0], v[2]]; }, d0 = q(este, este.L - 5), d1 = q(este, este.L - 3.9), s1 = q(sur, 2.9);
      lado(Q[0], Q[1], 3.2, false, true); lado(Q[1], d0, 4.7, false, false); lado(d1, Q[2], 4.7, true, false); lado(Q[2], s1, 4.7, true, false); lado(s1, Q[3], 4.7, false, false); lado(Q[3], Q[0], 4.7, false, false);
      // puerta baja de malla, con marco de tubo y travesaño, entreabierta hacia fuera
      const P = frente(d0, [d0[0] + 0.95, d0[1] + 0.55]), y0 = b(...d0) + 0.14; m.con(MAT.metal, () => { for (const s of [0.02, P.L]) P.caja(m, s - 0.02, s + 0.02, y0, y0 + 2, -0.02, 0.02, '#8b9195'); for (const e of [0.03, 1, 1.98]) P.caja(m, 0, P.L, y0 + e - 0.02, y0 + e + 0.02, -0.02, 0.02, '#8b9195'); for (let s = 0.12; s < P.L; s += 0.12) P.caja(m, s - 0.003, s + 0.003, y0, y0 + 2, -0.003, 0.003, '#a7acae'); for (let e = 0.12; e < 2; e += 0.12) P.caja(m, 0, P.L, y0 + e - 0.003, y0 + e + 0.003, -0.003, 0.003, '#a7acae'); }); }
    for (const [s, g] of [[-1.9, 1], [38.7, -1]]) { const o = en(s, 9.5), P = hacia(o[0], o[1], en(20, 9.5)), y0 = b(...o) + 0.12; m.con(MAT.metal, () => { for (let k = 0; k < 10; k++) { const c = k % 2 ? '#c8372f' : '#eceae4'; for (const e of [-1.54, 1.54]) P.caja(m, e - 0.04, e + 0.04, y0 + k * 0.2, y0 + (k + 1) * 0.2, -0.04, 0.04, c); } for (let k = 0; k < 16; k++) P.caja(m, -1.58 + k * 0.1975, -1.58 + (k + 1) * 0.1975, y0 + 2, y0 + 2.08, -0.04, 0.04, g > 0 && k % 2 ? '#c8372f' : '#eceae4');
        // Canasta centrada detrás de la portería (Street View de abril de 2024): poste azul con placa de anclaje y casquillo,
        // brazo que sube hasta el tablero, soporte azul por detrás y tablero de hombros redondos con filo negro. Alturas reglamentarias.
        const ZP = g > 0 ? 1.02 : 1.35, ZT = 0.3, AZC = '#2c5ea8', yb = y0 + 2.9;
        P.caja(m, -0.2, 0.2, y0, y0 + 0.02, -ZP - 0.2, -ZP + 0.2, AZC); for (const [e, f] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) for (const v of [1, -1]) m.tri(P.en(e * 0.06, y0 + 0.02, -ZP + f * 0.06), P.en(e * 0.19, y0 + 0.02, -ZP + f * 0.19), P.en(e * 0.06, y0 + 0.22, -ZP + f * 0.06), AZC, e ? [P.nx * v, 0, P.nz * v] : [P.ux * v, 0, P.uz * v]);
        P.caja(m, -0.065, 0.065, y0, y0 + 2.8, -ZP - 0.065, -ZP + 0.065, AZC); P.caja(m, -0.085, 0.085, y0 + 2.5, y0 + 2.9, -ZP - 0.085, -ZP + 0.085, '#4a76b5'); P.caja(m, -0.07, 0.07, y0 + 2.9, y0 + 2.92, -ZP - 0.07, -ZP + 0.07, AZC);
        barra(P.en(0, y0 + 2.72, -ZP), P.en(0, yb + 0.22, ZT - 0.05), 0.05, AZC);
        // soporte: bastidor cuadrado con dos tornapuntas al brazo
        P.caja(m, -0.3, 0.3, yb + 0.02, yb + 0.62, ZT - 0.045, ZT - 0.002, AZC); for (const e of [-0.26, 0.26]) barra(P.en(0, yb + 0.16, ZT - 0.32), P.en(e, yb + 0.56, ZT - 0.05), 0.018, '#234c8a');
        // aro
        for (let k = 0; k < 20; k++) { const a0 = (k * Math.PI) / 10, a1 = ((k + 1) * Math.PI) / 10, q = (a: number) => P.en(Math.cos(a) * 0.225, y0 + 3.05, ZT + 0.42 + Math.sin(a) * 0.225); barra(q(a0), q(a1), 0.009, '#b5532f'); }
        P.caja(m, -0.07, 0.07, y0 + 2.98, y0 + 3.07, ZT + 0.04, ZT + 0.2, '#b5532f'); });
        m.con(MAT.plastico, () => { const ZT = 0.3, yb = y0 + 2.9; const forma = (h: number): P2[] => { const q: P2[] = []; for (const [cx, cy, r, a0] of [[-0.78, yb + 0.12, 0.12, Math.PI], [0.78, yb + 0.12, 0.12, 1.5 * Math.PI], [0.35, yb + 0.65, 0.55, 0], [-0.35, yb + 0.65, 0.55, Math.PI / 2]]) for (let k = 0; k <= 8; k++) { const t = a0 + (k * Math.PI) / 16; q.push([cx + Math.cos(t) * (r - h), cy + Math.sin(t) * (r - h)]); } return q; };
          const q = forma(0), rev = { ...P, nx: -P.nx, nz: -P.nz, en: (a: number, b: number, e: number) => P.en(a, b, e) } as Pared; poli(P, q, ZT + 0.04, '#26282b'); poli(P, forma(0.03), ZT + 0.043, '#ecebe6'); poli(rev, q, ZT, '#dddcd5');
          q.forEach((a, k) => { const b = q[(k + 1) % q.length]; m.quad(P.en(a[0], a[1], ZT), P.en(b[0], b[1], ZT), P.en(b[0], b[1], ZT + 0.04), P.en(a[0], a[1], ZT + 0.04), '#c9c8c2', [P.ux * (a[0] + b[0]), a[1] + b[1] - 2 * yb - 1.2, P.uz * (a[0] + b[0])]); });
          for (const [x0, x1, h0, h1] of [[-0.295, 0.295, 0.3, 0.345], [-0.295, 0.295, 0.71, 0.755], [-0.295, -0.25, 0.3, 0.755], [0.25, 0.295, 0.3, 0.755]]) P.plano(m, x0, x1, yb + h0, yb + h1, ZT + 0.046, '#26282b');
          P.caja(m, -0.9, 0.9, yb + 0.7, yb + 0.712, ZT - 0.003, ZT, '#5b5c5c'); }); void g; m.con(MAT.metal, () => { for (const e of [-1.54, 1.54]) { P.caja(m, e - 0.03, e + 0.03, y0, y0 + 0.06, -0.95, 0, NEGRO); barra(P.en(e, y0 + 2.02, -0.02), P.en(e, y0 + 0.05, -0.92), 0.025, NEGRO); } P.caja(m, -1.54, 1.54, y0, y0 + 0.05, -0.97, -0.92, NEGRO); }); const c = P.en(0, 0, g > 0 ? -1.02 : -1.35); choca(c[0], c[2], 0.1); }
    farola(-147, -140.7, [-146, -150], 6.5, false); }


  // ==================== calle del Hospital, casa de los dos escudos ====================
  { const P = frente([-11.2, -132.8], [2.2, -132.9]), b = suelo(-4, -131.9) + 0.1;
    // escudos muy gastados: relieve continuo con capacete, campo sin figuras legibles, borlas a los lados y volutas al pie
    const bulto = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, h: number) => { const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return q < 1 ? h * Math.sqrt(1 - q) : 0; };
    const aro = (x: number, y: number, cx: number, cy: number, R: number, g: number, h: number) => { const q = (Math.hypot(x - cx, y - cy) - R) / g; return Math.abs(q) < 1 ? h * Math.sqrt(1 - q * q) : 0; };
    const roido = (x: number, y: number, e: number, k: number) => { const i = Math.floor(x / e), j = Math.floor(y / e), u = x / e - i, v = y / e - j, a = (p: number, q: number) => azar(p * 17.3 + q * 31.7 + k), s = (w: number) => w * w * (3 - 2 * w); return (a(i, j) * (1 - s(u)) + a(i + 1, j) * s(u)) * (1 - s(v)) + (a(i, j + 1) * (1 - s(u)) + a(i + 1, j + 1) * s(u)) * s(v) - 0.5; };
    const escudo = (s: number, y: number, k: number) => {
      const W = 0.39, H = 1.08, nx = 46, ny = 66, liso = k ? 1 : 0.55, B0 = 0.045;
      const alto = (x: number, v: number) => {
        const X = Math.abs(x), ex = Math.max(0, X - W + 0.09), ey = Math.max(0, Math.abs(v - H / 2) - H / 2 + 0.09), bor = 0.09 - Math.hypot(ex, ey) + roido(x, v, 0.07, 3 + k) * 0.028; if (bor <= 0) return 0;
        let h = B0 * Math.min(1, bor / 0.02);
        const campo = 0.205, pie = 0.23 + 0.13 * (X / campo) ** 2.2, tope = 0.775 + 0.02 * Math.cos(x * 34);
        if (X < campo && v > pie && v < tope) { const d = Math.min(campo - X, v - pie, tope - v); h += 0.05 * Math.min(1, d / 0.018) - (d > 0.02 && d < 0.032 ? 0.012 : 0); }
        h = Math.max(h, B0 + bulto(x, v, 0, 0.955, 0.165, 0.085, 0.1), B0 + bulto(x, v, 0, 1.03, 0.05, 0.035, 0.06)) - bulto(x, v, 0, 0.85, 0.13, 0.045, 0.04);
        for (const [cx, cy, a, b, e] of [[0.29, 1.0, 0.065, 0.07, 0.05], [0.335, 0.9, 0.045, 0.05, 0.045], [0.23, 0.93, 0.05, 0.035, 0.035], [0.27, 0.82, 0.06, 0.06, 0.04]]) h = Math.max(h, B0 + bulto(X, v, cx, cy, a, b, e));
        // cordones y borlas
        for (const [cx, y0, y1] of [[0.225, 0.4, 0.62], [0.283, 0.33, 0.76], [0.343, 0.33, 0.72]]) { if (v > y0 && v < y1) h = Math.max(h, B0 + bulto(X, 0, cx, 0, 0.02, 1, 0.034 * liso + 0.012)); for (const g of [0, 0.13, 0.25]) if (y0 + g < y1) h = Math.max(h, B0 + bulto(X, v, cx, y0 + g + 0.015, 0.029, 0.045, 0.05 * liso + 0.012)); }
        // volutas de las esquinas, roleos y remate central
        h = Math.max(h, B0 + aro(X, v, 0.275, 0.155, 0.062, 0.042, 0.07), B0 + aro(X, v, 0.12, 0.13, 0.036, 0.027, 0.055), B0 + bulto(X, v, 0.18, 0.205, 0.05, 0.03, 0.04), B0 + bulto(x, v, 0, 0.12, 0.035, 0.085, 0.055)) - bulto(X, v, 0.275, 0.155, 0.026, 0.026, 0.03);
        return Math.max(0.004, h + (roido(x, v, 0.045, k * 9) * 0.02 + roido(x, v, 0.019, k * 5 + 2) * 0.011) * Math.min(1, bor / 0.03));
      };
      const g: number[][] = []; for (let j = 0; j <= ny; j++) { g.push([]); for (let i = 0; i <= nx; i++) g[j].push(alto(-W + (2 * W * i) / nx, (H * j) / ny)); }
      const e = (i: number, j: number): V3 => P.en(s - W + (2 * W * i) / nx, y + (H * j) / ny, g[j][i]), N: V3 = [P.nx, 0, P.nz];
      m.con(MAT.piedra, () => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [g[j][i], g[j][i + 1], g[j + 1][i], g[j + 1][i + 1]]; if (Math.max(...q) <= 0) continue; const h = (q[0] + q[1] + q[2] + q[3]) / 4, c = matiz((k ? ['#7d5a3d', '#9a7350', '#b98a5f', '#c39669', '#cca377'] : ['#785541', '#936c55', '#b08368', '#bb9075', '#c59d83'])[h < 0.04 ? 0 : h < 0.056 ? 1 : h < 0.075 ? 2 : h < 0.1 ? 3 : 4], azar(i * 3 + j * 7 + k), 0.06); m.tri(e(i, j), e(i + 1, j), e(i + 1, j + 1), c, N); m.tri(e(i, j), e(i + 1, j + 1), e(i, j + 1), c, N); } });
    };
    escudo(5.25, b + 4.9, 0); escudo(8.5, b + 4.9, 1);
    m.con(MAT.plastico, () => { for (const s of [4.5, 9.5]) { P.caja(m, s - 0.045, s + 0.045, b, b + 5.78, 0.03, 0.12, '#2b2523'); { const q = (g: number, y: number, d: number) => P.en(s + g, b + y, d); for (const g of [-0.045, 0.045]) m.quad(q(g, 5.78, 0.03), q(g, 5.78, 0.12), q(g, 6.12, 0.4), q(g, 6.12, 0.31), '#2b2523', [P.ux * Math.sign(g), 0, P.uz * Math.sign(g)]); m.quad(q(-0.045, 5.78, 0.12), q(0.045, 5.78, 0.12), q(0.045, 6.12, 0.4), q(-0.045, 6.12, 0.4), '#2b2523', [P.nx, -0.5, P.nz]); P.caja(m, s - 0.11, s + 0.11, b + 6.1, b + 6.3, 0.27, 0.46, '#2b2523'); } for (const y of [1.2, 3.1, 5]) P.caja(m, s - 0.07, s + 0.07, b + y, b + y + 0.04, 0.02, 0.13, '#1f1b1a'); }
      // cables grapados, cajas, contador y buzón
      for (const [y, s0, s1] of [[4.15, 0.5, 13.2], [3.2, 0.5, 13.2]]) for (const g of [0, 0.03]) P.caja(m, s0, s1, b + y + g, b + y + g + 0.016, 0.03, 0.05, '#cdb68c');
      P.caja(m, 1.0, 1.04, b + 1.75, b + 4.25, 0.02, 0.05, '#d8c49b'); P.caja(m, 0.92, 1.16, b + 4.25, b + 4.55, 0.02, 0.12, '#d9cba9'); P.caja(m, 0.35, 0.56, b + 2.6, b + 2.85, 0.02, 0.1, '#d9cba9');
      P.caja(m, 0.88, 1.22, b + 1.2, b + 1.72, 0.01, 0.05, '#8f8b74'); P.caja(m, 0.94, 1.16, b + 1.3, b + 1.62, 0.05, 0.055, '#b9bfae'); P.caja(m, 8.55, 8.77, b + 4.25, b + 4.56, 0.02, 0.12, '#e3d9bd'); P.caja(m, 8.64, 8.68, b + 0.6, b + 4.25, 0.02, 0.05, '#d8c49b'); for (let k = 0; k < 18; k++) P.caja(m, 0.85 + k * 0.7, 0.88 + k * 0.7, b + 4.13, b + 4.21, 0.02, 0.06, '#d9cba9');
    });
    // farola de brazo que sube por encima del alero
    m.con(MAT.metal, () => { P.caja(m, 1.97, 2.03, b + 5.4, b + 6.9, 0.03, 0.09, GRIS); P.caja(m, 1.975, 2.025, b + 6.85, b + 6.9, 0.05, 1.2, GRIS); P.caja(m, 1.88, 2.12, b + 6.84, b + 6.93, 1.1, 1.65, '#6d7478'); P.caja(m, 1.91, 2.09, b + 6.825, b + 6.84, 1.15, 1.6, '#f3ecd2'); });
    for (const [no, q] of [[13, 5.92], [15, 8.08]]) azulejoNumero(m, (x, y, d) => P.en(q + x, y, d), [P.nx, 0, P.nz], no, b + 2.6); }

  // ==================== ermita: ladera de hierba, muro del camino y pino ====================
  { const L_: P2[] = [[25.9, 250.8], [25.5, 247.4], [23.6, 239.8], [21.9, 233]];
// Según la ortofoto: hierba en la ladera del camino y al norte, y explanada de tierra clara ante la puerta.
    const LADERA = suelto([[26, 242.2], [28.8, 243.5], [32, 245.6], [35.2, 248.1], [36.9, 250.2], [37.6, 252.6], [38.2, 256], [36.6, 257.4], [33.2, 255.8], [29.6, 254.4], [27.2, 251.2], [26, 247.4]], 0.25), NORTE = suelto([[22, 226], [32, 225], [36.6, 230], [37.4, 233.2], [28.2, 236.2], [27.8, 240.6], [25.2, 241], [23.6, 236.4], [22.3, 232]], 0.3);
    firme(suelto([[25.6, 241.4], [28.9, 242.6], [39.6, 239.7], [38.4, 234.8], [39.6, 235.6], [41, 243], [41.2, 250], [42.4, 260], [39.6, 260.4], [38, 255.6], [37.4, 252.6], [36.7, 250.4], [35, 248.3], [31.8, 245.8], [28.6, 243.8]], 0.12), 0.06, MAT.hormigon, '#9c9085', 2);
    firme(LADERA, 0.05, MAT.hierba, '#6b685a', 1.5); firme(NORTE, 0.05, MAT.hierba, '#666756', 1.5);
    // muro del camino, de piedra suelta y sin albardilla: coronación desigual que baja hacia los dos extremos
    { const cima = (x: number, z: number) => suelo(x + 0.6, z) + 0.45 + 0.95 * Math.max(0, Math.min(1, (250.6 - z) / 5.5)) * Math.max(0.15, Math.min(1, (z - 232) / 4)), TP = ['#94754f', '#876a48', '#9b7d58', '#7d6345'];
      for (let k = 0; k + 1 < L_.length; k++) { const P = frente(L_[k], L_[k + 1]), n = Math.max(1, Math.round(P.L / 0.42)), al = (s: number) => { const [x, , z] = P.en(s, 0, 0); return cima(x, z) + 0.16 * (azar(Math.round(s * 7) + k * 31) - 0.5); }; segs.push([...L_[k], ...L_[k + 1]]);
        for (let i = 0; i < n; i++) { const a = (P.L * i) / n, c = (P.L * (i + 1)) / n, base = (s: number) => { const [x, , z] = P.en(s, 0, 0); return Math.min(suelo(x + 0.4, z), suelo(x - 0.4, z)) - 0.5; };
          m.con(MAT.piedra, () => { for (const v of [1, -1]) { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; m.quad(P.en(a, base(a), 0.27 * v), P.en(c, base(c), 0.27 * v), P.en(c, al(c), 0.2 * v), P.en(a, al(a), 0.2 * v), '#b3946f', [P.nx * v, 0.1, P.nz * v]); m.marco = null; } m.quad(P.en(a, al(a), -0.2), P.en(c, al(c), -0.2), P.en(c, al(c), 0.2), P.en(a, al(a), 0.2), '#a08463', ARRIBA); });
          // Coronación: piedras macizas del tono del muro, metidas en él y sin salirse de sus caras.
          for (const [v, q] of [[-0.095, 3], [0.095, 8]]) { const u = (a + c) / 2 + 0.08 * (azar(i * 5 + q + k) - 0.5), w = Math.min(0.13 + 0.07 * azar(i * 3 + k + q), u - 0.02, P.L - u - 0.02), y = al(u), h = 0.04 * azar(i * 11 + q + k * 5); if (w > 0.06) m.con(MAT.piedra, () => P.caja(m, u - w, u + w, Math.min(al(u - w), al(u + w), y) - 0.14, y + h, v - 0.085, v + 0.085, TP[Math.floor(azar(i * 7 + q * 9 + k) * 4)])); } }
        // Testeros: el muro termina en una cara de piedra, no en un canto abierto.
        for (const [s, g, pone] of [[0, -1, k === 0], [P.L, 1, k + 2 === L_.length]] as [number, number, boolean][]) if (pone) { const [x, , z] = P.en(s, 0, 0), b = Math.min(suelo(x + 0.4, z), suelo(x - 0.4, z)) - 0.5; m.con(MAT.piedra, () => m.quad(P.en(s, b, -0.27), P.en(s, b, 0.27), P.en(s, al(s), 0.2), P.en(s, al(s), -0.2), '#a98766', [P.ux * g, 0, P.uz * g])); } } }
    // banco negro de hierro al pie del muro, mirando a la calzada (sitio estimado sobre la foto)
    { const P = frente([22.2, 237.2], [22.6, 238.75]), b = suelo(22.3, 238) + 0.06; m.con(MAT.metal, () => { for (const s of [0.12, P.L - 0.12]) { P.caja(m, s - 0.02, s + 0.02, b, b + 0.42, 0, 0.04, NEGRO); P.caja(m, s - 0.02, s + 0.02, b, b + 0.85, -0.42, -0.38, NEGRO); P.caja(m, s - 0.02, s + 0.02, b + 0.38, b + 0.42, -0.4, 0.04, NEGRO); } for (let k = 0; k < 5; k++) P.caja(m, 0, P.L, b + 0.42, b + 0.445, -0.38 + k * 0.085, -0.315 + k * 0.085, '#2b2d31'); for (let k = 0; k < 4; k++) P.caja(m, 0, P.L, b + 0.52 + k * 0.09, b + 0.585 + k * 0.09, -0.385, -0.36, '#2b2d31'); }); choca(22.3, 238, 0.35); } }

  // ==================== señales, tendido y contenedores (medidos en Street View, 2018 y 2024; error de 1 a 2 m) ====================
  // marquesina del autobús, abierta a la carretera
  { const P = frente([-112.3, -32.2], [-112, -28.6]), b = suelo(-113, -30.4) + FIRME, L = P.L, G = '#8b959b';
    m.con(MAT.metal, () => { for (const s of [0, L / 2 - 0.035, L - 0.07]) P.caja(m, s, s + 0.07, b - 0.3, b + 2.35, -0.04, 0.03, G); for (const s of [0, L - 0.07]) P.caja(m, s, s + 0.07, b - 0.3, b + 2.35, 1.33, 1.4, G); P.caja(m, 0, L, b, b + 0.42, -0.02, 0.01, G); for (const s of [0, L - 0.05]) P.caja(m, s, s + 0.05, b, b + 0.42, 0.03, 1.33, G); P.caja(m, 0, L, b + 2.18, b + 2.25, -0.03, 0.02, G); });
    m.con(MAT.plastico, () => { P.caja(m, -0.12, L + 0.12, b + 2.35, b + 2.5, -0.15, 1.6, '#e4e5e1'); P.caja(m, L / 2 - 0.55, L / 2 + 0.55, b + 1.72, b + 1.98, 0.025, 0.035, '#f1f1ed'); for (const h of [1.05, 1.5]) P.caja(m, 0.07, L - 0.07, b + h, b + h + 0.07, 0.01, 0.022, '#b5332c'); });
    m.con(MAT.vidrio, () => { P.caja(m, 0.07, L - 0.07, b + 0.42, b + 2.18, -0.01, 0.005, '#b8c6cb'); for (const s of [0.02, L - 0.05]) P.caja(m, s, s + 0.02, b + 0.42, b + 2.3, 0.03, 1.33, '#b8c6cb'); });
    texto(P, 'Almazul', L / 2, b + 1.79, 0.13, 0.04, NEGRO); segs.push([-112, -28.6, -112.3, -32.2]); for (const s of [0, L]) { const q = P.en(s, 0, 0), r = P.en(s, 0, 1.4); segs.push([q[0], q[2], r[0], r[2]]); } }
  // postes del tendido, con cruceta y farola en algunos
  { type Poste = { x: number; z: number; h: number; madera?: boolean; luz?: P2; lh?: number; g?: number };
    const L: Poste[] = [{ x: -90.5, z: 44, h: 7.6, g: 0.24 }, { x: -98.3, z: 28.9, h: 7.6, madera: true }, { x: -111.2, z: 1.2, h: 7.7, g: 0.24, luz: [-107, 3], lh: 7 }, { x: -125.5, z: -25.6, h: 7.7, g: 0.22, luz: [-121, -28], lh: 7 }, { x: -143, z: -57, h: 7.5, g: 0.2, luz: [-139, -60], lh: 6.6 }];
    const pie = (q: Poste) => { const y = suelo(q.x, q.z), g = q.g ?? 0.2; m.con(q.madera ? MAT.madera : MAT.hormigon, () => poste(m, q.x, q.z, y - 0.6, y + q.h, g, q.madera ? '#6d5643' : '#a5a199')); choca(q.x, q.z, 0.13);
      if (q.luz) { const P = hacia(q.x, q.z, q.luz), h = y + q.lh!; m.con(MAT.metal, () => { P.caja(m, -0.025, 0.025, h - 0.05, h, 0.05, 1.05, GRIS); P.caja(m, -0.12, 0.12, h - 0.02, h + 0.06, 0.95, 1.5, '#6d7478'); P.caja(m, -0.09, 0.09, h - 0.035, h - 0.02, 1, 1.45, '#f3ecd2'); }); } };
    const perp = (a: Poste, b: Poste): P2 => { const l = Math.hypot(b.x - a.x, b.z - a.z); return [-(b.z - a.z) / l, (b.x - a.x) / l]; };
    const cr = L.map((q, k) => { const a = perp(L[Math.max(0, k - 1)], L[Math.min(L.length - 1, k + 1)]), y = suelo(q.x, q.z) + q.h - 0.25; pie(q); m.con(MAT.metal, () => barra([q.x - a[0] * 0.42, y, q.z - a[1] * 0.42], [q.x + a[0] * 0.42, y, q.z + a[1] * 0.42], 0.035, '#7d8387')); return [-0.36, 0.36].map((o): V3 => [q.x + a[0] * o, y + 0.05, q.z + a[1] * o]); });
    for (let k = 0; k + 1 < L.length; k++) { for (const i of [0, 1]) cable(cr[k][i], cr[k + 1][i], 0.6, 0.02); const f = (q: Poste): V3 => [q.x, suelo(q.x, q.z) + q.h - 0.9, q.z]; cable(f(L[k]), f(L[k + 1]), 0.6, 0.01); }
    // poste de celosía de hormigón de la esquina de la plaza, con su farola, y el de madera junto a la marquesina
    const C: Poste = { x: -105.1, z: -36.55, h: 8.7 }, M_: Poste = { x: -111.75, z: -33.2, h: 7.5, madera: true }; pie(M_);
    { const P = hacia(C.x, C.z, [-108, -44]), y = suelo(C.x, C.z); m.con(MAT.hormigon, () => { for (const s of [-1, 1]) barra(P.en(s * 0.17, y - 0.5, 0), P.en(s * 0.1, y + C.h, 0), 0.055, '#a5a199'); for (let k = 0; k < 11; k++) { const h = 0.1 + k * 0.82, w = 0.17 - 0.07 * (h / C.h); P.caja(m, -w, w, y + h, y + h + 0.26, -0.045, 0.045, '#9c988f'); } P.caja(m, -0.15, 0.15, y + C.h - 0.3, y + C.h, -0.06, 0.06, '#a5a199'); });
      m.con(MAT.metal, () => { P.caja(m, -0.025, 0.025, y + 7.15, y + 7.2, 0.04, 1.05, GRIS); P.caja(m, -0.12, 0.12, y + 7.18, y + 7.26, 0.95, 1.5, '#6d7478'); P.caja(m, -0.09, 0.09, y + 7.165, y + 7.18, 1, 1.45, '#f3ecd2'); }); choca(C.x, C.z, 0.2); }
    // postes, cables y palomillas del casco
    for (const q of DE_CALLE.postes) pie({ ...q, g: q.madera ? 0.2 : 0.23 });
    const mira = (q: { x: number; z: number; r?: number }) => { const a = ((q.r ?? 0) * Math.PI) / 180; return hacia(q.x, q.z, [q.x + Math.sin(a), q.z - Math.cos(a)]); };
    for (const c of DE_CALLE.cables) for (let k = 0; k < c.n; k++) { const e = (q: Apoyo): V3 => { const y = suelo(q.x, q.z) + q.h - k * 0.16; if (q.r === undefined) return [q.x, y, q.z]; const P = mira(q); caja(P, -0.03, 0.03, y - 0.05, y + 0.05, -0.02, 0.09, '#2a2a2c', MAT.metal); return P.en(0, y, 0.07); }; cable(e(c.a), e(c.b), c.f + k * 0.03, c.g); }
    for (const q of DE_CALLE.palomillas) { const P = mira(q), y = suelo(q.x, q.z) + q.h; m.con(MAT.metal, () => { P.caja(m, -0.025, 0.025, y - 0.5, y + 0.5, 0.34, 0.39, '#6f757a'); for (const h of [-0.4, 0.3]) P.caja(m, -0.02, 0.02, y + h, y + h + 0.045, -0.02, 0.36, '#6f757a'); }); m.con(MAT.vidrio, () => { for (let k = 0; k < 4; k++) P.caja(m, -0.035, 0.035, y - 0.38 + k * 0.25, y - 0.29 + k * 0.25, 0.39, 0.48, '#4a5f58'); }); }
    const alto = (q: Poste, d: number): V3 => [q.x, suelo(q.x, q.z) + q.h - d, q.z], N = L[3];
    for (const d of [0.08, 0.2]) cable(alto(N, d + 0.05), alto(C, d), 0.45, 0.02); cable(alto(N, 0.75), alto(M_, 0.1), 0.35, 0.01); cable(alto(M_, 0.1), alto(C, 1), 0.15, 0.01); }
  // cables de la boca de la calle Real y del ensanche con la casa del 17, de fachada a fachada
  { const R1 = frente([-74.4, -52.4], [-63.5, -57.2]), S1 = frente([-69.7, -47.9], [-67.1, -40.6]), a = suelo(-74, -51.8), b = suelo(-70.3, -47.7), une = (P: Pared, s: number, y: number, Q: Pared, t: number, v: number, f: number, g: number) => { cable(P.en(s, y, 0.07), Q.en(t, v, 0.07), f, g); for (const [E, e, h] of [[P, s, y], [Q, t, v]] as [Pared, number, number][]) caja(E, e - 0.03, e + 0.03, h - 0.05, h + 0.05, 0, 0.09, '#2a2a2c', MAT.metal); };
    une(R1, 0.3, a + 6.25, S1, 0.2, b + 6.3, 0.2, 0.02); une(R1, 0.34, a + 6.12, S1, 0.24, b + 6.18, 0.22, 0.014);
    const C17 = frente([11, -74], [21.7, -76.4]), C4 = frente([9.6, -62.6], [4.3, -59.6]); une(C17, 0.35, suelo(11.4, -73.6) + 6.6, C4, C4.L - 0.5, suelo(4.5, -60.3) + 5, 0.45, 0.018); }
  // cable de la torre del transformador a la nave del otro lado de la carretera (Street View, abril de 2024), con sus dos anclajes
  { const T = frente([-77.8, 64.1], [-76.6, 66.5]), N = frente([-52.8, 79], [-56.7, 70.3]), t = T.L / 2, n = N.L / 2, yt = suelo(-76.5, 65.2) + 6.1, yn = suelo(-55.5, 75) + 4.65;
    for (const P of [T, N]) if (P.nx * (P === T ? 1 : -1) < 0) { P.nx = -P.nx; P.nz = -P.nz; }
    cable(T.en(t, yt, 0.07), N.en(n, yn, 0.07), 0.7, 0.025); for (const [P, q, y] of [[T, t, yt], [N, n, yn]] as [Pared, number, number][]) caja(P, q - 0.04, q + 0.04, y - 0.07, y + 0.07, 0, 0.1, '#2a2a2c', MAT.metal); }
  // bajantes rojas de la nave de Colmenas (Street View): esquina, unión de los dos cuerpos y centro de la fachada larga
  { const P = frente([109.3, -155.3], [126.2, -145.6]); for (const q of [0.12, P.L * 0.5, P.L - 0.12]) { const [x, , z] = P.en(q, 0, 0.4); bajante(m, P, q, suelo(x, z) - 0.05, 12.05, '#9c3a32'); } }
  // bajante blanca de Colmenas 4, bajo el vuelo del balcón
  { const P = frente([-90.7, -128.4], [-98, -126.1]), q = P.L - 0.75, [x, , z] = P.en(q, 0, 0.4), y = suelo(x, z); bajante(m, P, q, y - 0.05, y + 3.05, '#d9d3c4'); }
  // señal de intersección con prioridad (P-1, incorporación por la izquierda) e hitos kilométricos
  const triangular = (P: Pared, y: number, l = 0.9) => { const h = l * 0.866, r = l * 0.055, q: P2[] = [[-l / 2 + r * 1.73, y + r, 210], [l / 2 - r * 1.73, y + r, 330], [0, y + h - r * 2, 90]].flatMap(([a, b, g]) => [-60, -30, 0, 30, 60].map((k): P2 => { const w = ((g + k) * Math.PI) / 180; return [a + Math.cos(w) * r, b + Math.sin(w) * r]; })), c = y + h / 3, k = 0.76;
    dorso(P, q, 0.045); m.con(MAT.plastico, () => { poli(P, q, 0.05, '#c9242c'); poli(P, ([[-l / 2, y], [l / 2, y], [0, y + h]] as P2[]).map((v): P2 => [v[0] * k, c + (v[1] - c) * k]), 0.055, '#f3f2ee'); }); };
  { const [x, z] = [-101, -1.9], c: P2 = [-103, 12], P = hacia(x, z, c), y = suelo(x, z) + 1.45; palo(x, z, 2.05); triangular(P, y);
    m.con(MAT.plastico, () => { for (const q of [[[-0.075, 0.13], [0, 0.19], [0, 0.52], [-0.075, 0.45]], [[0, 0.19], [0.075, 0.13], [0.075, 0.45], [0, 0.52]], [[-0.17, 0.27], [-0.075, 0.27], [-0.075, 0.335], [-0.17, 0.335], [-0.15, 0.3]]] as P2[][]) poli(P, q.map((v): P2 => [v[0], y + v[1]]), 0.06, NEGRO); });
    /** Hito kilométrico: chapa blanca con filo y cabecera verdes sobre un poste, con su reverso gris (Street View, abril de 2024). */
    const hito = (hx: number, hz: number, h: P2, base: number) => { palo(hx, hz, base + 0.5, 0.05); const H = hacia(hx, hz, h), b = suelo(hx, hz) + base, v = '#2f8f6b', q = (e: number, y1: number): P2[] => [[-0.19 + e, b + e], [0.19 - e, b + e], [0.19 - e, b + y1], [-0.19 + e, b + y1]]; dorso(H, q(0, 0.57), 0.036); m.con(MAT.plastico, () => { poli(H, q(0, 0.57), 0.04, v); poli(H, q(0.018, 0.4), 0.045, '#f1f1ec'); });
      texto(H, 'SO-350', 0, b + 0.445, 0.085, 0.05, '#e8f3ec', true, 0.31); texto(H, 'km', 0, b + 0.275, 0.075, 0.05, NEGRO); texto(H, '9', 0, b + 0.06, 0.16, 0.05, NEGRO); };
    hito(-100.6, -0.9, [-103, 12], 0.63); hito(-107.9, 2.6, [-112, -12], 0.8); }
  // entrada y salida de la población
  { const cartel = (x: number, z: number, cam: P2, fin: boolean) => { palo(x, z, 1.95); const P = hacia(x, z, cam), y = suelo(x, z) + 1.6, a = 0.47, q: P2[] = [[-a, y], [a, y], [a, y + 0.3], [-a, y + 0.3]]; dorso(P, q, 0.042); m.con(MAT.plastico, () => { poli(P, q, 0.045, fin ? NEGRO : '#c9242c'); poli(P, [[-a + 0.018, y + 0.018], [a - 0.018, y + 0.018], [a - 0.018, y + 0.282], [-a + 0.018, y + 0.282]], 0.05, '#f3f2ee'); if (fin) poli(P, [[-a + 0.02, y + 0.02], [-a + 0.075, y + 0.02], [a - 0.02, y + 0.28], [a - 0.075, y + 0.28]], 0.06, '#c9242c'); }); texto(P, 'ALMAZUL', 0, y + 0.085, 0.13, 0.055, NEGRO, true, 0.82); };
    cartel(-26.7, 171.4, [-33, 150], true); cartel(-170.3, -101, [-184, -122], false); cartel(-163.1, -106, [-152, -84], true); }
  // cruce de la SO-350 con el ramal de Zárabes (Street View, abril de 2024; sitios triangulados entre cuatro vistas y la aérea, error de 1 a 2 m)
  { const zar = (x: number, z: number, cam: P2, izq: boolean) => { patas(x, z, cam, 1.1, 0.42); direccion(x, z, cam, 0.98, 'ZÁRABES', '', '4,2', izq, 'SO-P-3112', 1.45, false, '#b06aa8'); };
    zar(-207.3, -163.3, [-203.6, -156], true); zar(-202.9, -155.3, [-203.6, -163], false);
    // Gómara a la izquierda y Deza a la derecha, a tope
    { const c: P2 = [-198.6, -154], P = hacia(-192.6, -160, c); for (const [q, t, km, izq] of [[-0.55, 'GÓMARA', '9', true], [0.55, 'DEZA', '16', false]] as [number, string, string, boolean][]) { const [x, , z] = P.en(q, 0, 0), g: P2 = [x + P.nx * 8, z + P.nz * 8]; patas(x, z, g, 1.15, 0.28); direccion(x, z, g, 0.85, t, '', km, izq, 'SO-350', 1.05, false, '#2c6a4c'); } }
    // La Quiñonería y La Alameda, a la derecha, a la entrada del ramal (Street View de julio de 2018: no hay vista más reciente desde ahí)
    { const c: P2 = [-182.6, -136.2]; patas(-184.2, -151.6, c, 1.15, 0.4); direccion(-184.2, -151.6, c, 0.95, 'LA QUIÑONERÍA', 'LA ALAMEDA', '', false, '', 1.3, false); }
    // STOP octogonal de 90 cm
    { const x = -202.6, z = -153.9, P = hacia(x, z, [-212, -158.5]), y = suelo(x, z) + 2.05, oct = (q: number): P2[] => Array.from({ length: 8 }, (_, k): P2 => { const a = ((k + 0.5) / 8) * Math.PI * 2; return [(Math.cos(a) * q) / 0.924, y + (Math.sin(a) * q) / 0.924]; }); palo(x, z, 2.46, 0.08); dorso(P, oct(0.45), 0.045); m.con(MAT.plastico, () => { poli(P, oct(0.45), 0.05, '#f1efea'); poli(P, oct(0.418), 0.055, '#c4402f'); }); texto(P, 'STOP', 0, y - 0.14, 0.28, 0.06, '#f1efea', true, 0.69); }
    // límite de 50 a los dos lados para quien baja de Gómara (discos de 90 cm)
    for (const [x, z] of [[-206.4, -167.1], [-198, -169.1]] as P2[]) { const P = hacia(x, z, [x - 9, z - 17.6]), y = suelo(x, z) + 2.1; palo(x, z, 2.5, 0.08); redonda(P, y, 0.45, '#f3f2ee'); texto(P, '50', 0, y - 0.17, 0.34, 0.06, NEGRO, true, 0.5); }
    // paso de animales en libertad, con su panel de 5 km, para quien sale hacia Gómara (letra leída en la foto)
    { const x = -196.4, z = -166, P = hacia(x, z, [-192.8, -152.7]), y = suelo(x, z) + 1.5; palo(x, z, 2.1, 0.08); triangular(P, y); const u = 0.00677, D = (q: number[][]) => poli(P, q.map(([a, b]): P2 => [(a - 354) * u, y + (355 - b) * u]), 0.06, NEGRO);
      m.con(MAT.plastico, () => { D([[348, 281], [357, 279], [359, 285], [360, 292], [367, 301], [376, 305], [381, 308], [381, 314], [379, 318], [384, 332], [384, 337], [381, 336], [373, 320], [366, 314], [358, 311], [352, 311], [351, 303], [353, 296], [352, 284]]); D([[352, 304], [352, 311], [343, 307], [348, 314], [344, 315], [338, 304], [341, 302]]); D([[357, 280], [361, 272], [362, 275], [360, 281]]); D([[359, 281], [369, 273], [366, 277], [367, 282], [364, 279]]);
        const e = '#4c4c4a', R = (w: number, h: number): P2[] => [[-w, y - 0.115 - h], [w, y - 0.115 - h], [w, y - 0.115 + h], [-w, y - 0.115 + h]]; poli(P, R(0.345, 0.1), 0.05, e); poli(P, R(0.33, 0.085), 0.055, '#f1f0ea');
        for (const k of [-0.265, 0.265]) { poli(P, [[k - 0.032, y - 0.135], [k + 0.032, y - 0.135], [k, y - 0.045]], 0.06, NEGRO); poli(P, [[k - 0.009, y - 0.175], [k + 0.009, y - 0.175], [k + 0.009, y - 0.135], [k - 0.009, y - 0.135]], 0.06, NEGRO); } }); dorso(P, [[-0.345, y - 0.215], [0.345, y - 0.215], [0.345, y - 0.015], [-0.345, y - 0.015]], 0.042); texto(P, '5 km', 0, y - 0.155, 0.08, 0.06, '#3c3c3a'); }
    // ramal de Zárabes: camiones de más de 24 t prohibidos salvo servicios agrícolas y ganaderos, y velocidad aconsejada de 50 (texto leído en Street View, abril de 2024)
    { const x = -218.7, z = -163.2, P = hacia(x, z, [-203, -156]), y = suelo(x, z) + 2.05, C2 = '#1f1f1f', R = (a: number, b: number, c: number, e: number): P2[] => [[a, y + c], [b, y + c], [b, y + e], [a, y + e]]; palo(x, z, 2.3, 0.07); redonda(P, y, 0.3, '#f3f2ee');
      m.con(MAT.plastico, () => { poli(P, R(-0.07, 0.165, -0.035, 0.085), 0.06, C2); poli(P, [[-0.17, y - 0.035], [-0.075, y - 0.035], [-0.075, y + 0.07], [-0.115, y + 0.07], [-0.13, y + 0.02], [-0.17, y + 0.01]], 0.06, C2); for (const k of [-0.125, 0.11]) disco(P, k, y - 0.045, 0.028, 0.06, C2, 12); poli(P, R(-0.09, 0.075, -0.052, -0.044), 0.06, C2);
        poli(P, R(-0.29, 0.29, -0.655, -0.33), 0.05, '#6c6c68'); poli(P, R(-0.275, 0.275, -0.64, -0.345), 0.055, '#f1f0ea'); }); dorso(P, R(-0.29, 0.29, -0.655, -0.33), 0.042); texto(P, '24t', 0.047, y - 0.02, 0.085, 0.066, '#f3f2ee', true, 0.2);
      ['EXCEPTO SERVICIOS', 'AGRÍCOLAS', 'Y GANADEROS'].forEach((t, k) => texto(P, t, 0, y - 0.425 - k * 0.09, 0.048, 0.06, '#3c3c3a', true, 0.51)); }
    { const x = -256.7, z = -158.3, P = hacia(x, z, [-215, -160]), y = suelo(x, z) + 1.5, q: P2[] = [[-0.3, y], [0.3, y], [0.3, y + 0.6], [-0.3, y + 0.6]]; palo(x, z, 2.05); dorso(P, q); m.con(MAT.plastico, () => { poli(P, q, 0.045, '#eef0f2'); poli(P, q.map((v): P2 => [v[0] * 0.95, y + 0.3 + (v[1] - y - 0.3) * 0.95]), 0.05, '#2456a8'); }); texto(P, '50', 0, y + 0.17, 0.27, 0.056, '#f4f5f6', true, 0.44); }
    // pintura gastada: `pon` coloca en el suelo un dibujo con su izquierda a derecha y su abajo a arriba
    const pinta = (c: P2, dir: P2, tris: P2[][], color: string, alto = PINTURA) => { const l = Math.hypot(...dir), u = dir[0] / l, w = dir[1] / l; m.con(MAT.enfoscado, () => { for (const T of tris) { const [a, b, q] = T.map(([s, t]): V3 => { const x = c[0] - w * s + u * t, z = c[1] + u * s + w * t; return [x, suelo(x, z) + alto, z]; }); m.tri(a, b, q, color, ARRIBA); } }); };
    const cuadro = (s0: number, s1: number, t0: number, t1: number): P2[][] => [[[s0, t0], [s1, t0], [s1, t1]], [[s0, t0], [s1, t1], [s0, t1]]];
    const letrero = (t: string, ancho: number, alto: number, y0: number, quita: (s: number, v: number, ch: string) => boolean = () => false) => { const W = [...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0), e = ancho / W, o: P2[][] = []; let x = -ancho / 2; for (const ch of t) { for (const f of glifo(ch)) { const T = f.map(([a, b]): P2 => [x + a * e, y0 + b * alto]); if (!quita((f[0][0] + f[1][0] + f[2][0]) / 3, (f[0][1] + f[1][1] + f[2][1]) / 3, ch)) o.push(T); } x += (GLIFOS[ch]?.[0] ?? 0.4) * e; } return o; };
    // STOP en la boca del ramal, con la P a medio borrar, y restos de la línea de detención
    pinta([-204.6, -158.7], [0.995, -0.099], letrero('STOP', 1.95, 1.6, -0.8, (_, v, ch) => ch === 'P' && v < 0.45), '#aaa69c');
    for (const [q, w] of [[-1.5, 0.5], [0.1, 0.75], [1.35, 0.35]]) pinta([-202.9 + q * 0.42, -158.8 + q * 0.9], [0.862, -0.507], cuadro(-w / 2, w / 2, -0.13, 0.13), '#9b978e');
    // SO-350, carril que entra al pueblo: círculo con el 50 y dos juegos de trazos cruzados
    // Las mismas marcas están en la entrada del sur (Street View de abril de 2024 y foto aérea del IGN), con tres, dos y tres trazos a cada lado; las de su lado norte, por simetría. Van centradas en su carril: el eje sale de scripts/so350.py.
    type Fila = [number, number[]]; for (const [EJE, U, filas] of [[[-197.6, -161], [0.507, 0.862], [[4.8, [0.9, 1.95]], [6.4, [0.6, 1.65]], [7.9, [0.35, 1.3, 2.25]], [15, [0.35, 1.3, 2.25]], [16.5, [0.6, 1.65]], [18, [0.9, 1.95]]]], [[-9, 205.1], [-0.377, -0.926], [5.7, 7.05, 8.35, 14.65, 15.95, 17.3].map((t, k): Fila => [t, k % 3 === 1 ? [0.6, 1.63] : [0.13, 1.1, 2.14]])]] as [P2, P2, Fila[]][]) { const en = (t: number, s: number): P2 => [EJE[0] - U[0] * t - U[1] * s, EJE[1] - U[1] * t + U[0] * s], B = '#c3bfb4';
    { const c = en(11.5, 1.45), aro: P2[][] = [], N = 32; for (let k = 0; k < N; k++) { const p = (i: number, r: number): P2 => { const a = (i / N) * Math.PI * 2; return [Math.cos(a) * 1.22 * r, Math.sin(a) * 1.9 * r]; }; aro.push([p(k, 1), p(k + 1, 1), p(k + 1, 0.82)], [p(k, 1), p(k + 1, 0.82), p(k, 0.82)]); } pinta(c, U, aro, B); pinta(c, U, letrero('50', 1.2, 2, -1), B); }
    for (const [t, l] of filas) for (const s of l) pinta(en(t, s), U, cuadro(-0.28, 0.28, -0.26, 0.26), B); }
    // parche oscuro y cuarteado del ramal
    m.con(MAT.asfalto, () => { const c: P2 = [-208.6, -158.9], N = 18, p = (k: number): V3 => { const a = (k / N) * Math.PI * 2, r = 0.95 + 0.1 * azar((k % N) * 3 + 1) + 0.08 * Math.sin((k % N) * 1.05), x = c[0] + Math.cos(a) * r * 1.25, z = c[1] + Math.sin(a) * r * 0.85; return [x, suelo(x, z) + PINTURA - 0.008, z]; }; for (let k = 0; k < N; k++) m.tri([c[0], suelo(...c) + PINTURA - 0.008, c[1]], p(k), p(k + 1), '#66635f', ARRIBA); }); }
  // espejo convexo de la esquina de Real con San Pedro
  { const P = frente([61.4, -117.7], [51.7, -108.2]), s = 1.8, q = P.en(s, 0, 0.4), y = suelo(q[0], q[2]) + 2.56; m.con(MAT.metal, () => barra(P.en(s, y, -0.05), P.en(s, y, 0.22), 0.025, GRIS));
    const n: V3 = [P.nx * 0.85 - P.ux * 0.45, -0.18, P.nz * 0.85 - P.uz * 0.45], l = Math.hypot(...n), N = n.map((v) => v / l), U = [N[2] / Math.hypot(N[0], N[2]), 0, -N[0] / Math.hypot(N[0], N[2])], W = [U[1] * N[2] - U[2] * N[1], U[2] * N[0] - U[0] * N[2], U[0] * N[1] - U[1] * N[0]], o = P.en(s, y, 0.3), v = (r: number, a: number, d: number): V3 => [0, 1, 2].map((k) => o[k] + (U[k] * Math.cos(a) + W[k] * Math.sin(a)) * r + N[k] * d) as V3;
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.2832, b = ((k + 1) / 24) * 6.2832; m.con(MAT.plastico, () => { m.quad(v(0.33, a, 0), v(0.33, b, 0), v(0.28, b, 0.03), v(0.28, a, 0.03), '#d3d6d6', N as V3); m.tri(v(0.33, a, 0), v(0.33, b, 0), v(0, 0, -0.06), '#8d9296', N.map((q) => -q) as V3); }); m.con(MAT.vidrio, () => { m.quad(v(0.28, a, 0.03), v(0.28, b, 0.03), v(0.15, b, 0.06), v(0.15, a, 0.06), '#aebdc6', N as V3); m.tri(v(0.15, a, 0.06), v(0.15, b, 0.06), v(0, 0, 0.07), '#b9c7ce', N as V3); }); } }
  // contenedores
  { const cubo = (x: number, z: number, h: P2, c: string, t: string, sobre = FIRME) => { const P = hacia(x, z, h), b = suelo(x, z) + sobre, w = 0.62, d = 0.4; m.con(MAT.plastico, () => { for (const [y0, y1, e0, e1] of [[0.09, 0.95, 0.88, 1], [0.95, 1.02, 1.05, 1.05]]) { const q = (e: number, y: number): V3[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => P.en(i * w * e, b + y, j * d * e)); const A = q(e0, y0), B = q(e1, y1); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, g = [[-1, 0], [0, 1], [1, 0], [0, -1]]; void g; const mx = (A[k][0] + A[n][0]) / 2 - x, mz = (A[k][2] + A[n][2]) / 2 - z; m.quad(A[k], A[n], B[n], B[k], c, [mx, 0, mz]); } m.quad(A[0], A[1], A[2], A[3], c, [0, -1, 0]); m.quad(B[0], B[1], B[2], B[3], c, ARRIBA); }
        const y0 = b + 1.02; for (let k = 0; k < 6; k++) { const f = (i: number): P2 => { const a = (i / 6) * Math.PI; return [-Math.cos(a) * d * 1.04, Math.sin(a) * 0.17]; }, [d0, h0] = f(k), [d1, h1] = f(k + 1); m.quad(P.en(-w * 1.04, y0 + h0, d0), P.en(w * 1.04, y0 + h0, d0), P.en(w * 1.04, y0 + h1, d1), P.en(-w * 1.04, y0 + h1, d1), t, [P.nx * (d0 + d1), 0.4, P.nz * (d0 + d1)]); for (const s of [-1, 1]) m.tri(P.en(s * w * 1.04, y0 + h0, d0), P.en(s * w * 1.04, y0 + h1, d1), P.en(s * w * 1.04, y0, 0), t, [P.ux * s, 0, P.uz * s]); }
        for (const s of [-0.48, 0.48]) for (const j of [-0.27, 0.27]) P.caja(m, s - 0.05, s + 0.05, b - 0.03, b + 0.13, j - 0.08, j + 0.08, '#2a2b2d'); }); choca(x, z, 0.55); };
    cubo(-108.4, -16.5, [-116, -20], '#b9bcb8', '#3c7d49', -0.06); cubo(122.7, -132, [127, -134], '#3f7d45', '#376f3d'); cubo(-129.6, -50, [-125, -46], '#e6e8e6', '#2f62a8', -0.06);
    for (const q of DE_CALLE.contenedores) { if (!q.chico) { cubo(q.x, q.z, q.hacia, q.crema ? '#d8cfae' : '#3f7d45', q.crema ? '#4f8a5e' : '#376f3d', (q.sobre ?? FIRME)); continue; }
      const P = hacia(q.x, q.z, q.hacia), b = suelo(q.x, q.z) + (q.sobre ?? FIRME); m.con(MAT.plastico, () => { P.caja(m, -0.27, 0.27, b + 0.06, b + 0.98, -0.26, 0.26, '#3f7d45'); P.caja(m, -0.3, 0.3, b + 0.98, b + 1.05, -0.3, 0.3, '#376f3d'); for (const e of [-0.24, 0.2]) P.caja(m, e, e + 0.04, b - 0.02, b + 0.18, -0.32, -0.14, '#2a2b2d'); P.caja(m, -0.24, 0.24, b - 0.02, b + 0.07, 0.12, 0.2, '#3f7d45'); }); choca(q.x, q.z, 0.3); }
    // iglú verde de vidrio
    { const x = -128.2, z = -48.3, b = suelo(x, z) - 0.05, R: P2[] = [[0.58, 0], [0.68, 0.35], [0.7, 0.75], [0.6, 1.15], [0.38, 1.45], [0.12, 1.55], [0, 1.56]]; m.con(MAT.plastico, () => { for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.2832, c = ((k + 1) / 20) * 6.2832, v = (t: number, q: P2): V3 => [x + Math.cos(t) * q[0], b + q[1], z + Math.sin(t) * q[0]]; for (let i = 0; i + 1 < R.length; i++) m.quad(v(a, R[i]), v(c, R[i]), v(c, R[i + 1]), v(a, R[i + 1]), matiz('#2f7a45', azar(k), 0.04), [Math.cos((a + c) / 2), i / 5, Math.sin((a + c) / 2)]); } const P = hacia(x, z, [-123, -45]); disco(P, 0, b + 1.05, 0.1, 0.665, NEGRO, 14); }); choca(x, z, 0.65); } }
  // tapas de registro y rejillas
  { for (const [x, z] of [[-118.6, -31.3], [-117.6, -33.4], [57.3, -118], [56.2, -118.9], [3.2, -65.1], [-79.6, -47.7], ...DE_CALLE.tapas] as P2[]) tapa(x, z);
    const rejilla = (x: number, z: number, g: number, w: number, d: number) => { const u: P2 = [Math.cos(g), Math.sin(g)], y = PINTURA, e = (s: number, t: number, h: number): V3 => { const X = x + u[0] * s - u[1] * t, Z = z + u[1] * s + u[0] * t; return [X, suelo(X, Z) + y + h, Z]; }, q = (a: number, b: number, c: number, f: number, h: number, col: string) => m.quad(e(a, c, h), e(b, c, h), e(b, f, h), e(a, f, h), col, ARRIBA); m.con(MAT.hormigon, () => q(-w / 2 - 0.08, w / 2 + 0.08, -d / 2 - 0.08, d / 2 + 0.08, -0.004, '#9a9488')); m.con(MAT.metal, () => { q(-w / 2, w / 2, -d / 2, d / 2, 0.002, '#1d1d1f'); for (let s = -w / 2; s <= w / 2 + 0.001; s += 0.07) q(s - 0.012, s + 0.012, -d / 2, d / 2, 0.006, '#6d6a66'); }); };
    rejilla(-80.3, -47, 0.3, 0.5, 0.35); rejilla(-113.2, -39.3, -0.4, 0.6, 0.35); rejilla(25.3, -64.5, 1.9, 2, 0.35); for (const [x, z, g] of DE_CALLE.rejillas) rejilla(x, z, g, 0.55, 0.35);
    // canales de rejilla de lado a lado, en la boca alta de San Pedro (Street View)
    // Van en tramos cortos que siguen el suelo: de una pieza, la calzada tapaba los barrotes por el centro.
    const canal = (x: number, z: number, g: number, w: number, d: number) => { const u: P2 = [Math.cos(g), Math.sin(g)], e = (s: number, t: number, h: number): V3 => { const X = x + u[0] * s - u[1] * t, Z = z + u[1] * s + u[0] * t; return [X, suelo(X, Z) + PINTURA + h, Z]; }, q = (a: number, b: number, c: number, f: number, h: number, col: string) => m.quad(e(a, c, h), e(b, c, h), e(b, f, h), e(a, f, h), col, ARRIBA), n = Math.round(w / 0.1), p = w / n, k = d / 2, o = w / 2;
      m.con(MAT.hormigon, () => { for (let i = 0; i < n; i += 3) { const a = -o + i * p, b = Math.min(o, a + 3 * p); q(a, b, -k - 0.08, -k, 0, '#9a9488'); q(a, b, k, k + 0.08, 0, '#9a9488'); } q(-o - 0.08, -o, -k - 0.08, k + 0.08, 0, '#9a9488'); q(o, o + 0.08, -k - 0.08, k + 0.08, 0, '#9a9488'); });
      m.con(MAT.metal, () => { for (let i = 0; i < n; i++) { const a = -o + i * p; q(a, a + p, -k, k, -0.008, '#2c2b2b'); q(a + p * 0.24, a + p * 0.76, -k, k, 0.008, '#77736d'); } for (const t of [-k, k - 0.025]) for (let i = 0; i < n; i += 3) q(-o + i * p, Math.min(o, -o + (i + 3) * p), t, t + 0.025, 0.01, '#77736d'); }); };
    canal(91.5, -168.7, -0.9, 6, 0.3); }

  // chimenea de ladrillo del Centro Social
  { const x = -108.6, z = -67.6, b = suelo(-105, -66), cu = CUMBRE_SOCIAL; chimeneaSocial(m, x, z, b + 4.6, cu, 0.5); { const Q = hacia(x + 1.36, z + 0.62, [x + 8, z + 30]); m.con(MAT.metal, () => { disco(Q, 0, cu + 0.55, 0.33, 0.1, '#b9bab7'); const o = { ...Q, nx: -Q.nx, nz: -Q.nz, en: (a: number, b_: number, e: number) => Q.en(a, b_, e) } as Pared; disco(o, 0, cu + 0.55, 0.33, 0.085, '#94969a'); Q.caja(m, -0.015, 0.015, cu + 0.53, cu + 0.56, -0.16, 0.085, '#94969a'); }); } m.con(MAT.metal, () => { poste(m, x + 1.3, z + 0.5, b + 6.2, cu + 1.9, 0.035, GRIS); for (let k = 0; k < 6; k++) caja3(x + 1.3, z + 0.5, 0.7 - k * 0.08, 0.012, cu + 1.3 + k * 0.1, cu + 1.312 + k * 0.1, GRIS, MAT.metal, 0.9); }); }


  // pilar de obra ante Castillo 24: basamento, fuste con la cruz de hierro en su cara de poniente, franja verde y amarilla, hornacina y lazo de forja
  { const x = -88.8, z = -134.4, G = -0.06, y0 = Math.min(suelo(x - 1.1, z + 1.1), suelo(x + 1.1, z - 1.1)), b = y0 + 0.95, HI = '#6b3226', u: P2 = [Math.cos(G), Math.sin(G)];
    caja3(x, z, 2.2, 2.2, y0 - 0.6, b, '#b3a48d', MAT.enfoscado, G);
    const an = (h0: number, h1: number, r0: number, r1: number, c: string, mat: number, tipo = 0) => {
      const e = (sx: number, sz: number, r: number, h: number): V3 => [x + (sx * u[0] - sz * u[1]) * r, b + h, z + (sx * u[1] + sz * u[0]) * r];
      for (const [a, q] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) { const A = e(a[0], a[1], r0, h0), C = e(q[0], q[1], r0, h0), l = Math.hypot(C[0] - A[0], C[2] - A[2]) || 1; m.marco = tipo ? { ox: A[0], oz: A[2], ux: (C[0] - A[0]) / l, uz: (C[2] - A[2]) / l, tipo, L: l } : null; m.con(mat, () => m.quad(A, C, e(q[0], q[1], r1, h1), e(a[0], a[1], r1, h1), c, [(A[0] + C[0]) / 2 - x, 0.1, (A[2] + C[2]) / 2 - z])); m.marco = null; }
      m.con(mat, () => m.quad(e(-1, -1, r1, h1), e(1, -1, r1, h1), e(1, 1, r1, h1), e(-1, 1, r1, h1), c, ARRIBA)); };
    an(0, 1.72, 0.47, 0.44, '#8f8375', MAT.enfoscado, 3); an(1.72, 1.77, 0.45, 0.45, '#4f8d80', MAT.enfoscado); an(1.77, 1.99, 0.45, 0.45, '#e0b53a', MAT.barro); an(1.99, 2.02, 0.455, 0.455, '#c9743a', MAT.enfoscado); an(2.02, 2.36, 0.42, 0.41, '#c2a88b', MAT.enfoscado);
    // cornisa y pirámide grises, con el canto roto
    { const g = (h: number, r: number, k: number, am: number): V3[] => Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.2832 + Math.PI / 4, e = r / Math.max(Math.abs(Math.cos(a - Math.PI / 4)), Math.abs(Math.sin(a - Math.PI / 4))), q = e * (1 - am * azar(i * 5 + k)), c = Math.cos(a - Math.PI / 4 + G), s = Math.sin(a - Math.PI / 4 + G); return [x + c * q, b + h + 0.03 * (azar(i * 3 + k) - 0.5), z + s * q]; }), aro = [g(2.36, 0.46, 1, 0.05), g(2.41, 0.5, 2, 0.1), g(2.47, 0.48, 3, 0.14), g(2.62, 0.28, 4, 0.2), g(2.76, 0.09, 5, 0.3)];
      m.con(MAT.piedra, () => { for (let k = 0; k + 1 < aro.length; k++) for (let i = 0; i < 12; i++) { const j = (i + 1) % 12, A = aro[k][i]; m.quad(A, aro[k][j], aro[k + 1][j], aro[k + 1][i], matiz('#8a8276', azar(i * 7 + k * 3), 0.16), [A[0] - x, k > 1 ? 0.5 : 0, A[2] - z]); } const T = aro[4]; for (let i = 1; i < 11; i++) m.tri(T[0], T[i], T[i + 1], '#8a8276', ARRIBA); }); }
    // cara de poniente
    const P = frente([x - u[0] * 0.455 + u[1] * 0.5, z - u[1] * 0.455 - u[0] * 0.5], [x - u[0] * 0.455 - u[1] * 0.5, z - u[1] * 0.455 + u[0] * 0.5]), S = 0.5, hi = (s0: number, s1: number, h0: number, h1: number) => caja(P, s0, s1, b + h0, b + h1, -0.03, 0.05, HI, MAT.metal);
    m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 3, L: P.L }; m.con(MAT.enfoscado, () => m.quad(P.en(S - 0.46, b, 0.022), P.en(S + 0.46, b, 0.022), P.en(S + 0.44, b + 1.71, -0.004), P.en(S - 0.44, b + 1.71, -0.004), '#c49a78', [P.nx, 0, P.nz])); m.marco = null;
    hi(S - 0.025, S + 0.025, 0.66, 1.63); hi(S - 0.08, S + 0.08, 0.64, 0.69); hi(S - 0.08, S + 0.08, 1.6, 1.65); hi(S - 0.25, S + 0.25, 1.385, 1.435); for (const v of [-0.235, 0.235]) hi(S + v - 0.02, S + v + 0.02, 1.33, 1.49);
    // juntas del azulejo, y hornacina blanca por dentro con las esquinas de ladrillo visto
    for (const e of [-0.225, 0, 0.225]) caja(P, S + e - 0.004, S + e + 0.004, b + 1.775, b + 1.985, 0, 0.008, '#a98a3c', MAT.enfoscado);
    m.con(MAT.enfoscado, () => { P.plano(m, S - 0.12, S + 0.12, b + 2.08, b + 2.3, 0.046, '#ece8de'); for (const [a0, a1, h0, h1] of [[-0.14, 0.14, 2.3, 2.33], [-0.14, 0.14, 2.05, 2.08], [-0.14, -0.12, 2.08, 2.3], [0.12, 0.14, 2.08, 2.3]]) P.caja(m, S + a0, S + a1, b + h0, b + h1, 0, 0.075, '#b9a288'); }); caja(P, S - 0.12, S + 0.12, b + 2.245, b + 2.3, 0.047, 0.05, '#8d8a83', MAT.enfoscado);
    m.con(MAT.barro, () => { for (const v of [-1, 1]) for (let k = 0; k < 5; k++) { const w = k % 2 ? 0.09 : 0.15, e = S + v * 0.42, o = e - v * w; P.caja(m, Math.min(e, o), Math.max(e, o), b + 2.035 + k * 0.064, b + 2.09 + k * 0.064, 0, 0.05, k % 2 ? '#a5623f' : '#995838'); } });
    // forja del remate: cuatro lazos en flor sobre su vástago
    m.con(MAT.metal, () => { P.caja(m, S - 0.012, S + 0.012, b + 2.7, b + 3.02, -0.47, -0.446, HI); for (let l = 0; l < 4; l++) { const g0 = (l * Math.PI) / 2 + Math.PI / 4, cx = S + 0.1 * Math.cos(g0), cy = b + 3.06 + 0.1 * Math.sin(g0), e = (q: number): P2 => { const a = (q / 10) * 6.2832, u_ = 0.1 * Math.cos(a), w_ = 0.055 * Math.sin(a); return [cx + u_ * Math.cos(g0) - w_ * Math.sin(g0), cy + u_ * Math.sin(g0) + w_ * Math.cos(g0)]; }; for (let k = 0; k < 10; k++) { const [a0, h0] = e(k), [a1, h1] = e(k + 1); barra(P.en(a0, h0, -0.458), P.en(a1, h1, -0.458), 0.007, HI); } } });
    choca(x, z, 1.1);
    // poyo de hormigón al pie de la fachada, que muere contra la cuesta
    const Q = frente([-95.8, -137.7], [-87.6, -138.8]), cota = (s: number) => { const p = Q.en(s, 0, 0.6); return suelo(p[0], p[2]); }, q0 = Q.en(0, 0, 0.4), q1 = Q.en(3.35, 0, 0.4);
    caja(Q, 0.02, 3.35, cota(0) - 0.4, Math.max(cota(3.3) + 0.1, cota(0) + 0.5), 0.01, 0.36, '#b3a48d', MAT.hormigon); segs.push([q0[0], q0[2], q1[0], q1[2]]);
    // revoco a parches y ventana alta cegada
    const y = suelo(-91.7, -137.6), parche = (s: number, h: number, w: number, a: number, c: string, k: number) => m.con(MAT.enfoscado, () => {
      // Desconchado de borde comido y difuminado: cinco capas del mismo contorno irregular, de la pared al color del parche.
      const N = 72, onda = (i: number, n: number, o: number) => { const u = (i / N) * n, b = Math.floor(u), r = u - b, z = r * r * (3 - 2 * r); return azar(o + k * 31 + (b % n)) * (1 - z) + azar(o + k * 31 + ((b + 1) % n)) * z - 0.5; };
      for (let j = 0; j < 5; j++) {
        const q: P2[] = [], esc = 1.14 - j * 0.07;
        for (let i = 0; i < N; i++) { const g = (i / N) * 6.2832, e = esc * (1 + 0.42 * onda(i, 7, 100) + 0.26 * onda(i, 17, 300) + 0.16 * onda(i, 36, 500 + j * 40)); q.push([Math.max(0.05, Math.min(8.2, s + Math.cos(g) * w * 1.12 * e)), y + h + Math.sin(g) * a * 1.12 * e]); }
        poli(Q, q, 0.006 + j * 0.0025, '#' + new Color('#b79274').lerp(new Color(c), (j + 1) / 5).getHexString());
      }
    });
    parche(0.55, 5.4, 0.42, 0.75, '#c3bbab', 1); parche(0.85, 1.4, 0.55, 1.1, '#bfb7a7', 2); parche(3, 2.35, 0.3, 0.55, '#c4bcac', 3); parche(5.45, 4.6, 0.42, 0.7, '#c1b9a8', 4); parche(5.7, 2.5, 0.5, 0.42, '#a96a45', 5); parche(7.55, 1.2, 0.45, 0.5, '#ae7049', 6);
    caja(Q, 1.6, 2.4, y + 4.25, y + 5.25, 0.005, 0.02, '#d9cdbd', MAT.enfoscado); caja(Q, 1.52, 2.48, y + 5.25, y + 5.33, 0, 0.05, '#a98664', MAT.enfoscado); caja(Q, 1.52, 2.48, y + 4.18, y + 4.25, 0, 0.06, '#a98664', MAT.enfoscado); }
  // Manchas de revoco o de piedra a la vista con la forma de la foto, recortadas por los huecos (s0, s1, y0, y1) para no taparlos.
  { const mancha = (s: number, y: number, w: number, a: number, k: number, d: number, huecos: number[][], lim: number[], pinta: (q: P2[], d: number) => void, am = 1) => {
      const N = 64, onda = (i: number, n: number, o: number) => { const u = (i / N) * n, b = Math.floor(u), r = u - b, z = r * r * (3 - 2 * r); return azar(o + k * 37 + (b % n)) * (1 - z) + azar(o + k * 37 + ((b + 1) % n)) * z - 0.5; };
      const borde: P2[] = Array.from({ length: N }, (_, i) => { const g = (i / N) * 6.2832, c = Math.cos(g), q = Math.sin(g), e = (1 + am * (0.3 * onda(i, 6, 900) + 0.22 * onda(i, 15, 1300) + 0.12 * onda(i, 32, 1700))) / Math.pow(Math.pow(Math.abs(c), 3) + Math.pow(Math.abs(q), 3), 1 / 3); return [s + c * w * e, y + q * a * e]; });
      // El paramento libre, en rectángulos: entre canto y canto de hueco, y de cada tira lo que queda por encima y por debajo.
      const xs = [lim[0], lim[1], ...huecos.flatMap((h) => [h[0], h[1]])].filter((v) => v >= lim[0] && v <= lim[1]).sort((p, q) => p - q);
      const corta = (q: P2[], e: 0 | 1, v: number, sg: number) => { const o: P2[] = []; q.forEach((A, i) => { const B = q[(i + 1) % q.length], da = (A[e] - v) * sg, db = (B[e] - v) * sg; if (da >= 0) o.push(A); if (da * db < 0) { const f = da / (da - db); o.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]); } }); return o; };
      for (let i = 0; i + 1 < xs.length; i++) { const x0 = xs[i], x1 = xs[i + 1]; if (x1 - x0 < 0.01) continue; let y0 = lim[2];
        for (const h of [...huecos.filter((q) => q[0] < x1 - 0.005 && q[1] > x0 + 0.005).sort((p, q) => p[2] - q[2]), [0, 0, lim[3], lim[3]]]) { if (h[2] - y0 > 0.01) { let q = borde; for (const [e, v, g] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, h[2], -1]] as [0 | 1, number, number][]) q = corta(q, e, v, g); if (q.length > 2) pinta(q, d); } y0 = Math.max(y0, h[3]); } } };
    // San Pedro 47: piedra anaranjada con revoco ocre en arco sobre la ventana baja, bandas claras en los huecos altos y cemento gris a la derecha (foto del Catastro)
    { const P = frente([115.2, -116.8], [118.2, -123.7]), y = 6.26, L = [0.02, P.L - 0.02, y - 0.3, y + 5.2];
      const H = [[1.42, 1.2, 1.04, 2.24], [3.57, 1.01, 0.19, 2.42], [6.74, 0.77, 1.02, 2.22], [3.53, 0.96, 3.72, 4.9], [6.57, 0.87, 3.72, 4.9], [3.57, 0.36, 2.52, 2.86]].map(([s, w, h0, h1]) => [s - w / 2 - 0.03, s + w / 2 + 0.03, y + h0 - 0.08, y + h1 + 0.03]);
      ([[1.3, 1.5, 1.2, 1.6, '#cdb68e'], [3.5, 4.3, 0.95, 1.25, '#d6c19c'], [6.75, 4.5, 0.75, 0.9, '#d6c19c'], [5.95, 1.15, 0.9, 1.0, '#d0b48e'], [2.85, 1.3, 0.28, 1.3, '#cfb994'], [1.2, 0.2, 1.2, 0.45, '#a89d86'], [4.5, 2.7, 1.6, 0.26, '#a5a094'], [6.5, 3.0, 0.95, 0.68, '#a29e92']] as [number, number, number, number, string][])
        .forEach(([s, h, w, a, c], k) => mancha(s, y + h, w, a, k, 0.008 + k * 0.0035, H, L, (q, d) => m.con(MAT.enfoscado, () => poli(P, q, d, c)))); }
    // Tapia del 26 (parcela 1330107): piedra rojiza asomando entre las dos puertas y a la derecha del portón (foto del Catastro y Street View de abril de 2024)
  }
  // placas de calle (pared, sitio y texto de cada una en calle.json) y números de portal que van en otra pared
  {
    // Azulejo de calle: marco azul y fondo blanco de esquinas redondeadas; las líneas se reparten el alto libre por igual.
    for (const q of DE_CALLE.placas) { const a = (q.r * Math.PI) / 180, P = hacia(q.x, q.z, [q.x + Math.sin(a), q.z - Math.cos(a)]), y = suelo(q.x, q.z) + q.h, k = Math.min(1, q.a / 0.34), e = 0.026 * k, r = 0.04 * k, oculta = -(q.f ?? 0) - 0.02; caja(P, -q.w / 2, q.w / 2, y, y + q.a, oculta, 0.022, '#2f3d86', MAT.plastico);
      const X = q.w / 2 - e, Y = q.a / 2 - e, c = y + q.a / 2, fondo: P2[] = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([u, v, g]) => [0, 1, 2, 3].map((n): P2 => { const o = ((g + n / 3) * Math.PI) / 2; return [u * (X - r) + Math.cos(o) * r, c + v * (Y - r) + Math.sin(o) * r]; })); m.con(MAT.plastico, () => { P.plano(m, -X, X, c - Y, c + Y, 0.0245, '#b5653f'); poli(P, fondo.map(([a, b]): P2 => [a * 0.965, c + (b - c) * 0.95]), 0.027, '#f2efe6'); });
      const hueco = (2 * Y - q.tam.reduce((s, v) => s + v, 0)) / (q.l.length + 1); let t = c + Y; q.l.forEach((w, i) => { t -= hueco + q.tam[i]; texto(P, w, 0, t, q.tam[i], 0.032, '#2f3d86', true, 2 * X - 0.05); }); }
    // Real 29: tablero blanco sin marco, con dos tornillos y el nombre grabado (Street View, abril de 2024)
    // consultorio: panel de la Junta de Castilla y León (Street View, abril de 2024): tira dorada, paño rojo con el emblema y la letra en blanco, y faldón blanco cuyo texto no se lee
    { const P = frente([-111.3, -32.9], [-109.9, -20.2]), s = 4.5, [x, , z] = P.en(s, 0, 0.5), y = suelo(x, z) + 1.55, B = '#f3efe9', e = (a: number, b: number, c: number, f: number): P2[] => [[s + a, y + c], [s + b, y + c], [s + b, y + f], [s + a, y + f]]; caja(P, s - 0.2, s + 0.2, y, y + 0.6, -0.02, 0.02, '#e9e6e0', MAT.plastico);
      m.con(MAT.plastico, () => { poli(P, e(-0.2, 0.2, 0.2, 0.555), 0.023, '#b32432'); poli(P, e(-0.2, 0.2, 0.555, 0.6), 0.023, '#c9a24a'); poli(P, [[s - 0.15, y + 0.41], [s - 0.105, y + 0.37], [s - 0.06, y + 0.41], [s - 0.06, y + 0.48], [s - 0.15, y + 0.48]], 0.026, B); for (const q of [-0.14, -0.115, -0.09]) poli(P, e(q, q + 0.018, 0.49, 0.515), 0.026, B); poli(P, e(-0.108, -0.102, 0.385, 0.48), 0.028, '#b32432'); poli(P, e(-0.15, -0.06, 0.442, 0.448), 0.028, '#b32432'); });
      texto(P, 'Junta de', s + 0.07, y + 0.335, 0.045, 0.026, B, true, 0.2); texto(P, 'Castilla y León', s, y + 0.265, 0.045, 0.026, B, true, 0.34); }
    { const P = frente([58.5, -121.9], [67.1, -134.2]), s = 0.62, [x, , z] = P.en(s, 0, 0.5), y = suelo(x, z) + 2.55; caja(P, s - 0.3, s + 0.3, y, y + 0.27, -0.02, 0.02, '#efede8', MAT.plastico); texto(P, 'CALLE REAL', s, y + 0.135, 0.07, 0.022, '#4a4646', true, 0.44); m.con(MAT.metal, () => { for (const k of [-0.265, 0.265]) disco(P, s + k, y + 0.145, 0.014, 0.023, '#5c5a57', 8); }); } 
    for (const q of SUELTOS) { const P = frente(q.izq, q.der), [x, , z] = P.en(q.s, 0, 0.5); azulejoNumero(m, (a, y, d) => P.en(q.s + a, y, d), [P.nx, 0, P.nz], q.no, suelo(x, z) + q.h, q.d ?? 0); } }
  // arbusto trepador entre la puerta y la cochera de Carralgarbe 12, y sus dos tiestos (foto del Catastro)
  { const T = ['#3f5530', '#4d6638', '#5d7544', '#36482a'], x = 39.35, z = 13.95, y = suelo(x, z); m.con(MAT.madera, () => { for (const [q, r] of [[-0.12, 0.1], [0.08, -0.06], [0.16, 0.08]]) barra([x + q * 0.4, y - 0.1, z + r * 0.4], [x + q, y + 1.3, z + r], 0.018, '#5b4a38'); });
    m.con(MAT.hoja, () => { for (const [dx, dy, r] of [[0, 1.35, 0.5], [0.16, 2.0, 0.42], [-0.2, 1.75, 0.38]] as const) hojas(m, Math.round(620 * r), x * 3 + dy, 0.15, T, (a, b) => { const g = a * 6.283, s = b * 1.9 - 0.95, k = Math.sqrt(Math.max(0, 1 - s * s)); return { p: [x + dx + Math.cos(g) * k * r, y + dy + s * r * 1.15, z + Math.sin(g) * k * Math.min(r, 0.3)], n: [Math.cos(g) * k, s, Math.sin(g) * k] }; }); });
  }
  { const P = frente([47, 12.3], [39.9, 11.2]), y = suelo(39.9, 11) + 1.45; caja(P, P.L - 0.55, P.L - 0.2, y, y + 0.3, 0, 0.12, '#1f2022', MAT.metal); }
  // banco negro del parque y foco de la nave de San Pedro
  for (const q of DE_CALLE.bancos) { const a = (q.r * Math.PI) / 180, P = hacia(q.x, q.z, [q.x + Math.sin(a), q.z - Math.cos(a)]), y = suelo(q.x, q.z) + 0.13; m.con(MAT.metal, () => { for (const d of [0.08, 0.2, 0.32, 0.44]) P.caja(m, -0.85, 0.85, y + 0.42, y + 0.45, d - 0.045, d + 0.045, NEGRO); for (const h of [0.54, 0.66, 0.78]) P.caja(m, -0.85, 0.85, y + h, y + h + 0.08, 0, 0.03, NEGRO); for (const e of [-0.78, 0.73]) { P.caja(m, e, e + 0.05, y - 0.1, y + 0.86, -0.03, 0.02, NEGRO); P.caja(m, e, e + 0.05, y - 0.1, y + 0.62, 0.44, 0.49, NEGRO); P.caja(m, e, e + 0.05, y + 0.6, y + 0.64, 0, 0.49, NEGRO); } }); const p = [P.en(-0.85, 0, 0), P.en(0.85, 0, 0), P.en(0.85, 0, 0.5), P.en(-0.85, 0, 0.5)]; p.forEach((v, k) => segs.push([v[0], v[2], p[(k + 1) % 4][0], p[(k + 1) % 4][2]])); }
  for (const q of DE_CALLE.focos) { const P = hacia(q.x, q.z, q.hacia), y = suelo(q.x, q.z) + q.h; m.con(MAT.metal, () => { P.caja(m, -0.025, 0.025, y - 0.3, y + q.alto, -0.025, 0.025, GRIS); P.caja(m, -0.16, 0.16, y + q.alto - 0.05, y + q.alto + 0.2, 0, 0.12, '#5b6064'); P.caja(m, -0.13, 0.13, y + q.alto - 0.02, y + q.alto + 0.17, 0.12, 0.13, '#f4efda'); }); }
  // mazos de cables que cruzan de la esquina de la casa blanca a la fachada de Real 1 (extremos en pared; flecha estimada)
  { const A = frente([-80.7, -40.5], [-86, -44.3]), R1 = frente([-74.4, -52.4], [-63.5, -57.2]), a0 = suelo(-86, -44.3), b0 = suelo(-74, -51.6);
    for (const [sa, ha, sb, hb, fl, g] of [[A.L - 0.25, 6.2, 3.6, 5.35, 0.5, 0.03], [A.L - 0.25, 6.1, 3.7, 5.25, 0.52, 0.03], [A.L - 0.5, 6.25, 0.25, 6.0, 0.35, 0.012]]) { cable(A.en(sa, a0 + ha, 0.06), R1.en(sb, b0 + hb, 0.06), fl, g); for (const [P, s, y] of [[A, sa, a0 + ha], [R1, sb, b0 + hb]] as [Pared, number, number][]) caja(P, s - 0.03, s + 0.03, y - 0.05, y + 0.05, 0, 0.08, '#2a2a2c', MAT.metal); }
    // el mazo sigue grapado a la fachada de Real 1
    caja(R1, 3.6, R1.L - 0.1, b0 + 5.25, b0 + 5.32, 0.02, 0.06, '#2a2a2c', MAT.plastico); }
  // silos metálicos con su torre elevadora, a la entrada del pueblo
  for (const [x, z, r, h] of [[-403, -114.8, 3.1, 10.5], [-408.3, -111.3, 3.1, 10.5], [-410.7, -105.2, 1.8, 7], [-409, -98, 4.2, 9]]) { const y0 = suelo(x, z); m.con(MAT.metal, () => { const N = 20, v = (k: number, q: number, e: number): V3 => [x + Math.cos((k / N) * 6.283) * q, y0 + e, z + Math.sin((k / N) * 6.283) * q]; for (let k = 0; k < N; k++) { const n: V3 = [Math.cos(((k + 0.5) / N) * 6.283), 0, Math.sin(((k + 0.5) / N) * 6.283)]; for (let e = 0; e < h; e += 0.9) m.quad(v(k, r, e), v(k + 1, r, e), v(k + 1, r, Math.min(h, e + 0.9)), v(k, r, Math.min(h, e + 0.9)), matiz('#a9b0b3', azar(Math.round(e) + k * 3), 0.06), n); m.tri(v(k, r + 0.1, h), v(k + 1, r + 0.1, h), [x, y0 + h + 1.5, z], '#9aa2a6', [n[0], 1.2, n[2]]); } }); choca(x, z, r * 0.8); }
  { const x = -411, z = -108, y0 = suelo(x, z); m.con(MAT.metal, () => poste(m, x, z, y0, y0 + 17, 0.55, '#8c4a34')); choca(x, z, 0.4); }
  void barandilla; void abeto; void mata; void redonda; void grande; void cedro; void enPoli; void roca; void junco; void paso; void cebra; void trazos; void direccion; void patas; void arbusto; void texto;

}
