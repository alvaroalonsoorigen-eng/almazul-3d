/** Detalle cercano de la Plaza Mayor: mampostería con el rejuntado en relieve, forja, sillas, cables grapados, rótulos y juntas del suelo.
 *  Todo leído en Street View de abril de 2024 desde tres cámaras cruzadas con la planta del Catastro; en altura manda el alero del modelo. */
import { ShapeUtils, Vector2 } from 'three';
import { azar } from '../datos';
import LETRAS from './letras.json';
import { MAT, matiz, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { tubo } from './plaza';

type P2 = [number, number];
export type Rect = [number, number, number, number];
export const HIERRO = '#1f1e1f', GRANATE = '#7d2f33';

/** Fachada vista desde la plaza: `s` de izquierda a derecha, `y` sobre la acera. */
export class Cara {
  constructor(public P: Pared, public g: number) {}
  p = (s: number, y: number, d: number): V3 => this.P.en(this.P.L - s, this.g + y, d);
  caja(m: Malla, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) { const L = this.P.L; this.P.caja(m, L - b, L - a, this.g + y0, this.g + y1, d0, d1, c); }
  plano(m: Malla, a: number, b: number, y0: number, y1: number, d: number, c: string) { const L = this.P.L; this.P.plano(m, L - b, L - a, this.g + y0, this.g + y1, d, c); }
  get n(): V3 { return [this.P.nx, 0, this.P.nz]; }
  /** Dirección «a la derecha» vista desde la plaza. */
  get u(): V3 { return [-this.P.ux, 0, -this.P.uz]; }
  poli(m: Malla, q: P2[], d: number, c: string) { for (const [i, j, k] of ShapeUtils.triangulateShape(q.map((v) => new Vector2(...v)), [])) m.tri(this.p(...q[i], d), this.p(...q[j], d), this.p(...q[k], d), c, this.n); }
}

/** Mampostería con el mortero en cordón: cada piedra es una pieza y la junta sobresale, como en la foto. `hil` ordena las piedras en hiladas. */
export function mamposteria(m: Malla, C: Cara, r: Rect, w: number, h: number, sem: number, tonos: string[], o: { hil?: boolean; junta?: string; sale?: number; j?: number; salva?: [number, number, number] } = {}) {
  const [A, B, Y0, Y1] = r, nx = Math.max(1, Math.round((B - A) / w)), ny = Math.max(1, Math.round((Y1 - Y0) / h)), W = (B - A) / nx, H = (Y1 - Y0) / ny, z = (i: number, j: number, k: number) => azar(i * 12.9898 + j * 78.233 + k * 37.719 + sem * 5.13);
  const pj = o.junta ?? '#b7a890', j_ = o.j ?? 0.017, lo = 0.016, hi = o.sale ?? 0.034, vibra = o.hil ? 0.16 : 0.5, sitio = (i: number, j: number): P2 | null => {
    if (i < -1 || j < -1 || i > nx || j > ny) return null;
    if (!o.hil && z(i, j, 9) < 0.09) return null; // faltas repartidas: así salen piedras grandes y chicas
    return [A + (i + 0.5 + (j % 2 ? 0.25 : -0.25) + (z(i, j, 1) - 0.5) * (o.hil ? 0.5 : 1.1)) * W, Y0 + (j + 0.5 + (z(i, j, 2) - 0.5) * vibra * 1.7) * H];
  };
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
    const c = sitio(i, j); if (!c) continue;
    let q: P2[] = [[A, Y0], [B, Y0], [B, Y1], [A, Y1]];
    for (let dj = -2; dj <= 2 && q.length; dj++) for (let di = -2; di <= 2 && q.length; di++) {
      if (!di && !dj) continue; const v = sitio(i + di, j + dj); if (!v) continue;
      // En hiladas pesa más la distancia en vertical: salen piezas apaisadas de canto recto.
      const e = o.hil ? 5 : 1.5, a = v[0] - c[0], b = (v[1] - c[1]) * e, k = (v[0] * v[0] - c[0] * c[0] + e * (v[1] * v[1] - c[1] * c[1])) / 2, f = (p: P2) => a * p[0] + b * p[1] - k, s: P2[] = [];
      q.forEach((p, n) => { const t = q[(n + 1) % q.length], x = f(p), y = f(t); if (x <= 0) s.push(p); if (x * y < 0) { const l = x / (x - y); s.push([p[0] + (t[0] - p[0]) * l, p[1] + (t[1] - p[1]) * l]); } });
      q = s;
    }
    q = q.filter((p, n) => { const t = q[(n + 1) % q.length]; return Math.hypot(p[0] - t[0], p[1] - t[1]) > 0.008; });
    if (q.length < 3) continue;
    if (o.salva && q.every(([x, y]) => Math.hypot(x - o.salva![0], y - o.salva![1]) < o.salva![2] + 0.1)) continue;
    const cx = q.reduce((s, p) => s + p[0], 0) / q.length, cy = q.reduce((s, p) => s + p[1], 0) / q.length, rad = Math.min(...q.map((p, n) => { const t = q[(n + 1) % q.length], l = Math.hypot(t[0] - p[0], t[1] - p[1]); return Math.abs((t[0] - p[0]) * (p[1] - cy) - (p[0] - cx) * (t[1] - p[1])) / l; }));
    const k = Math.max(0.35, 1 - (j_ * (0.8 + 0.5 * z(i, j, 5))) / Math.max(rad, 0.02)), d = lo + 0.012 * z(i, j, 6), t0 = tonos[Math.floor(z(i, j, 3) * tonos.length) % tonos.length], col = matiz(t0, z(i, j, 4), 0.08).getStyle(), jn = matiz(pj, z(i, j, 7), 0.07).getStyle();
    const en = q.map((p): P2 => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
    // la esquina de cada piedra se redondea un poco
    m.con(MAT.piedra, () => { for (let n = 1; n + 1 < en.length; n++) m.tri(C.p(...en[0], d), C.p(...en[n], d), C.p(...en[n + 1], d), col, C.n); });
    m.con(MAT.enfoscado, () => q.forEach((p, n) => { const f = (n + 1) % q.length; m.quad(C.p(...en[n], d), C.p(...en[f], d), C.p(...q[f], hi), C.p(...p, hi), jn, C.n); }));
  }
}

// ---- letras ----
const GLIFOS = LETRAS as unknown as Record<string, [number, number[][]]>, TRIS: Record<string, P2[][]> = {};
const area2 = (q: Vector2[]) => q.reduce((s, a, k) => { const b = q[(k + 1) % q.length]; return s + a.x * b.y - b.x * a.y; }, 0);
function glifo(ch: string): P2[][] {
  if (TRIS[ch]) return TRIS[ch];
  const cs = (GLIFOS[ch]?.[1] ?? []).map((l) => Array.from({ length: l.length / 2 }, (_, k) => new Vector2(l[k * 2], l[k * 2 + 1]))), mayor = [...cs].sort((a, b) => Math.abs(area2(b)) - Math.abs(area2(a)))[0], sg = mayor ? Math.sign(area2(mayor)) : 1;
  const fuera = cs.filter((c) => Math.sign(area2(c)) === sg), dentro = cs.filter((c) => Math.sign(area2(c)) !== sg), o: P2[][] = [];
  for (const c of fuera) { const X = c.map((v) => v.x), Y = c.map((v) => v.y), h = dentro.filter((q) => q.every((v) => v.x >= Math.min(...X) && v.x <= Math.max(...X) && v.y >= Math.min(...Y) && v.y <= Math.max(...Y))), v = [...c, ...h.flat()]; for (const f of ShapeUtils.triangulateShape(c, h)) o.push(f.map((k): P2 => [v[k].x, v[k].y])); }
  return (TRIS[ch] = o);
}
/** Texto centrado en `x`, de `h` de alto y `w` de ancho total. `en` coloca cada punto. */
export function letrero(m: Malla, en: (x: number, y: number) => V3, n: V3, t: string, x: number, y: number, h: number, w: number, c: string) {
  const e = w / [...t].reduce((q, ch) => q + (GLIFOS[ch]?.[0] ?? 0.4), 0); let x0 = x - w / 2;
  m.con(MAT.plastico, () => { for (const ch of t) { for (const f of glifo(ch)) m.tri(en(x0 + f[0][0] * e, y + f[0][1] * h), en(x0 + f[1][0] * e, y + f[1][1] * h), en(x0 + f[2][0] * e, y + f[2][1] * h), c, n); x0 += (GLIFOS[ch]?.[0] ?? 0.4) * e; } });
}
/** Azulejo de portal: blanco con filo granate, como los de la plaza. */
export function numero(m: Malla, C: Cara, s: number, y: number, n: string, d = 0, k = 1) {
  const w = 0.085 * k, h = 0.1 * k;
  m.con(MAT.plastico, () => { C.caja(m, s - w, s + w, y - h, y + h, d, d + 0.012, GRANATE); C.plano(m, s - w + 0.016 * k, s + w - 0.016 * k, y - h + 0.016 * k, y + h - 0.016 * k, d + 0.014, '#eeeae0'); });
  letrero(m, (a, b) => C.p(a, b, d + 0.017), C.n, n, s, y - 0.05 * k, 0.1 * k, 0.06 * k * n.length, '#3a3440');
}

/** Cable grapado a la pared por una lista de puntos (s, y), con su comba y sus grapas. */
export function cable(m: Malla, C: Cara, l: P2[], sem = 0, r = 0.011, d = 0.03, c = '#1b1a1a') {
  m.con(MAT.plastico, () => { let a: V3 | null = null; for (let k = 0; k + 1 < l.length; k++) { const [p, q] = [l[k], l[k + 1]], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 0.3)), lado = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]);
    for (let i = k ? 1 : 0; i <= n; i++) { const t = i / n, o = i && i < n ? (azar(sem + k * 17 + i * 3) - 0.6) * 0.03 : 0, e = C.p(p[0] + (q[0] - p[0]) * t + (lado ? 0 : o), p[1] + (q[1] - p[1]) * t + (lado ? o : 0), d + r); if (a) tubo(m, a, e, r, c, 5); a = e; if (i % 3 === 1) { const s = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t; C.caja(m, s - 0.014, s + 0.014, y + o - 0.018, y + o + 0.018, d > 0.05 ? d - 0.02 : 0, d + r * 2 + 0.004, '#2c2a29'); } } } });
}

/** Punto suelto en planta: `u` y `v` son los ejes de la pieza. */
type Eje = (a: number, y: number, b: number) => V3;
const eje = (o: V3, giro: number): Eje => { const c = Math.cos(giro), s = Math.sin(giro); return (a, y, b) => [o[0] + a * c - b * s, o[1] + y, o[2] + a * s + b * c]; };
const losa = (m: Malla, e: Eje, a0: number, a1: number, y0: number, y1: number, b0: number, b1: number, c: string) => { const f = (p: V3[], n: V3) => { const o = e(0, 0, 0), k = e(...n); m.quad(p[0], p[1], p[2], p[3], c, [k[0] - o[0], k[1] - o[1], k[2] - o[2]]); };
  f([e(a0, y1, b0), e(a1, y1, b0), e(a1, y1, b1), e(a0, y1, b1)], [0, 1, 0]); f([e(a0, y0, b0), e(a1, y0, b0), e(a1, y0, b1), e(a0, y0, b1)], [0, -1, 0]);
  f([e(a0, y0, b1), e(a1, y0, b1), e(a1, y1, b1), e(a0, y1, b1)], [0, 0, 1]); f([e(a0, y0, b0), e(a1, y0, b0), e(a1, y1, b0), e(a0, y1, b0)], [0, 0, -1]); f([e(a1, y0, b0), e(a1, y0, b1), e(a1, y1, b1), e(a1, y1, b0)], [1, 0, 0]); f([e(a0, y0, b0), e(a0, y0, b1), e(a0, y1, b1), e(a0, y1, b0)], [-1, 0, 0]); };

/** Sillón de terraza rojo, de plástico, con patas grises de tubo. Mira hacia +b. `n` apiladas. */
export function sillon(m: Malla, o: V3, giro: number, n = 1) {
  const R = '#c02c2f', Ro = '#9f2226', G = '#6c6f72';
  for (let k = 0; k < n; k++) { const e = eje([o[0], o[1] + k * 0.095, o[2]], giro), N = 10;
    if (!k) m.con(MAT.metal, () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tubo(m, e(a * 0.2, 0.42, b * 0.17), e(a * 0.27, 0, b * 0.26), 0.014, G, 7); });
    m.con(MAT.plastico, () => {
      losa(m, e, -0.21, 0.21, 0.42, 0.445, -0.2, 0.22, R); losa(m, e, -0.21, 0.21, 0.395, 0.42, 0.2, 0.22, Ro);
      // respaldo envolvente que baja hasta los brazos
      const p = (t: number, y: number, f: number): V3 => { const a = Math.PI * (1.09 + 0.82 * t) , l = 0.27 * f; return e(Math.cos(a) * l, y, Math.sin(a) * l * 0.95 + 0.04); }, alto = (t: number) => 0.64 + 0.2 * Math.pow(Math.sin(Math.PI * t), 0.7), bajo = (t: number) => alto(t) - 0.05 - 0.24 * Math.pow(Math.sin(Math.PI * t), 1.5);
      for (let i = 0; i < N; i++) { const t = i / N, u = (i + 1) / N, a = p(t, 0, 1), b = p(u, 0, 1), c = e(0, 0, 0.04), nn: V3 = [(a[0] + b[0]) / 2 - c[0], 0, (a[2] + b[2]) / 2 - c[2]];
        m.quad(p(t, bajo(t), 1), p(u, bajo(u), 1), p(u, alto(u), 1.08), p(t, alto(t), 1.08), R, nn); m.quad(p(t, bajo(t), 0.95), p(u, bajo(u), 0.95), p(u, alto(u), 1.02), p(t, alto(t), 1.02), Ro, [-nn[0], 0, -nn[2]]); m.quad(p(t, alto(t), 1.02), p(u, alto(u), 1.02), p(u, alto(u), 1.08), p(t, alto(t), 1.08), '#d0474a', [0, 1, 0]); }
      for (const s of [-1, 1]) { tubo(m, e(s * 0.262, 0.63, -0.03), e(s * 0.262, 0.645, 0.2), 0.02, R, 7); tubo(m, e(s * 0.262, 0.645, 0.2), e(s * 0.21, 0.43, 0.2), 0.016, R, 7); }
      for (const a of [-0.12, 0, 0.12]) losa(m, e, a - 0.022, a + 0.022, 0.44, 0.64, -0.225, -0.21, R);
    }); }
}
/** Silla de comedor escolar: asiento y respaldo de madera sobre tubo negro. */
export function sillaTubo(m: Malla, o: V3, giro: number) {
  const e = eje(o, giro), M = '#a2703f';
  m.con(MAT.metal, () => { for (const a of [-0.17, 0.17]) { tubo(m, e(a, 0.44, 0.17), e(a, 0, 0.2), 0.011, HIERRO, 6); tubo(m, e(a, 0, -0.22), e(a, 0.44, -0.17), 0.011, HIERRO, 6); tubo(m, e(a, 0.44, -0.17), e(a, 0.83, -0.22), 0.011, HIERRO, 6); tubo(m, e(a, 0.43, -0.17), e(a, 0.43, 0.17), 0.011, HIERRO, 6); } tubo(m, e(-0.17, 0.2, 0.18), e(0.17, 0.2, 0.18), 0.009, HIERRO, 6); });
  m.con(MAT.madera, () => { losa(m, e, -0.19, 0.19, 0.445, 0.46, -0.18, 0.2, M); losa(m, e, -0.19, 0.19, 0.67, 0.82, -0.205, -0.19, M); });
}
/** Banco de tablas oscuras sobre pletina de fundición, con el respaldo inclinado. */
export function bancoTablas(m: Malla, o: V3, giro: number, l: number) {
  const e = eje(o, giro), T = '#46312c';
  m.con(MAT.madera, () => { for (const b of [-0.17, 0.0, 0.17]) losa(m, e, -l / 2, l / 2, 0.42, 0.455, b - 0.07, b + 0.07, matiz(T, azar(b * 31), 0.1).getStyle()); for (const [y, b] of [[0.55, -0.27], [0.7, -0.31]]) losa(m, e, -l / 2, l / 2, y, y + 0.115, b - 0.018, b + 0.018, T); });
  m.con(MAT.metal, () => { for (const a of [-l / 2 + 0.2, l / 2 - 0.2]) { const p: [number, number][] = [[0.0, 0.27], [0.1, 0.21], [0.3, 0.2], [0.41, 0.24]], q: [number, number][] = [[0, -0.3], [0.12, -0.21], [0.4, -0.22], [0.82, -0.34]]; for (const f of [p, q]) for (let k = 0; k + 1 < f.length; k++) tubo(m, e(a, f[k][0], f[k][1]), e(a, f[k + 1][0], f[k + 1][1]), 0.018, HIERRO, 6); tubo(m, e(a, 0.4, 0.24), e(a, 0.4, -0.22), 0.018, HIERRO, 6); tubo(m, e(a, 0.12, -0.21), e(a, 0.1, 0.21), 0.013, HIERRO, 6); } });
}

/** Barandilla con palos de sección cuadrada que se retuercen; `suelta` deja la pared lateral sin barrotes. */
export function barandal(m: Malla, C: Cara, a: number, b: number, y: number, v: number, alto: number, paso: number, c = HIERRO, r = 0.0075) {
  m.con(MAT.metal, () => {
    for (const [h, g] of [[alto, 0.021], [0.1, 0.012]]) { C.caja(m, a, b, y + h - g * 0.6, y + h + g * 0.6, v - 0.02, v + 0.02, c); for (const s of [a, b - 0.03]) C.caja(m, s, s + 0.03, y + h - g * 0.6, y + h + g * 0.6, 0, v - 0.02, c); }
    const palo = (s: number, d: number, k: number) => { const q = k % 2 ? r : r; C.caja(m, s - q, s + q, y + 0.02, y + alto, d - q, d + q, c); C.caja(m, s - q * 1.9, s + q * 1.9, y + alto * 0.52, y + alto * 0.52 + 0.035, d - q * 1.9, d + q * 1.9, c); };
    const n = Math.round((b - a - 0.03) / paso); for (let k = 0; k <= n; k++) palo(a + 0.015 + ((b - a - 0.03) * k) / n, v, k);
    const w = Math.max(1, Math.round(v / paso)); for (let k = 0; k < w; k++) for (const s of [a + 0.015, b - 0.015]) palo(s, 0.05 + ((v - 0.05) * k) / w, k);
  });
}
/** Balcón de Mayor 5: barrotes, volutas enfrentadas en forma de lira y cenefa de rombos abajo. */
export function balconLira(m: Malla, d: Malla, C: Cara, a: number, b: number, y: number, v: number, c: string) {
  m.con(MAT.enfoscado, () => { C.caja(m, a, b, y - 0.08, y, 0, v, c); C.caja(m, a + 0.05, b - 0.05, y - 0.13, y - 0.08, 0, v - 0.05, c); });
  d.con(MAT.enfoscado, () => C.caja(d, a + 0.1, b - 0.1, y - 0.17, y - 0.13, 0, v - 0.1, c));
  const H = 0.98, a1 = a + 0.03, b1 = b - 0.03, f = v - 0.045, r = 0.0075;
  d.con(MAT.metal, () => {
    for (const [h, g] of [[H, 0.018], [0.22, 0.009], [0.04, 0.009]]) { C.caja(d, a1, b1, y + h - g, y + h + g * 0.4, f - 0.016, f + 0.016, HIERRO); for (const s of [a1, b1 - 0.024]) C.caja(d, s, s + 0.024, y + h - g, y + h + g * 0.4, 0, f, HIERRO); }
    /** Lámina en el plano del frente o del costado: `q` da el punto a lo largo. */
    const cinta = (q: (t: number, h: number) => V3, pts: P2[]) => { for (let k = 0; k + 1 < pts.length; k++) tubo(d, q(...pts[k]), q(...pts[k + 1]), 0.0055, HIERRO, 4); };
    const lado = (l: number, q: (t: number, h: number) => V3) => {
      const n = Math.max(3, Math.round(l / 0.17)), w = l / n;
      for (let k = 0; k <= n; k++) { tubo(d, q(k * w, y + 0.02), q(k * w, y + H), k % n ? r : 0.012, HIERRO, 4); if (k === n) break;
        // cenefa: dos ondas cruzadas
        for (const e of [1, -1]) cinta(q, [0, 0.25, 0.5, 0.75, 1].map((t): P2 => [(k + t) * w, y + 0.13 + e * 0.055 * Math.cos(t * Math.PI * 2)]));
        if (n > 4 && (k === 0 || k === n - 1)) continue;
        // media lira a cada lado del barrote: voluta arriba, vientre y voluta abajo
        const s = k % 2 ? 1 : -1, x0 = (k + (k % 2 ? 0 : 1)) * w, X = (t: number) => x0 + s * t * w;
        cinta(q, [[0.3, 0.83], [0.42, 0.87], [0.62, 0.86], [0.7, 0.79], [0.55, 0.72], [0.2, 0.66], [0.1, 0.6], [0.35, 0.5], [0.72, 0.42], [0.8, 0.35], [0.6, 0.29], [0.38, 0.3], [0.32, 0.35], [0.45, 0.38]].map(([t, h]): P2 => [X(t), y + h]));
      }
    };
    lado(b1 - a1, (t, h) => C.p(a1 + t, h, f)); for (const s of [a1 + 0.012, b1 - 0.012]) lado(f - 0.04, (t, h) => C.p(s, h, 0.04 + t));
  });
}

/** Farola de brazo curvo y pantalla plana, como las tres de la plaza. `hacia`: cuánto se va a la derecha. */
export function farola(m: Malla, C: Cara, s: number, y: number, sale: number, sube: number, hacia: number) {
  const G = '#a4a7a6', N = 8, q = (t: number): V3 => C.p(s + hacia * t * t, y + sube * Math.sin(t * 1.45), 0.06 + sale * (1 - Math.cos(t * 1.45)) * 1.13);
  m.con(MAT.metal, () => { C.caja(m, s - 0.05, s + 0.05, y - 0.2, y + 0.14, 0, 0.03, '#8e9190'); C.caja(m, s - 0.03, s + 0.03, y - 0.12, y + 0.05, 0.03, 0.08, '#8e9190'); for (let k = 0; k < N; k++) tubo(m, q(k / N), q((k + 1) / N), 0.024, G, 8);
    const a = q(0.97), b = q(1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, u = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], e = (x: number, h: number, w: number): V3 => [b[0] + u[0] * x - u[1] * w, b[1] + h, b[2] + u[1] * x + u[0] * w], R: [number, number, number][] = [[-0.12, 0.05, 0.03], [0.02, 0.1, 0.045], [0.42, 0.13, 0.04], [0.6, 0.07, 0.015]];
    for (let k = 0; k + 1 < R.length; k++) { const [x0, w0, h0] = R[k], [x1, w1, h1] = R[k + 1]; m.quad(e(x0, h0, -w0), e(x1, h1, -w1), e(x1, h1, w1), e(x0, h0, w0), '#c4c6c4', [0, 1, 0]); m.quad(e(x0, -0.02, -w0), e(x1, -0.01, -w1), e(x1, -0.01, w1), e(x0, -0.02, w0), k ? '#e9e4cf' : '#8e9190', [0, -1, 0]); for (const g of [1, -1]) m.quad(e(x0, -0.02, g * w0), e(x1, -0.01, g * w1), e(x1, h1, g * w1), e(x0, h0, g * w0), '#b4b7b5', [-u[1] * g, 0, u[0] * g]); }
    m.quad(e(0.6, -0.01, -0.07), e(0.6, -0.01, 0.07), e(0.6, 0.015, 0.07), e(0.6, 0.015, -0.07), '#b4b7b5', [u[0], 0, u[1]]); });
}

type Suelo = (x: number, z: number) => number;
type Cinta = (l: P2[], w: number, sobre: number, mat: number, c: string, paso?: number, v?: number) => void;
/** Suelo de la plaza: juntas de las losas de hormigón, grietas, hierbas de las juntas, rejilla de desagüe y bases de sombrilla. Lo llama detalles.ts. */
export function sueloPlaza(m: Malla, suelo: Suelo, cinta: Cinta, choca: (x: number, z: number, r: number) => void) {
  const F = 0.175, parte = (l: P2[], paso: number) => l.slice(1).flatMap((b, k) => { const a = l[k], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / paso)); return Array.from({ length: n + (k + 2 === l.length ? 1 : 0) }, (_, i): P2 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); });
  const tuerce = (l: P2[], paso: number, a: number, sem: number) => parte(l, paso).map(([x, z], k): P2 => [x + (azar(sem + k * 7) - 0.5) * a, z + (azar(sem + k * 11 + 3) - 0.5) * a]);
  // Juntas: van casi rectas; cada una lleva su orla de suciedad y, encima, la raja oscura.
  const JUNTAS: [P2[], number][] = [
    [[[-104.6, -67.7], [-102.8, -68.2], [-98.8, -69.6], [-94.4, -71], [-93.2, -71.4]], 1], [[[-104.9, -67.9], [-102.8, -69.5], [-98.4, -73.1], [-96.3, -75], [-93.8, -77.1]], 1], [[[-107.6, -71], [-102.8, -72.9], [-100, -74.9], [-97, -77.6], [-95.4, -79.3]], 1], [[[-107.6, -72], [-103.5, -75.1], [-97.6, -81]], 0.7],
    [[[-98.4, -69.8], [-96.7, -71.3], [-95, -72.8], [-93.2, -74.3], [-92.2, -75.3]], 1.3], [[[-94.1, -71.1], [-95.9, -70.6], [-98.4, -73.1], [-101, -75.9], [-104.4, -79.9]], 0.8], [[[-104.2, -65.5], [-101, -66.6], [-97.6, -67.8], [-93.3, -69]], 0.8], [[[-95.9, -78.5], [-92.8, -75.8], [-91.4, -74.2]], 1.1],
    [[[-93.7, -62.5], [-89.5, -63.7], [-87.3, -64.4], [-85.2, -65.2]], 1.2], [[[-96, -63.7], [-92.3, -65.2], [-89.2, -66.1], [-87.4, -66.7]], 1], [[[-90.2, -63.5], [-90.5, -65.6]], 0.5], [[[-97.4, -59.9], [-99, -61.8], [-100.5, -63.5]], 0.8]];
  // Los cabos sueltos se afinan hasta perderse; así no acaban en un corte recto.
  const junta = (l: P2[], w: number, sobre: number, c: string, v: number) => { const n = l.length, q = Math.min(4, Math.floor(n / 3)); cinta(l.slice(q, n - q), w, sobre, MAT.hormigon, c, 0.4, v); for (let k = 0; k < q; k++) { const e = w * ((k + 0.6) / (q + 0.4)); cinta(l.slice(k, k + 2), e, sobre, MAT.hormigon, c, 0.4, v); cinta(l.slice(n - 2 - k, n - k), e, sobre, MAT.hormigon, c, 0.4, v); } };
  JUNTAS.forEach(([l, k], n) => { const q = tuerce(l, 0.4, 0.028, n * 31); junta(q, 0.06 * k, F + 0.0025, '#9b8f7e', 0.08); junta(q, 0.017 * k, F + 0.0045, '#5f554a', 0.14); });
  // grietas finas que parten las losas
  [[[-96.3, -74.9], [-96.8, -75.7], [-97.1, -76.2]], [[-94.4, -72.1], [-95.4, -71.8], [-96.7, -71.3]], [[-92.6, -76.4], [-91.7, -74.6]], [[-98.8, -79.4], [-97.9, -78.5], [-97.1, -77.9]], [[-101.5, -73.7], [-101, -75], [-101.3, -75.9]], [[-92.1, -65.3], [-92.6, -64.2], [-92.2, -63]]].forEach((l, n) => cinta(tuerce(l as P2[], 0.17, 0.09, n * 53 + 5), 0.011, F + 0.0045, MAT.hormigon, '#62574a', 0.2, 0.14));
  // parche de cemento en el cruce de juntas y hierba que asoma en ellas
  const disco = (x: number, z: number, r: number, h: number, mat: number, c: string, a = 0.35, N = 14) => m.con(mat, () => { const v = (k: number): V3 => { const t = ((k % N) / N) * 6.2832, q = r * (1 - a * azar(x * 3 + (k % N) * 5)), X = x + Math.cos(t) * q, Z = z + Math.sin(t) * q; return [X, suelo(X, Z) + h, Z]; }; for (let k = 0; k < N; k++) m.tri([x, suelo(x, z) + h, z], v(k), v(k + 1), c, [0, 1, 0]); });
  disco(-96.7, -71.2, 0.3, F + 0.006, MAT.hormigon, '#b3a998'); disco(-103.9, -70.2, 0.24, F + 0.005, MAT.hormigon, '#776652');
  const mata = (x: number, z: number, h: number, n: number) => m.con(MAT.hoja, () => { for (let k = 0; k < n; k++) { const a = azar(k * 3 + x) * 6.28, q = 0.1 * azar(k * 7 + z), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q * 0.6, y = suelo(X, Z) + F, w = 0.006, c = ['#6f7f3a', '#5c6e31', '#87914c'][k % 3], t: V3 = [X + Math.cos(a) * h * 0.6, y + h * (0.6 + 0.6 * azar(k * 5)), Z + Math.sin(a) * h * 0.6]; for (const s of [1, -1]) m.tri([X - Math.sin(a) * w, y, Z + Math.cos(a) * w], [X + Math.sin(a) * w, y, Z - Math.cos(a) * w], t, c, [Math.cos(a) * s, 0.4, Math.sin(a) * s]); } });
  mata(-108.79, -72.51, 0.11, 34); mata(-109.32, -73.29, 0.09, 20); mata(-99.4, -69.5, 0.05, 12); mata(-104, -69, 0.05, 12); mata(-93, -74.4, 0.05, 12);
  // rejilla larga de desagüe en la boca de la calle, con su cerco
  { const a: P2 = [-109.7, -59.5], b: P2 = [-109.7, -61.9], y = (z: number) => suelo(a[0], z) + F; m.con(MAT.metal, () => { const w = 0.2, n = 40; m.quad([a[0] - w, y(a[1]) + 0.004, a[1]], [a[0] + w, y(a[1]) + 0.004, a[1]], [b[0] + w, y(b[1]) + 0.004, b[1]], [b[0] - w, y(b[1]) + 0.004, b[1]], '#342e29', [0, 1, 0]); for (let k = 0; k <= n; k++) { const z = a[1] + ((b[1] - a[1]) * k) / n, h = y(z) + 0.009; m.quad([a[0] - w, h, z - 0.011], [a[0] + w, h, z - 0.011], [a[0] + w, h, z + 0.011], [a[0] - w, h, z + 0.011], '#6a5546', [0, 1, 0]); } for (const s of [-1, 1]) { const x = a[0] + s * (w + 0.02); m.quad([x - 0.025, y(a[1]) + 0.01, a[1]], [x + 0.025, y(a[1]) + 0.01, a[1]], [x + 0.025, y(b[1]) + 0.01, b[1]], [x - 0.025, y(b[1]) + 0.01, b[1]], '#5b4c41', [0, 1, 0]); } }); }
  // Bases de sombrilla bajo la ventana del Centro Social (existen, en 2024): una de cemento, otra negra de plástico y dos en placa.
  const base = (x: number, z: number, r: number, h: number, c: string, tubo_: string, hc: number, cuadra = false) => { const y = suelo(x, z) + F, N = cuadra ? 4 : 22, v = (k: number, q: number, e: number): V3 => { const t = ((k + (cuadra ? 0.72 : 0)) / N) * 6.2832; return [x + Math.cos(t) * q, y + e, z + Math.sin(t) * q]; };
    m.con(cuadra || r > 0.24 ? MAT.hormigon : MAT.plastico, () => { for (let k = 0; k < N; k++) { const t = ((k + 0.5 + (cuadra ? 0.72 : 0)) / N) * 6.2832, n: V3 = [Math.cos(t), 0.2, Math.sin(t)]; m.quad(v(k, r, -0.05), v(k + 1, r, -0.05), v(k + 1, r, h * 0.7), v(k, r, h * 0.7), c, n); m.quad(v(k, r, h * 0.7), v(k + 1, r, h * 0.7), v(k + 1, r * 0.88, h), v(k, r * 0.88, h), c, [n[0], 1, n[2]]); m.tri([x, y + h, z], v(k, r * 0.88, h), v(k + 1, r * 0.88, h), c, [0, 1, 0]); } });
    m.con(MAT.metal, () => { tubo(m, [x, y - 0.03, z], [x, y + hc, z], 0.028, tubo_, 10); tubo(m, [x, y + h, z], [x, y + h + 0.05, z], 0.042, tubo_, 10); }); choca(x, z, Math.min(r, 0.2)); };
  base(-108.99, -73.27, 0.25, 0.07, '#9a988f', '#5e6466', 0.42); base(-109.36, -73.81, 0.235, 0.09, '#232425', '#1d1e1f', 0.42); base(-110.04, -74.56, 0.17, 0.06, '#a39f95', '#5e6466', 0.4, true); base(-110.25, -75.38, 0.32, 0.035, '#aaa598', '#a9adad', 0.42, true);
}
