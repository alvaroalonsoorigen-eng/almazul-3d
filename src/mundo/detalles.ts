/** Plaza Mayor, atrio de la iglesia, frontón y pista deportiva de Almazul.
 *  Situado con Street View (abril de 2024 y julio de 2018), fotos del Catastro y ortofoto del IGN. Las medidas son estimadas sobre esas imágenes. */
import { anotaCable, faldonCerrado } from './bordes';
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { arbusto, hojas, poste } from './piezas';
import { Pared } from './pared';
import type { Segmento } from './edificios';
import { ATRIO, cotaAtrio } from './monumentos';
import { COTA_GRADA } from './propio';

export type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
const ARRIBA: V3 = [0, 1, 0], GRIS = '#9aa0a4', NEGRO = '#22252a';
const FIRME = 0.175, PINTURA = 0.2;

// Letras de trazo sobre una cuadrícula de 4 x 6: cada trazo es una lista de puntos «xy».
const L: Record<string, string> = {
  A: '00 26 40|12 32', B: '00 06 36 45 44 33 03|33 42 41 30 00', C: '45 36 16 05 01 10 30 41', D: '00 06 26 44 42 20 00', E: '40 00 06 46|03 33', H: '00 06|40 46|03 43', I: '20 26', J: '46 41 30 10 01', L: '06 00 40',
  M: '00 06 23 46 40', N: '00 06 40 46', O: '10 01 05 16 36 45 41 30 10', P: '00 06 36 45 44 33 03', R: '00 06 36 45 44 33 03|23 40', S: '01 10 30 41 42 33 13 04 05 16 36 45', T: '06 46|20 26', U: '06 01 10 30 41 46', V: '06 20 46', Y: '06 23 46|20 23', '-': '13 33',
  '0': '10 01 05 16 36 45 41 30 10', '1': '15 26 20', '2': '05 16 36 45 44 00 40', '3': '05 16 36 45 44 33 42 41 30 10 01|13 33', '4': '30 36 02 42', '6': '45 36 16 05 01 10 30 41 42 33 03', '7': '06 46 10', '8': '13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33',
};
/** Ventanas de la casa de los dos escudos: centro y ancho en metros desde la esquina izquierda, y alturas sobre la calle. */
const HOSPITAL = [[3.3, 1.2], [10.6, 1.2]], HOSPITAL_ALTA = [[3.3, 1.2], [6.45, 1.1], [10.6, 1.2]], ALTURA_H = [0.95, 2.35, 4.2, 5.6];
export function detalles(suelo: Suelo, m: Malla, segs: Segmento[]) {
  /** Pared mirando a un lado: s de izquierda a derecha vista desde fuera. */
  const frente = (izq: P2, der: P2) => { const l = Math.hypot(der[0] - izq[0], der[1] - izq[1]), p = new Pared(izq[0], izq[1], (der[0] - izq[0]) / l, (der[1] - izq[1]) / l, l); p.nx = -p.uz; p.nz = p.ux; return p; };
  /** Panel centrado en (x, z) cuya cara mira al punto h. */
  const hacia = (x: number, z: number, h: P2) => { const l = Math.hypot(h[0] - x, h[1] - z), nx = (h[0] - x) / l, nz = (h[1] - z) / l, p = new Pared(x, z, nz, -nx, 1); p.nx = nx; p.nz = nz; return p; };
  const texto = (P: Pared, t: string, s: number, y: number, h: number, d: number, c: string, centro = true) => {
    const u = h / 6, paso = u * 5.4, g = h * 0.075; let x0 = centro ? s - (t.length * paso - u * 1.4) / 2 : s;
    m.con(MAT.plastico, () => { for (const ch of t) {
      for (const tr of (L[ch === 'Ñ' ? 'N' : ch] ?? '').split('|').filter(Boolean)) { const q = tr.split(' ').map((v): P2 => [x0 + +v[0] * u, y + +v[1] * u]);
        for (let k = 0; k + 1 < q.length; k++) { const [a, b] = [q[k], q[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), px = (-(b[1] - a[1]) / l) * g, py = ((b[0] - a[0]) / l) * g, ex = ((b[0] - a[0]) / l) * g, ey = ((b[1] - a[1]) / l) * g;
          m.quad(P.en(a[0] - ex + px, a[1] - ey + py, d), P.en(b[0] + ex + px, b[1] + ey + py, d), P.en(b[0] + ex - px, b[1] + ey - py, d), P.en(a[0] - ex - px, a[1] - ey - py, d), c, [P.nx, 0, P.nz]); } }
      if (ch === 'Ñ') P.plano(m, x0 + u, x0 + 3 * u, y + 7 * u, y + 7 * u + 2 * g, d, c);
      x0 += paso;
    } });
  };
  const disco = (P: Pared, s: number, y: number, r: number, d: number, c: string, n = 24) => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2; m.tri(P.en(s, y, d), P.en(s + Math.cos(a) * r, y + Math.sin(a) * r, d), P.en(s + Math.cos(b) * r, y + Math.sin(b) * r, d), c, [P.nx, 0, P.nz]); } };
  const poli = (P: Pared, q: P2[], d: number, c: string) => { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) m.tri(P.en(q[i][0], q[i][1], d), P.en(q[j][0], q[j][1], d), P.en(q[k][0], q[k][1], d), c, [P.nx, 0, P.nz]); };
  const palo = (x: number, z: number, h: number, g = 0.06, c = GRIS, y0 = -0.3) => { m.con(MAT.metal, () => poste(m, x, z, suelo(x, z) + y0, suelo(x, z) + h, g, c)); segs.push([x - 0.08, z, x + 0.08, z], [x, z - 0.08, x, z + 0.08]); };

  // ---- suelos ----
  const corta = (q: P2[], eje: 0 | 1, v: number, mayor: boolean): P2[] => { const o: P2[] = [], f = (p: P2) => (mayor ? p[eje] - v : v - p[eje]); q.forEach((p, k) => { const n = q[(k + 1) % q.length], a = f(p), b = f(n); if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); return o; };
  /** Suelo recortado por un contorno cualquiera, en triángulos pequeños que siguen el terreno. */
  const firme = (r: P2[], sobre: number, mat: number, c: string, C = 2) => m.con(mat, () => {
    if (sobre > 0.075 && sobre <= FIRME + 0.005) faldonCerrado(m, r, suelo, sobre, c, mat); else if (sobre > FIRME + 0.05) faldonCerrado(m, r, suelo, sobre, c, mat, true);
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
  const acera = (borde: P2[], muro: P2[], c = '#8f8a80', mat: number = MAT.hormigon, cb = '#a9a294') => {
    firme([...borde, ...[...muro].reverse()], FIRME + ALTO, mat, c, 1.2);
    const [cx, cz] = [muro[0], muro[muro.length - 1]].reduce((s, p) => [s[0] + p[0] / 2, s[1] + p[1] / 2], [0, 0]);
    m.con(MAT.piedra, () => { const f = parte(borde, 1); for (let k = 0; k + 1 < f.length; k++) { const a = f[k].p, b = f[k + 1].p, u = f[k].u; let n: P2 = [-u[1], u[0]]; if ((cx - a[0]) * n[0] + (cz - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
      const j = 0.012, A: P2 = [a[0] + u[0] * j, a[1] + u[1] * j], B: P2 = [b[0] - u[0] * j, b[1] - u[1] * j], v = (p: P2, o: number, h: number): V3 => [p[0] + n[0] * o, suelo(...p) + FIRME + h, p[1] + n[1] * o], t = matiz(cb, azar(k * 3 + a[0]), 0.1);
      m.quad(v(A, 0, ALTO + 0.01), v(B, 0, ALTO + 0.01), v(B, 0.17, ALTO), v(A, 0.17, ALTO), t, ARRIBA); m.quad(v(A, 0.17, ALTO), v(B, 0.17, ALTO), v(B, 0.19, -0.1), v(A, 0.19, -0.1), t, [n[0], 0, n[1]]); } });
  };
  const tapa = (x: number, z: number, r = 0.34) => m.con(MAT.metal, () => { const y = suelo(x, z) + PINTURA; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, e = (t: number, q: number, h = 0): V3 => [x + Math.cos(t) * q, y + h, z + Math.sin(t) * q]; m.quad(e(a, r), e(b, r), e(b, r - 0.05), e(a, r - 0.05), '#6d6a66', ARRIBA); m.tri(e(a, r - 0.05), e(b, r - 0.05), [x, y, z], k % 2 ? '#47474a' : '#525256', ARRIBA); } });

  // ---- mobiliario ----
  /** Señal de dirección blanca en flecha, sobre dos postes. */
  const direccion = (x: number, z: number, cam: P2, y: number, l1: string, l2: string, km: string, izq: boolean, via = '', w = 1.45) => {
    const P = hacia(x, z, cam), b = suelo(x, z) + y, H = via ? 0.52 : 0.4, a = w / 2, k = izq ? -1 : 1, f = (d: number, e: number): P2[] => [[-a * k + e * k, b + e], [(a - 0.2) * k - e * 0.4 * k, b + e], [a * k - e * k, b + H / 2], [(a - 0.2) * k - e * 0.4 * k, b + H - e], [-a * k + e * k, b + H - e]].map((q) => [q[0], q[1] + d * 0] as P2);
    m.con(MAT.plastico, () => { poli(P, f(0, 0), 0.03, NEGRO); poli(P, f(0, 0.018), 0.036, '#f3f2ee'); }); m.con(MAT.metal, () => { const q = f(0, 0); q.forEach((p, i) => { const n = q[(i + 1) % q.length]; m.quad(P.en(p[0], p[1], 0.03), P.en(n[0], n[1], 0.03), P.en(n[0], n[1], 0), P.en(p[0], p[1], 0), '#8d9296'); }); const Q = new Pared(P.x, P.z, P.ux, P.uz, 1); Q.nx = -P.nx; Q.nz = -P.nz; poli(Q, q, 0, '#a5a9ab'); });
    const c = -0.06 * k; if (via) { P.plano(m, c - 0.3, c + 0.3, b + 0.36, b + 0.49, 0.038, '#e6b422'); texto(P, via, c, b + 0.39, 0.07, 0.041, NEGRO); }
    texto(P, l1, c, b + 0.2, 0.11, 0.041, NEGRO); texto(P, l2, c, b + 0.07, 0.07, 0.041, NEGRO); texto(P, km, (a - 0.3) * k, b + 0.13, 0.13, 0.041, NEGRO);
  };
  const patas = (x: number, z: number, cam: P2, h: number, s = 0.45) => { const P = hacia(x, z, cam); for (const q of [-s, s]) { const [a, , b] = P.en(q, 0, -0.04); palo(a, b, h, 0.07); } };
  /** Señal azul de paso de peatones. */
  const paso = (x: number, z: number, cam: P2, h = 2.3) => { palo(x, z, h + 0.3); const P = hacia(x, z, cam), y = suelo(x, z) + h; m.con(MAT.plastico, () => { P.caja(m, -0.3, 0.3, y - 0.3, y + 0.3, 0.04, 0.06, '#1f56a8'); poli(P, [[-0.21, y - 0.19], [0.21, y - 0.19], [0, y + 0.2]], 0.064, '#f2f2ee'); disco(P, 0, y + 0.075, 0.03, 0.067, NEGRO, 10); poli(P, [[-0.03, y + 0.04], [0.03, y + 0.04], [0.025, y - 0.05], [-0.025, y - 0.05]], 0.067, NEGRO); poli(P, [[-0.025, y - 0.05], [0, y - 0.05], [-0.05, y - 0.15], [-0.08, y - 0.15]], 0.067, NEGRO); poli(P, [[0, y - 0.05], [0.025, y - 0.05], [0.08, y - 0.15], [0.05, y - 0.15]], 0.067, NEGRO); for (let k = 0; k < 4; k++) P.plano(m, -0.15 + k * 0.08, -0.11 + k * 0.08, y - 0.185, y - 0.165, 0.067, NEGRO); }); };
  const redonda = (P: Pared, y: number, r: number, fondo: string) => m.con(MAT.plastico, () => { disco(P, 0, y, r, 0.05, '#c9242c'); disco(P, 0, y, r * 0.8, 0.054, fondo); });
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
  /** Linterna fernandina: cuerpo de vidrio que se abre hacia arriba y sombrerete. */
  const fernandina = (x: number, y: number, z: number, e = 1) => { const an = (y0: number, y1: number, r0: number, r1: number, c: string, mat: number) => m.con(mat, () => { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2, b = a + Math.PI / 2, v = (t: number, r: number, h: number): V3 => [x + Math.cos(t) * r * e, y + h * e, z + Math.sin(t) * r * e]; m.quad(v(a, r0, y0), v(b, r0, y0), v(b, r1, y1), v(a, r1, y1), c, [Math.cos((a + b) / 2), 0.2, Math.sin((a + b) / 2)]); if (mat === MAT.vidrio) m.con(MAT.metal, () => { const w = 0.05; m.quad(v(a - w, r0 + 0.004, y0), v(a + w, r0 + 0.004, y0), v(a + w, r1 + 0.004, y1), v(a - w, r1 + 0.004, y1), NEGRO, [Math.cos(a), 0, Math.sin(a)]); }); } }); an(0, 0.06, 0.08, 0.17, NEGRO, MAT.metal); an(0.06, 0.5, 0.17, 0.29, '#e9e4d2', MAT.vidrio); an(0.5, 0.54, 0.33, 0.33, NEGRO, MAT.metal); an(0.54, 0.72, 0.33, 0.1, NEGRO, MAT.metal); an(0.72, 0.86, 0.05, 0.02, NEGRO, MAT.metal); };
  const caja = (P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string, mat: number) => m.con(mat, () => P.caja(m, a, b, y0, y1, d0, d1, c));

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
  const caja3 = (x: number, z: number, a: number, b: number, y0: number, y1: number, c: string, mat: number, giro = 0) => { const u: P2 = [Math.cos(giro), Math.sin(giro)], P = frente([x - u[0] * a / 2, z - u[1] * a / 2], [x + u[0] * a / 2, z + u[1] * a / 2]); caja(P, 0, a, y0, y1, -b / 2, b / 2, c, mat); };
  const choca = (x: number, z: number, r: number) => segs.push([x - r, z - r, x + r, z - r], [x + r, z - r, x + r, z + r], [x + r, z + r, x - r, z + r], [x - r, z + r, x - r, z - r]);
  /** Árbol grande: tronco, ramas maestras y copa de hojas sueltas. */
  const grande = (x: number, z: number, h: number, r: number, base: number, t: string[], corteza: string, n = 3600, plana = 1) => { const y = suelo(x, z), cy = y + (h + base) / 2, ry = ((h - base) / 2) * plana;
    m.con(MAT.madera, () => { poste(m, x, z, y - 0.3, y + base + 0.8, 0.42, corteza); for (let k = 0; k < 6; k++) { const a = k * 1.05 + azar(x + k), q = r * 0.55, p0: V3 = [x, y + base * 0.8, z], p1: V3 = [x + Math.cos(a) * q, cy + ry * 0.3 * azar(k + z), z + Math.sin(a) * q], w = 0.09; for (const [ex, ez] of [[-Math.sin(a), Math.cos(a)], [Math.sin(a), -Math.cos(a)]]) m.quad([p0[0] - ex * w, p0[1], p0[2] - ez * w], [p0[0] + ex * w, p0[1], p0[2] + ez * w], [p1[0] + ex * w * 0.4, p1[1], p1[2] + ez * w * 0.4], [p1[0] - ex * w * 0.4, p1[1], p1[2] - ez * w * 0.4], corteza, [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3]); } });
    m.con(MAT.hoja, () => hojas(m, n, x * 3 + z, 0.3, t, (a, b) => { const g = a * 6.283 * 7, v = 1 - 2 * b, s = Math.sqrt(Math.max(0, 1 - v * v)), e = (0.72 + 0.3 * azar(Math.floor(a * 23) + Math.floor(b * 9) * 31 + x)) * (0.78 + 0.22 * azar(a * 999)); return { p: [x + Math.cos(g) * s * r * e, cy + v * ry * e, z + Math.sin(g) * s * r * e], n: [Math.cos(g) * s, v + 0.25, Math.sin(g) * s] }; }));
    choca(x, z, 0.28); };
  /** Muro de mampostería con albardilla, a cota de coronación dada. */
  const cerca = (l: P2[], alto: (x: number, z: number) => number, g: number, c: string, rem: string) => { for (let k = 0; k + 1 < l.length; k++) { const a = l[k], b = l[k + 1], P = frente(a, b), n = Math.max(1, Math.round(P.L / 1.1)); segs.push([...a, ...b]);
    for (let i = 0; i < n; i++) { const s0 = (P.L * i) / n, s1 = (P.L * (i + 1)) / n, [x, , z] = P.en((s0 + s1) / 2, 0, 0), y1 = alto(x, z), y0 = Math.min(suelo(x, z), y1) - 2.4;
      m.con(MAT.piedra, () => { for (const v of [1, -1]) { m.marco = { ox: a[0], oz: a[1], ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; m.quad(P.en(s0, y0, (v * g) / 2), P.en(s1, y0, (v * g) / 2), P.en(s1, y1, (v * g) / 2), P.en(s0, y1, (v * g) / 2), c, [P.nx * v, 0, P.nz * v]); } m.marco = null; P.caja(m, s0 + 0.008, s1 - 0.008, y1, y1 + 0.12, -g / 2 - 0.06, g / 2 + 0.06, matiz(rem, azar(i * 7 + a[0]), 0.1).getStyle()); if (i === 0 || i === n - 1) { P.caja(m, i ? s1 - 0.05 : 0, i ? s1 : 0.05, y0, y1, -g / 2, g / 2, c); } }); } } };

  // ==================== atrio de la iglesia ====================
  firme(ATRIO, 0.02, MAT.tierra, '#a98f72', 2); firme([[-48.6, -9.2], [-29.4, -11.4], [-29.2, -6.4], [-48.4, -5.4]], 0.05, MAT.hormigon, '#a99b8a', 2);
  { const sube = (x: number) => cotaAtrio(x) + 0.62, l: P2[] = [[-49.6, -3.3], [-48.5, -3.3], [-48.5, -1.2]]; const c: P2[] = [[-46.9, 2.2], [-46.4, 3.3], [-45.7, 4], [-44.8, 4.1]]; cerca([...l, ...c, [-37, 2.05], [-28.9, 0], [-29.1, -6]], (x) => sube(x), 0.5, '#a07c66', '#9c9080'); }
  for (let k = 0; k < 5; k++) { const x1 = -49.6 - k * 0.42, y = cotaAtrio(-49.6) - k * 0.16, P = frente([x1 - 0.42, -9.9], [x1 - 0.42, -3.5]); caja(P, 0, P.L, y - 1.4, y, -0.42, 0.03, matiz('#b29a80', azar(k * 3), 0.08).getStyle(), MAT.piedra); }
  grande(-44, -1, 9.5, 3.7, 2.4, ['#4d6a30', '#5c7b38', '#46612c', '#6b8a42'], '#5c4c40', 5200); // castaño de Indias
  abeto(-36.2, -2.2, 11, 3.1); // cedro
  grande(-31.4, -3.4, 6.2, 2.9, 2.6, ['#5b7437', '#6d8743', '#4d652f'], '#6a5848', 2600, 0.7);

  // ==================== plaza Mayor ====================
  { const T: P2[] = [[-117.5, -61.5], [-112.2, -61.9], [-105.1, -66.6], [-110.6, -75.4], [-114.6, -72.6], [-109.4, -80], [-102.2, -84.9], [-107.3, -95.6], [-103, -101], [-101.7, -97.9], [-96.7, -86], [-93.3, -79.1], [-83.3, -61.1], [-81.2, -62.1], [-77.2, -52.6], [-80, -50.5], [-99.6, -58], [-116, -57.8]], u: P2 = [0.486, 0.874], w: P2 = [-0.874, 0.486], C = 4.2;
    firme(T, 0.19, MAT.hormigon, '#b3a796', 1.6);
    // juntas de las losas de hormigón, siguiendo la fachada del Ayuntamiento, y grietas
    const giro = (p: P2): P2 => [p[0] * u[0] + p[1] * u[1], p[0] * w[0] + p[1] * w[1]], a = T.map(giro), S = [Math.min(...a.map((p) => p[0])), Math.max(...a.map((p) => p[0]))], V = [Math.min(...a.map((p) => p[1])), Math.max(...a.map((p) => p[1]))];
    const dentro = (x: number, z: number) => { let o = false; for (let i = 0, j = T.length - 1; i < T.length; j = i++) if (T[i][1] > z !== T[j][1] > z && x < ((T[j][0] - T[i][0]) * (z - T[i][1])) / (T[j][1] - T[i][1]) + T[i][0]) o = !o; return o; };
    const linea = (s0: number, t0: number, s1: number, t1: number, g: number, c: string, ond = 0) => m.con(MAT.hormigon, () => { const n = Math.ceil(Math.hypot(s1 - s0, t1 - t0) / 0.7), l = Math.hypot(s1 - s0, t1 - t0), ps = -(t1 - t0) / l, pt = (s1 - s0) / l; let ant: [V3, V3] | null = null;
      for (let k = 0; k <= n; k++) { const e = ond ? (azar(k * 13 + s0 * 7) - 0.5) * ond : 0, s = s0 + ((s1 - s0) * k) / n + ps * e, t = t0 + ((t1 - t0) * k) / n + pt * e, x = s * u[0] + t * w[0], z = s * u[1] + t * w[1]; if (!dentro(x, z)) { ant = null; continue; } const f = (v: number): V3 => { const X = x + (ps * u[0] + pt * w[0]) * v, Z = z + (ps * u[1] + pt * w[1]) * v; return [X, suelo(X, Z) + 0.197, Z]; }, q: [V3, V3] = [f(-g), f(g)]; if (ant) m.quad(ant[0], ant[1], q[1], q[0], c, ARRIBA); ant = q; } });
    for (let s = Math.ceil(S[0] / C) * C; s < S[1]; s += C) linea(s, V[0], s, V[1], 0.014, '#6b6255'); for (let t = Math.ceil(V[0] / C) * C; t < V[1]; t += C) linea(S[0], t, S[1], t, 0.014, '#6b6255');
    for (let k = 0; k < 16; k++) { const s = S[0] + (S[1] - S[0]) * azar(k * 5 + 1), t = V[0] + (V[1] - V[0]) * azar(k * 7 + 2), g = azar(k) * 6.28, l = 2 + 4 * azar(k + 9); linea(s, t, s + Math.cos(g) * l, t + Math.sin(g) * l, 0.008, '#5d554a', 0.35); }
    tapa(-94.5, -68); tapa(-99, -78); tapa(-88.5, -57.5); }
  firme([[-99.6, -58], [-80, -50.5], [-82, -45.8], [-99.9, -47.4]], 0.17, MAT.hormigon, '#b0a493', 1.6);
  // acera del Ayuntamiento, con bordillo de piedra
  acera([[-94.6, -78.5], [-84.55, -60.4]], [[-93.15, -79.25], [-83.15, -61.25]], '#a89d8f', MAT.hormigon, '#7d746a');
  // rótulo del Ayuntamiento, sobre el arco
  { const P = frente([-93.1, -79.3], [-83.1, -61.3]), y = suelo(-82.7 - 4.9, -69.7) + 0.05; for (const [a, b] of [[0, 0], [0.012, 0], [0, 0.012], [0.012, 0.012]]) texto(P, 'AYUNTAMIENTO', 11.02 + a, y + 3.5 + b, 0.27, 0.02, '#5a3f34'); }
  // rótulo blanco del Centro Social y luminoso de la esquina
  { const P = frente([-105.3, -67.2], [-110.8, -75.3]), y = suelo(-105.5, -69); caja(P, 4, 6, y + 4.5, y + 4.95, 0.02, 0.06, '#f3f3ef', MAT.plastico); texto(P, 'CENTRO SOCIAL', 5, y + 4.64, 0.17, 0.065, '#26262a'); }
  // plataforma con gradas junto al costado de Real 1
  { const P = frente([-78.7, -62.2], [-74.5, -52.5]); for (let k = 0; k < 4; k++) { const y = COTA_GRADA - k * 0.25; caja(P, k ? -0.35 * k : 0, P.L + 0.02, y - 1.6, y, k ? 1.7 + 0.38 * (k - 1) : 0, 1.7 + 0.38 * k, matiz('#aaa092', azar(k), 0.05).getStyle(), MAT.hormigon); } }
  // parque infantil
  { const AZUL = '#2f63ad', MAD = '#a9794a', y = (x: number, z: number) => suelo(x, z);
    firme([[-116, -57.4], [-100.4, -57.4], [-100.4, -47.6], [-116, -47.6]], 0.13, MAT.tierra, '#b7a386'); firme([[-108.4, -56.7], [-100.8, -56.7], [-100.8, -48.6], [-108.4, -48.6]], 0.2, MAT.asfalto, '#35353a', 1.5);
    const l: P2[] = [[-116, -57.6], [-100.2, -57.6], [-100.2, -53.8]], l2: P2[] = [[-100.2, -51.6], [-100.2, -47.4], [-110, -47.4]];
    for (const t of [l, l2]) { for (let k = 0; k + 1 < t.length; k++) { const P = frente(t[k], t[k + 1]), [mx, , mz] = P.en(P.L / 2, 0, 0); caja(P, 0, P.L, y(mx, mz) - 0.5, y(mx, mz) + 0.42, -0.1, 0.1, '#a59c8e', MAT.hormigon); const n = Math.round(P.L / 1.8), b = y(mx, mz) + 0.42; m.con(MAT.metal, () => { for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; P.caja(m, s - 0.025, s + 0.025, b, b + 0.72, -0.025, 0.025, AZUL); } for (const h of [0.34, 0.7]) P.caja(m, 0, P.L, b + h, b + h + 0.045, -0.022, 0.022, AZUL); }); segs.push([...t[k], ...t[k + 1]]); } }
    // columpio de madera de dos plazas
    { const P = frente([-106.8, -50.2], [-103.2, -50.2]), b = y(-105, -50.2) + 0.2; m.con(MAT.madera, () => { P.caja(m, 0, 3.6, b + 2.2, b + 2.32, -0.06, 0.06, MAD); for (const s of [0.05, 3.55]) for (const v of [-1, 1]) for (let k = 0; k < 8; k++) P.caja(m, s - 0.05, s + 0.05, b + k * 0.28, b + (k + 1) * 0.28, v * (0.9 - k * 0.11) - 0.05, v * (0.9 - k * 0.11) + 0.05, MAD); }); for (const s of [1.1, 2.5]) { m.con(MAT.metal, () => { for (const e of [-0.22, 0.22]) P.caja(m, s + e - 0.008, s + e + 0.008, b + 0.48, b + 2.2, -0.008, 0.008, GRIS); }); m.con(MAT.plastico, () => P.caja(m, s - 0.24, s + 0.24, b + 0.44, b + 0.48, -0.1, 0.1, NEGRO)); } segs.push([-106.8, -51, -106.8, -49.4], [-103.2, -51, -103.2, -49.4]); }
    // tobogán rojo con casita
    { const P = frente([-107.4, -54.6], [-106, -54.6]), b = y(-106.7, -54.6) + 0.2; m.con(MAT.madera, () => { for (const s of [0, 1.3]) for (const v of [-0.65, 0.65]) P.caja(m, s, s + 0.1, b, b + 2.3, v - 0.05, v + 0.05, MAD); P.caja(m, 0, 1.4, b + 1.15, b + 1.22, -0.7, 0.7, MAD); }); m.con(MAT.plastico, () => { for (const v of [1, -1]) m.quad(P.en(-0.1, b + 2.25, v * 0.85), P.en(1.5, b + 2.25, v * 0.85), P.en(1.5, b + 2.8, 0), P.en(-0.1, b + 2.8, 0), '#e9e8e2', [0, 0.7, v]); for (const v of [-0.62, 0.62]) P.caja(m, 0.1, 1.3, b + 1.22, b + 1.75, v - 0.02, v + 0.02, '#e9e8e2');
      const r = (s: number, h: number, v: number) => P.en(1.4 + s, b + h, v); for (const [a, c] of [[-0.25, 0.25]]) { m.quad(r(0, 1.2, a), r(0, 1.2, c), r(2.1, 0.28, c), r(2.1, 0.28, a), '#c4302b', ARRIBA); for (const v of [a, c]) for (const g of [1, -1]) m.quad(r(0, 1.18, v), r(2.1, 0.26, v), r(2.1, 0.42, v), r(0, 1.38, v), '#a82722', [0, 0, g]); } }); for (let k = 0; k < 5; k++) caja(P, -0.62 + k * 0.13, -0.5 + k * 0.13, b, b + 0.24 * (k + 1), -0.3, 0.3, MAD, MAT.madera); segs.push([-107.4, -55.3, -103.9, -55.3], [-107.4, -53.9, -103.9, -53.9]); }
    // balancín de muelle
    { const b = y(-102.4, -55) + 0.2; caja3(-102.4, -55, 0.16, 0.16, b, b + 0.45, '#3c3c40', MAT.metal); caja3(-102.4, -55, 0.95, 0.26, b + 0.45, b + 0.62, '#2f63ad', MAT.plastico, 0.4); caja3(-102.4, -55, 0.1, 0.24, b + 0.62, b + 0.95, '#e0a92b', MAT.plastico, 0.4); }
    // fuente de piedra en pirámide, con farol
    { const x = -98.7, z = -53, b = y(x, z) + 0.17; caja3(x, z, 2.6, 2.6, b - 0.3, b + 0.14, '#a49a8b', MAT.hormigon); m.con(MAT.piedra, () => { const t = (r0: number, r1: number, h0: number, h1: number, c: string) => { for (let k = 0; k < 4; k++) { const e = Math.PI / 4 + (k * Math.PI) / 2, f = e + Math.PI / 2, n = e + Math.PI / 4, v = (q: number, r: number, h: number): V3 => [x + Math.cos(q) * r * 1.414, b + h, z + Math.sin(q) * r * 1.414]; const A = v(e, r0, h0), B = v(f, r0, h0), l = Math.hypot(B[0] - A[0], B[2] - A[2]); m.marco = { ox: A[0], oz: A[2], ux: (B[0] - A[0]) / l, uz: (B[2] - A[2]) / l, tipo: 2, L: l }; m.quad(A, B, v(f, r1, h1), v(e, r1, h1), c, [Math.cos(n), 0.4, Math.sin(n)]); m.marco = null; } }; t(1.25, 1.12, 0.14, 0.7, '#a8845f'); t(1.12, 0.45, 0.7, 1.75, '#b08a64'); t(0.45, 0.38, 1.75, 2.1, '#a07c5c'); t(0.38, 0.02, 2.1, 2.12, '#a07c5c'); }); palo(x, z, 2.7, 0.06, NEGRO, 1.9); fernandina(x, b + 2.5, z, 0.8); choca(x, z, 1.2); }
    grande(-118.4, -55, 14.5, 5.2, 3, ['#6f8a47', '#7f9a52', '#5e783c', '#8ba45c'], '#7d7364', 6000); grande(-117.6, -45, 12.5, 4.4, 2.8, ['#6f8a47', '#7f9a52', '#5e783c'], '#7d7364', 4400);
    for (const [x, c] of [[-113.6, '#2e6b3f'], [-111.9, '#2b5fa8']] as [number, string][]) { const b = y(x, -43.6) - 0.09; caja3(x, -43.6, 1.35, 1, b + 0.12, b + 1.25, c, MAT.plastico); caja3(x, -43.6, 1.42, 1.06, b + 1.25, b + 1.36, matiz(c, 0.2, 0.2).getStyle(), MAT.plastico); choca(x, -43.6, 0.6); } }

  // ==================== frontón ====================
  { const F: P2[] = [[-35.8, 8.9], [-27.3, 5.4], [-24.5, 14.1], [-20.6, 23.9], [-31.6, 27.4], [-34.4, 21.6]]; firme(F, 0.18, MAT.hormigon, '#aaa193', 1.8);
    const az = (a: P2, b: P2) => cinta([a, b], 0.07, 0.195, MAT.enfoscado, '#4470a8', 1, 0.02), q = (t: number): [P2, P2] => [[-35.7 + 1.6 * t, 9 + 10 * t], [-27.1 + 2.9 * t, 5.6 + 9 * t]]; for (const t of [0.42, 0.8]) az(...q(t)); az([-27.6, 5.7], [-22, 22.5]);
    
    // poyo de piedra en dos tramos y barandilla azul de aspas con su roseta
    { const P = frente([-24.3, 15], [-20.9, 23.7]), b = suelo(-22.6, 19.4) + FIRME, n = 5, Z = '#2f63b0'; segs.push([-24.3, 15, -20.9, 23.7]);
      m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L: P.L }; caja(P, 0, P.L, b - 0.9, b + 0.62, 0, 0.55, '#a89a86', MAT.piedra); caja(P, 0, P.L, b - 0.9, b + 0.3, -0.5, 0, '#a19380', MAT.piedra); m.marco = null;
      m.con(MAT.metal, () => { const y0 = b + 0.62; for (let i = 0; i <= n; i++) { const q = (P.L * i) / n; P.caja(m, q - 0.022, q + 0.022, y0, y0 + 0.95, 0.24, 0.284, Z); }
        for (const h of [0.86, 0.93]) P.caja(m, 0, P.L, y0 + h, y0 + h + 0.03, 0.245, 0.279, Z);
        for (let i = 0; i < n; i++) { const p0 = (P.L * i) / n, p1 = (P.L * (i + 1)) / n, c = (p0 + p1) / 2; for (const [h0, h1] of [[0.06, 0.86], [0.86, 0.06]]) for (const v of [1, -1]) m.quad(P.en(p0, y0 + h0 - 0.012, 0.262), P.en(p1, y0 + h1 - 0.012, 0.262), P.en(p1, y0 + h1 + 0.012, 0.262), P.en(p0, y0 + h0 + 0.012, 0.262), Z, [P.nx * v, 0, P.nz * v]); P.caja(m, c - 0.09, c + 0.09, y0 + 0.37, y0 + 0.55, 0.245, 0.28, Z); } }); }
    // chapa del frontis y contrafuertes de hormigón por fuera de la pared izquierda
    { const y = suelo(-31, 9) + 0.17, P = frente([-35.8, 8.9], [-27.3, 5.4]); caja(P, 0, P.L, y + 0.86, y + 0.93, 0, 0.03, '#b58a3a', MAT.enfoscado); const Q = frente([-35.8, 8.9], [-34.3, 18.4]); for (const q of [0.3, 4.8, Q.L - 0.35]) caja(Q, q - 0.25, q + 0.25, y - 2, y + 6, 0.48, 0.95, '#96928a', MAT.hormigon); } }

  // ==================== pista deportiva ====================
  { const Q: P2[] = [[-166.6, -160.8], [-122.4, -163.6], [-123.4, -141.8], [-163, -141.2]], b = (x: number, z: number) => suelo(x, z); firme(Q, 0.12, MAT.hormigon, '#98948b', 2.5);
    const en = (s: number, t: number): P2 => [-164 + s * 0.9985 + t * 0.03, -142.2 - s * 0.03 - t * 0.9985], ln = (s0: number, t0: number, s1: number, t1: number, c = '#cfd3d2') => cinta([en(s0, t0), en(s1, t1)], 0.06, 0.135, MAT.enfoscado, c, 1.5, 0.03);
    ln(1, 1, 39, 1); ln(39, 1, 39, 18); ln(39, 18, 1, 18); ln(1, 18, 1, 1); ln(20, 1, 20, 18); for (const [s, g] of [[1, 1], [39, -1]]) { ln(s, 6.6, s + g * 5.8, 6.6, '#c9a13c'); ln(s, 12.4, s + g * 5.8, 12.4, '#c9a13c'); ln(s + g * 5.8, 6.6, s + g * 5.8, 12.4, '#c9a13c'); }
    for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.283, c = ((k + 1) / 20) * 6.283; ln(20 + Math.cos(a) * 2, 9.5 + Math.sin(a) * 2, 20 + Math.cos(c) * 2, 9.5 + Math.sin(c) * 2, '#4f7fb5'); }
    // murete y malla alta, con la puerta en el lado este
    const lado = (p: P2, r: P2, h: number) => { const P = frente(p, r), n = Math.round(P.L / 3), [mx, , mz] = P.en(P.L / 2, 0, 0), y0 = b(mx, mz) + 0.12; segs.push([...p, ...r]); caja(P, 0, P.L, y0 - 0.5, y0 + 0.22, -0.1, 0.1, '#a19b90', MAT.hormigon); m.con(MAT.metal, () => { for (let i = 0; i <= n; i++) { const s = (P.L * i) / n; P.caja(m, s - 0.035, s + 0.035, y0, y0 + h, -0.035, 0.035, '#8b9195'); } for (const e of [h * 0.55, h - 0.05]) P.caja(m, 0, P.L, y0 + e, y0 + e + 0.045, -0.02, 0.02, '#8b9195'); const f = (s: number, e: number, s2: number, e2: number) => { const g = 0.006; for (const v of [1, -1]) m.quad(P.en(s - g, y0 + e, 0), P.en(s + g, y0 + e, 0), P.en(s2 + g, y0 + e2, 0), P.en(s2 - g, y0 + e2, 0), '#a7acae', [P.nx * v, 0, P.nz * v]); }; for (let s = 0; s + h < P.L; s += 0.42) { f(s, 0.22, s + h - 0.22, h); f(s + h - 0.22, 0.22, s, h); } }); };
    lado(Q[0], Q[1], 4); lado(Q[2], Q[3], 4); lado(Q[3], Q[0], 4); lado(Q[1], [-122.95, -151.8], 4); lado([-123, -150.6], Q[2], 4);
    for (const [s, g] of [[1.3, 1], [38.7, -1]]) { const o = en(s, 9.5), P = hacia(o[0], o[1], en(20, 9.5)), y0 = b(...o) + 0.12; m.con(MAT.metal, () => { for (let k = 0; k < 10; k++) { const c = k % 2 ? '#c8372f' : '#eceae4'; for (const e of [-1.54, 1.54]) P.caja(m, e - 0.04, e + 0.04, y0 + k * 0.2, y0 + (k + 1) * 0.2, -0.04, 0.04, c); } for (let k = 0; k < 16; k++) P.caja(m, -1.58 + k * 0.1975, -1.58 + (k + 1) * 0.1975, y0 + 2, y0 + 2.08, -0.04, 0.04, k % 2 ? '#c8372f' : '#eceae4');
        const a = 0.55; P.caja(m, 2.3, 2.42, y0, y0 + 3.3, -0.1, 0.02, '#2c5ea8'); P.caja(m, 2.3 - a, 2.42, y0 + 3.2, y0 + 3.3, -0.1, 0.02, '#2c5ea8'); P.caja(m, 2.31, 2.41, y0 + 3.2, y0 + 3.3, 0, 1.2, '#2c5ea8'); }); m.con(MAT.plastico, () => { P.caja(m, 1.5, 3.22, y0 + 2.9, y0 + 3.95, 1.2, 1.24, '#ecebe6'); P.plano(m, 2.06, 2.66, y0 + 3.1, y0 + 3.14, 1.245, '#2c5ea8'); P.plano(m, 2.06, 2.66, y0 + 3.5, y0 + 3.54, 1.245, '#2c5ea8'); P.plano(m, 2.06, 2.1, y0 + 3.1, y0 + 3.54, 1.245, '#2c5ea8'); P.plano(m, 2.62, 2.66, y0 + 3.1, y0 + 3.54, 1.245, '#2c5ea8'); }); void g; const c = P.en(2.36, 0, 0); choca(c[0], c[2], 0.1); }
    farola(-121.6, -140.2, [-130, -148], 6.5, false); }


  // ==================== calle del Hospital, casa de los dos escudos ====================
  { const P = frente([-11.2, -132.8], [2.2, -132.9]), b = suelo(-4, -131.9), P1 = '#b8996f', P2_ = '#a5805c';
    m.con(MAT.piedra, () => {
      // sillares desiguales alrededor de cada ventana
      const sillares = (c: number, w: number, y0: number, y1: number) => { const a = c - w / 2, e = c + w / 2, alto = y1 - y0;
        P.caja(m, a - 0.32, e + 0.32, y1, y1 + 0.42, 0.01, 0.05, P1); P.caja(m, a - 0.36, e + 0.36, y0 - 0.24, y0 - 0.03, 0.01, 0.055, P2_);
        for (const v of [-1, 1]) [[0, 0.52, 0.42], [0.52, 1, 0.3]].forEach(([f0, f1, l], k) => { const s0 = v < 0 ? a - l : e, s1 = v < 0 ? a : e + l; P.caja(m, s0, s1, y0 - 0.03 + f0 * alto + (k ? 0.01 : 0), y0 + f1 * alto, 0.01, 0.05, k ? P1 : P2_); }); };
      for (const [s, w] of HOSPITAL) sillares(s, w, b + ALTURA_H[0], b + ALTURA_H[1]);
      for (const [s, w] of HOSPITAL_ALTA) sillares(s, w, b + ALTURA_H[2], b + ALTURA_H[3]);
      // escudos: cartela, campo cuarteado, yelmo y hojas de los costados
      for (const s of [5.2, 7.75]) { const y = b + 5.05, C = '#a37c5e', O = '#8a6448', cx = (dx: number, y0: number, y1: number, w: number, d0: number, d1: number, c: string) => P.caja(m, s + dx - w / 2, s + dx + w / 2, y + y0, y + y1, d0, d1, c);
        cx(0, -0.36, 0.4, 0.66, 0.01, 0.05, O); cx(0, -0.24, 0.24, 0.42, 0.05, 0.1, C); cx(0, -0.36, -0.24, 0.26, 0.05, 0.095, C);
        for (const [dx, dy] of [[-0.1, 0.02], [0.1, 0.02], [-0.1, -0.2], [0.1, -0.2]]) cx(dx, dy, dy + 0.17, 0.15, 0.1, 0.12, O);
        cx(0, 0.24, 0.42, 0.2, 0.05, 0.13, C); cx(0, 0.42, 0.5, 0.34, 0.03, 0.09, C);
        for (const v of [-1, 1]) for (let k = 0; k < 5; k++) roca(...P.en(s + v * (0.3 + 0.04 * (k % 2)), y - 0.3 + k * 0.165, 0.05), 0.095, k % 2 ? C : O); } });
    m.con(MAT.plastico, () => { for (const s of [4.6, 8.75]) { P.caja(m, s - 0.045, s + 0.045, b, b + 6.1, 0.03, 0.12, '#2b2523'); for (const y of [1.2, 3.1, 5]) P.caja(m, s - 0.07, s + 0.07, b + y, b + y + 0.04, 0.02, 0.13, '#1f1b1a'); }
      // cables grapados, cajas, contador y buzón
      for (const [y, s0, s1] of [[3.98, 0.5, 13.2], [2.96, 0.5, 6.0], [2.96, 8.2, 13.2]]) for (const g of [0, 0.03]) P.caja(m, s0, s1, b + y + g, b + y + g + 0.016, 0.03, 0.05, '#cdb68c');
      P.caja(m, 1.0, 1.04, b + 1.75, b + 4.2, 0.02, 0.05, '#d8c49b'); P.caja(m, 0.92, 1.16, b + 4.2, b + 4.5, 0.02, 0.12, '#d9cba9'); P.caja(m, 0.35, 0.56, b + 2.6, b + 2.85, 0.02, 0.1, '#d9cba9');
      P.caja(m, 0.88, 1.22, b + 1.2, b + 1.72, 0.01, 0.05, '#8f8b74'); P.caja(m, 0.94, 1.16, b + 1.3, b + 1.62, 0.05, 0.055, '#b9bfae'); P.caja(m, 5.1, 5.45, b + 1.15, b + 1.6, 0.02, 0.14, '#e8e8e4');
      P.caja(m, 1.35, 1.85, b + 2.55, b + 2.86, 0.01, 0.03, '#2d3a80'); P.caja(m, 1.38, 1.82, b + 2.58, b + 2.83, 0.03, 0.034, '#f2efe6'); });
    texto(P, 'CALLE DEL', 1.6, b + 2.74, 0.05, 0.037, '#2d3a80'); texto(P, 'HOSPITAL', 1.6, b + 2.625, 0.058, 0.037, '#2d3a80'); }

  // ==================== ermita: ladera de hierba, muro del camino y pino ====================
  { const L_: P2[] = [[25.9, 250.8], [25.5, 247.4], [23.6, 239.8], [21.9, 233]], ver = ['#5f7a3a', '#6f8a42', '#4f6a31', '#87994e'];
    firme([[26.2, 251], [25.8, 247.4], [23.9, 239.8], [22.2, 233], [29, 229], [44, 228], [50, 238], [49, 252], [38, 259], [29, 258]], 0.03, MAT.hierba, '#6a7846', 2);
    cerca(L_, (x, z) => suelo(x + 1.2, z) + 0.45, 0.45, '#a88a68', '#b49a7a');
    const libre = (x: number, z: number) => !(z > 248 && Math.abs((x - 22.3) * 0.856 - (z - 248.3) * 0.517) < 3.4) && !(x > 26.8 && x < 40.4 && z > 233.6 && z < 243.8 + (28.9 - x) * 0.28 + 0.3);
    for (let k = 0; k < 1500; k++) { const x = 25 + 24 * azar(k * 3.1 + 1), z = 229 + 27 * azar(k * 5.7 + 2); if (!libre(x, z) || x < 26.4 + (z > 247.4 ? 0 : (z - 247.4) * 0.235)) continue; junco(x, z, 0.16 + 0.26 * azar(k + 7), k % 37 === 0 ? '#c4ad3e' : ver[k % 4]); }
    m.con(MAT.hoja, () => { for (let k = 0; k < 26; k++) { const x = 28 + 20 * azar(k * 7.3 + 4), z = 244.5 + 11 * azar(k * 4.1 + 9), r = 0.3 + 0.3 * azar(k), y = suelo(x, z); if (!libre(x, z)) continue; hojas(m, 170, x * 13 + z, 0.09, k % 5 === 0 ? ['#7f7a98', '#6d7a5a', '#8b86a4'] : ver, (a, b) => { const g = a * 6.283, e = Math.sqrt(Math.max(0, 1 - b * b)); return { p: [x + Math.cos(g) * e * r, y + b * r * 0.8, z + Math.sin(g) * e * r], n: [Math.cos(g) * e, b + 0.2, Math.sin(g) * e] }; }); } });
    grande(15.4, 242.5, 7.6, 3.7, 1.9, ['#4d6638', '#5c7540', '#425a31', '#6b8349'], '#6b4f3d', 3600, 0.8); }

  // marquesina del autobús en la carretera (vista de lejos en Street View: sitio y tamaño aproximados)
  { const P = frente([-112.1, -30], [-111.8, -27.4]), b = suelo(-112.4, -28.7) + 0.1; m.con(MAT.metal, () => { for (const s of [0, 1.26, 2.52]) P.caja(m, s, s + 0.07, b - 0.2, b + 2.35, -0.05, 0.02, '#7f8a92'); for (const s of [0, 2.52]) P.caja(m, s, s + 0.07, b - 0.2, b + 2.35, 1.15, 1.22, '#7f8a92'); P.caja(m, -0.08, 2.67, b + 2.35, b + 2.47, -0.12, 1.35, '#6c767d'); });
    m.con(MAT.vidrio, () => { P.caja(m, 0.07, 2.52, b + 0.3, b + 2.1, -0.02, 0, '#b8c6cb'); P.caja(m, 0.02, 0.05, b + 0.3, b + 2.1, 0.02, 1.15, '#b8c6cb'); P.caja(m, 2.54, 2.57, b + 0.3, b + 2.1, 0.02, 1.15, '#b8c6cb'); }); segs.push([-112.1, -30, -111.8, -27.4]); }

  // chimenea de ladrillo del Centro Social
  { const x = -108.6, z = -67.6, b = suelo(-105, -66); caja3(x, z, 0.75, 0.75, b + 5.6, b + 9.3, '#a9614a', MAT.piedra, 0.5); caja3(x, z, 0.9, 0.9, b + 9.3, b + 9.42, '#8f523f', MAT.piedra, 0.5); }

  // solar en cuesta junto a Colmenas 54 y solar de Colmenas 18, con hierba
  firme([[-21.5, -166.4], [-16.5, -164.1], [-11, -162.1], [-3, -160.6], [-3, -152], [-20, -152]], 0.05, MAT.hierba, '#6a7846', 1.5);
  firme([[-66.5, -159.6], [-63.6, -161], [-66.9, -167.9], [-78.4, -165.3], [-77.4, -161.4], [-75.3, -158]], 0.05, MAT.hierba, '#737c4c', 1.5);
  for (let k = 0; k < 260; k++) { const h = k % 2 === 0, x = h ? -20 + 16 * azar(k * 3.3) : -77 + 13 * azar(k * 3.3), z = h ? -161 + 8 * azar(k * 5.1) : -166 + 6 * azar(k * 5.1); if (h && z < -164.1 + (-16 - x) * -0.3) continue; junco(x, z, 0.14 + 0.2 * azar(k), ['#5f7a3a', '#6f8a42', '#4f6a31'][k % 3]); }

  // pilar de obra con cruz de hierro ante Castillo 29
  { const x = -88.8, z = -134.4, y0 = suelo(x, z); caja3(x, z, 2.2, 2.2, y0 - 0.5, y0 + 0.75, '#b3a48d', MAT.enfoscado, 0.1); caja3(x, z, 0.8, 0.8, y0 + 0.75, y0 + 2.9, '#bb936c', MAT.enfoscado, 0.1); caja3(x, z, 0.84, 0.84, y0 + 2.55, y0 + 2.72, '#d3a72f', MAT.enfoscado, 0.1); caja3(x, z, 0.84, 0.84, y0 + 2.72, y0 + 2.88, '#4f7f49', MAT.enfoscado, 0.1); caja3(x, z, 0.98, 0.98, y0 + 2.9, y0 + 3.02, '#8f7a63', MAT.piedra, 0.1); caja3(x, z, 0.6, 0.6, y0 + 3.02, y0 + 3.3, '#8f7a63', MAT.piedra, 0.1); caja3(x, z, 0.05, 0.05, y0 + 3.3, y0 + 4, NEGRO, MAT.metal); caja3(x, z, 0.4, 0.05, y0 + 3.72, y0 + 3.77, NEGRO, MAT.metal, 0.1); choca(x, z, 1.1); }
  // silos metálicos con su torre elevadora, a la entrada del pueblo
  for (const [x, z, r, h] of [[-409, -117, 3.1, 11.5], [-414, -108, 3.1, 9], [-405, -122, 3.1, 9], [-409.5, -100.5, 3.1, 9]]) { const y0 = suelo(x, z); m.con(MAT.metal, () => { const N = 20, v = (k: number, q: number, e: number): V3 => [x + Math.cos((k / N) * 6.283) * q, y0 + e, z + Math.sin((k / N) * 6.283) * q]; for (let k = 0; k < N; k++) { const n: V3 = [Math.cos(((k + 0.5) / N) * 6.283), 0, Math.sin(((k + 0.5) / N) * 6.283)]; for (let e = 0; e < h; e += 0.9) m.quad(v(k, r, e), v(k + 1, r, e), v(k + 1, r, Math.min(h, e + 0.9)), v(k, r, Math.min(h, e + 0.9)), matiz('#a9b0b3', azar(Math.round(e) + k * 3), 0.06), n); m.tri(v(k, r + 0.1, h), v(k + 1, r + 0.1, h), [x, y0 + h + 1.5, z], '#9aa2a6', [n[0], 1.2, n[2]]); } }); choca(x, z, r * 0.8); }
  { const x = -412, z = -112.5, y0 = suelo(x, z); m.con(MAT.metal, () => poste(m, x, z, y0, y0 + 17, 0.55, '#8c4a34')); choca(x, z, 0.4); }
  void barandilla; void cable; void mata; void redonda; void roca; void junco; void paso; void cebra; void trazos; void direccion; void patas; void arbusto; void texto;

}
