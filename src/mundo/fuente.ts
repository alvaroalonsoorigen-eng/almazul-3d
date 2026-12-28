/** Fuente de la plaza Mayor de Almazul, en su patio hundido frente al Ayuntamiento.
 *  Leída en las fotos de Proynerso, del blog del pueblo (2015 y junio de 2026), de la Guía de Soria y en Street View (abril de 2024).
 *  Medidas estimadas sobre esas fotos. Los once caños los cuenta el blog; ocho se ven delante y los tres del costado sur son reparto estimado. */
import { Color, ShapeUtils, Vector2 } from 'three';
import type { Segmento } from './edificios';
import { MAT, type Malla, type V3 } from './malla';
import { PATIO } from './propio';

type P2 = [number, number];
type Tono = (p: V3) => Color;
const ARRIBA: V3 = [0, 1, 0];

/** Ruido suave y repetible en tres dimensiones, de 0 a 1. */
const h3 = (x: number, y: number, z: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const suave = (t: number) => t * t * (3 - 2 * t), entre = (a: number, b: number, v: number) => suave(Math.max(0, Math.min(1, (v - a) / (b - a))));
function ruido(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = suave(x - i), v = suave(y - j), w = suave(z - k), l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dk: number) => l(l(h3(i, j, k + dk), h3(i + 1, j, k + dk), u), l(h3(i, j + 1, k + dk), h3(i + 1, j + 1, k + dk), u), v);
  return l(c(0), c(1), w);
}
const nube = (p: V3, f: number, s = 0) => 0.62 * ruido(p[0] * f + s, p[1] * f, p[2] * f + s) + 0.38 * ruido(p[0] * f * 2.7 + s, p[1] * f * 2.7 + s, p[2] * f * 2.7);

/** Tubo redondo entre dos puntos. */
function tuboRedondo(m: Malla, a: V3, b: V3, r: number, c: string, n = 8) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), w = d.map((v) => v / l), h = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = (p: number[], q: number[]) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], e0 = x(w, h), le = Math.hypot(...e0), e1 = e0.map((v) => v / le), e2 = x(w, e1);
  const o = (k: number): V3 => { const t = (k / n) * 6.2832; return [0, 1, 2].map((i) => e1[i] * Math.cos(t) + e2[i] * Math.sin(t)) as V3; }, en = (p: V3, q: V3): V3 => [p[0] + q[0] * r, p[1] + q[1] * r, p[2] + q[2] * r];
  m.con(MAT.metal, () => { for (let k = 0; k < n; k++) { const u = o(k), v = o(k + 1); m.quad(en(a, u), en(b, u), en(b, v), en(a, v), c, o(k + 0.5)); m.tri(b, en(b, u), en(b, v), c, w as V3); } });
}
/** Barandilla azul de tres tubos: la misma en la fuente y en el parque. */
export function barandaAzul(m: Malla, a: P2, b: P2, y: number, al = 0.92, vano = 1.7) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / vano)), q = (t: number, h: number): V3 => [a[0] + (b[0] - a[0]) * t, y + h, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i <= n; i++) tuboRedondo(m, q(i / n, -0.05), q(i / n, al), 0.021, '#2a62b4');
  for (const h of [0.33, 0.66, 1]) tuboRedondo(m, q(0, h * al), q(1, h * al), 0.021, '#2a62b4');
}

export function fuente(suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  const G = suelo(-96.5, -52) + 0.17, B = G - PATIO.hondo, COR = G + 0.28, zc = -52, XM = PATIO.x1, XO = PATIO.x0;
  /** Cara delantera del basamento, medio largo, fondo, alto del bordillo del pilón, cota del agua y vuelo del pilón. */
  const XF = -98.6, ML = 1.62, FO = 1.24, HP = 0.3, AG = B + 0.2, VU = 0.66, GR = 0.17;
  const gris = new Color('#a39a8a'), claro = new Color('#c9c3b5'), negro = new Color('#3f3c36'), blanco = new Color('#d8d6cc'), pardo = new Color('#7a5f40'), musgo = new Color('#4d5228'), hondo = new Color('#26241c');

  /** Paño fino con un color en cada vértice: `en` da el punto para u, v de 0 a 1. */
  const pano = (en: (u: number, v: number) => V3, nu: number, nv: number, tono: Tono, n: V3, mat: number) => m.con(mat, () => {
    const p: V3[][] = [], c: Color[][] = [];
    for (let i = 0; i <= nu; i++) { p.push([]); c.push([]); for (let j = 0; j <= nv; j++) { const q = en(i / nu, j / nv); p[i].push(q); c[i].push(tono(q)); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { m.triV(p[i][j], p[i + 1][j], p[i + 1][j + 1], c[i][j], c[i + 1][j], c[i + 1][j + 1], n); m.triV(p[i][j], p[i + 1][j + 1], p[i][j + 1], c[i][j], c[i + 1][j + 1], c[i][j + 1], n); }
  });
  const pasos = (l: number, t: number) => Math.max(1, Math.round(l / t));
  /** Pared de z0 a z1 mirando al oeste (lado -1) o al este (1), y pared de x0 a x1 mirando al norte o al sur. */
  const caraX = (x: number, z0: number, z1: number, y0: number, y1: number, lado: number, tono: Tono, mat: number, t = 0.09) => pano((u, v) => [x, y0 + (y1 - y0) * v, z0 + (z1 - z0) * u], pasos(z1 - z0, t), pasos(y1 - y0, t), tono, [lado, 0, 0], mat);
  const caraZ = (z: number, x0: number, x1: number, y0: number, y1: number, lado: number, tono: Tono, mat: number, t = 0.09) => pano((u, v) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z], pasos(x1 - x0, t), pasos(y1 - y0, t), tono, [0, 0, lado], mat);
  const tapa = (x0: number, x1: number, z0: number, z1: number, y: number, tono: Tono, mat: number, t = 0.1, cae = 0, alto?: (x: number, z: number) => number) => pano((u, v) => [x0 + (x1 - x0) * u, alto ? alto(x0 + (x1 - x0) * u, z0 + (z1 - z0) * v) : y + cae * u, z0 + (z1 - z0) * v], pasos(x1 - x0, t), pasos(z1 - z0, t), tono, ARRIBA, mat);

  /** Hormigón viejo: grano claro, líquenes negros y blancos, y chorreones que bajan. */
  const hormigon = (base: Color, negra = 1, pie = -99): Tono => (p) => {
    const c = base.clone().multiplyScalar(0.86 + 0.28 * nube(p, 1.7, 3));
    const ch = nube([p[0] * 3.2, p[1] * 0.35, p[2] * 3.2], 2.4, 40);
    c.lerp(negro, negra * (0.34 * entre(0.5, 0.7, nube(p, 4.6, 11)) + 0.3 * entre(0.56, 0.74, ch)));
    c.lerp(blanco, 0.42 * entre(0.55, 0.62, nube(p, 13, 23))); if (h3(p[0] * 9.1, p[1] * 7.3, p[2] * 8.7) > 0.8) c.lerp(negro, 0.3 * negra);
    if (p[1] < pie) c.lerp(hondo, 0.55 * entre(pie, pie - 0.35, p[1]));
    return c;
  };

  // ---------- solera: losas claras con manchas pardas mojadas ----------
  const sueloPatio: Tono = (p) => {
    const c = claro.clone().multiplyScalar(0.8 + 0.3 * nube(p, 0.9, 7));
    const agua = 0.42 * entre(-50.6, -49.6, p[2]) + 0.22 * entre(-54.4, -55.4, p[2]) + 0.12 * entre(-99.7, -99.25, p[0]);
    c.lerp(pardo, 0.9 * entre(0.455, 0.52, nube(p, 1.15, 51) + agua * 0.6));
    c.lerp(musgo, 0.5 * entre(0.62, 0.78, nube(p, 2.1, 90) + agua * 0.25)); c.lerp(hondo, 0.4 * entre(0.16, 0.02, p[0] - XO));
    return c;
  };
  tapa(XO, XM, PATIO.zp, PATIO.z1, B, sueloPatio, MAT.hormigon, 0.12);
  m.con(MAT.liso, () => {
    for (const z of [-54.2, -52.75, -51.3, -49.9]) m.quad([XO, B + 0.006, z], [XF - VU, B + 0.006, z + 0.02], [XF - VU, B + 0.006, z + 0.036], [XO, B + 0.006, z + 0.016], '#4c4233', ARRIBA);
    // rejilla del desagüe, atravesada al paso
    m.quad([-99.98, B + 0.008, -53.16], [-99.42, B + 0.008, -53.16], [-99.42, B + 0.008, -53.02], [-99.98, B + 0.008, -53.02], '#1b1a18', ARRIBA);
  });
  m.con(MAT.metal, () => { for (let k = 0; k <= 14; k++) { const x = -99.98 + k * 0.04 - 0.007; m.quad([x, B + 0.013, -53.16], [x + 0.014, B + 0.013, -53.16], [x + 0.014, B + 0.013, -53.02], [x, B + 0.013, -53.02], '#6b6a64', ARRIBA); } });

  // ---------- escalones ----------
  // El primero queda a ras de la plaza y se mete bajo el pavimento.
  const YE = suelo(-99.15, PATIO.z0 - 0.4) + 0.166, peldano = hormigon(new Color('#a89f8f'), 0.7), e = (PATIO.zp - PATIO.z0) / PATIO.n;
  tapa(XO, XM, PATIO.z0 - 0.7, PATIO.z0, YE, hormigon(new Color('#8c8271'), 0.5), MAT.plaza, 0.16); // el rellano es el mismo suelo de la plaza
  for (let k = 0; k < PATIO.n; k++) {
    const y1 = k ? G - (PATIO.hondo * k) / PATIO.n : YE, y0 = G - (PATIO.hondo * (k + 1)) / PATIO.n, z = PATIO.z0 + e * k, moja = k / PATIO.n;
    const t: Tono = (p) => { const c = peldano(p); c.lerp(pardo, moja * 0.7 * entre(0.42, 0.62, nube(p, 1.6, 61))); return c; }, can: Tono = (p) => t(p).multiplyScalar(0.62);
    tapa(XO, XM, z, z + e - 0.02, y1, t, MAT.hormigon, 0.14);
    pano((u, v) => [XO + (XM - XO) * u, y1 - 0.02 * v, z + e - 0.02 + 0.02 * v], 14, 1, t, [0, 1, 1], MAT.hormigon);
    caraZ(z + e, XO, XM, y0, y1 - 0.02, 1, can, MAT.hormigon, 0.14);
  }

  // ---------- muretes con la coronación redondeada ----------
  /** Lomo redondeado a lo largo de z. */
  const lomo = (x0: number, x1: number, z0: number, z1: number, t: Tono) => pano((u, v) => { const a = Math.PI * v; return [(x0 + x1) / 2 - Math.cos(a) * (x1 - x0) / 2, COR - 0.09 + Math.sin(a) * 0.09, z0 + (z1 - z0) * u]; }, pasos(z1 - z0, 0.16), 6, t, ARRIBA, MAT.hormigon);
  const MU = hormigon(new Color('#a59d8e'), 0.95, B + 0.3), X2 = XM + 0.4, zN = zc - ML, zS = zc + ML, zF = PATIO.z1 + 0.34;
  caraX(XM, PATIO.z0, zN + 0.02, B - 0.05, COR - 0.09, -1, MU, MAT.hormigon); caraX(X2, PATIO.z0, zN + 0.02, G - 0.4, COR - 0.09, 1, MU, MAT.hormigon, 0.14); lomo(XM, X2, PATIO.z0, zN + 0.02, MU); caraZ(PATIO.z0, XM, X2, G - 0.4, COR - 0.03, -1, MU, MAT.hormigon);
  // tubo blanco que asoma junto al basamento
  { const y = COR - 0.3, z = zN - 0.2, c = (a: number, r: number, x: number): V3 => [x, y + Math.sin(a) * r, z + Math.cos(a) * r]; m.con(MAT.plastico, () => { for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.2832, b = ((k + 1) / 14) * 6.2832; m.quad(c(a, 0.06, XM), c(b, 0.06, XM), c(b, 0.06, XM - 0.06), c(a, 0.06, XM - 0.06), '#d6d3c8', [0, Math.sin(a), Math.cos(a)]); m.quad(c(a, 0.06, XM - 0.06), c(b, 0.06, XM - 0.06), c(b, 0.05, XM - 0.06), c(a, 0.05, XM - 0.06), '#e4e1d7', [-1, 0, 0]); m.tri(c(a, 0.05, XM - 0.03), c(b, 0.05, XM - 0.03), [XM - 0.03, y, z], '#1d1c1a', [-1, 0, 0]); } }); }

  // ---------- paños de piedra irregular con junta de mortero en relieve ----------
  const rec = (q: P2[], a: number, b: number, k: number) => { const o: P2[] = []; q.forEach((p, i) => { const n = q[(i + 1) % q.length], f0 = a * p[0] + b * p[1] - k, f1 = a * n[0] + b * n[1] - k; if (f0 <= 0) o.push(p); if (f0 * f1 < 0) { const s = f0 / (f0 - f1); o.push([p[0] + (n[0] - p[0]) * s, p[1] + (n[1] - p[1]) * s]); } }); return o; };
  /** `con`: contorno; `sem`: centro y color de cada piedra; `pt`: del plano al pueblo, con lo que sobresale; `g`: media junta. */
  const mamposteria = (con: P2[], sem: [number, number, string][], pt: (a: number, b: number, sale: number) => V3, n: V3, g: number, junta: Tono, bulto: number, sucio: (p: V3, c: Color) => Color) => {
    const V = (q: P2[]) => q.map((v) => new Vector2(...v)), dentroDe = (q: P2[], k: number): P2[] => { const cx = q.reduce((s, p) => s + p[0], 0) / q.length, cy = q.reduce((s, p) => s + p[1], 0) / q.length; return q.map(([a, b]) => { const l = Math.hypot(a - cx, b - cy) || 1, f = Math.max(0.2, 1 - k / l); return [cx + (a - cx) * f, cy + (b - cy) * f]; }); };
    const huecos: P2[][] = [], alBorde = (a: number, b: number) => Math.min(...con.map((p, k) => { const f = con[(k + 1) % con.length], x = f[0] - p[0], y = f[1] - p[1], t = Math.max(0, Math.min(1, ((a - p[0]) * x + (b - p[1]) * y) / (x * x + y * y || 1))); return Math.hypot(a - p[0] - x * t, b - p[1] - y * t); }));
    const cx0 = con.reduce((v, p) => v + p[0], 0) / con.length, cy0 = con.reduce((v, p) => v + p[1], 0) / con.length, mx = Math.max(...con.map((p) => Math.abs(p[0] - cx0))), my = Math.max(...con.map((p) => Math.abs(p[1] - cy0))), menor = con.map(([a, b]): P2 => [cx0 + (a - cx0) * (1 - 0.018 / mx), cy0 + (b - cy0) * (1 - 0.018 / my)]);
    sem.forEach((s, i) => {
      let q = menor;
      sem.forEach((o, j) => { if (i === j || q.length < 3) return; const a = o[0] - s[0], b = o[1] - s[1], l = Math.hypot(a, b); if (l < 1.6) q = rec(q, a / l, b / l, (a * (o[0] + s[0]) + b * (o[1] + s[1])) / 2 / l - g); });
      if (q.length < 3 || Math.abs(ShapeUtils.area(V(q))) < 0.004) return;
      // bordes quebrados: cada lado se parte y se mueve según el sitio, igual para las dos piedras que lo comparten
      const r: P2[] = []; q.forEach((p, k) => { const f = q[(k + 1) % q.length], t = Math.max(1, Math.min(4, Math.round(Math.hypot(f[0] - p[0], f[1] - p[1]) / 0.09))); for (let w = 0; w < t; w++) { const a = p[0] + ((f[0] - p[0]) * w) / t, b = p[1] + ((f[1] - p[1]) * w) / t, am = 0.03 * entre(0.02, 0.08, alBorde(a, b)), u: P2 = [a + (ruido(a * 7, b * 7, 3) - 0.5) * am, b + (ruido(a * 7, b * 7, 9) - 0.5) * am]; r.push(u); } });
      if (r.length < 3) return; huecos.push(r);
      const base = new Color(s[2]), t = (p: V3) => sucio(p, base.clone().multiplyScalar(0.78 + 0.44 * nube(p, 5, i * 1.7))), bi = dentroDe(r, 0.012), me = dentroDe(r, 0.05), cx = r.reduce((v, p) => v + p[0], 0) / r.length, cy = r.reduce((v, p) => v + p[1], 0) / r.length, al = (p: P2, k: number) => bulto * k * (0.65 + 0.7 * ruido(p[0] * 11, p[1] * 11, i));
      const o0 = r.map((p) => pt(p[0], p[1], 0.024)), o1 = bi.map((p) => pt(p[0], p[1], 0.002)), o2 = me.map((p) => pt(p[0], p[1], al(p, 0.8))), ce = pt(cx, cy, al([cx, cy], 1));
      r.forEach((_p, k) => { const f = (k + 1) % r.length, jo = (p: V3) => junta(p).multiplyScalar(0.66);
        m.con(MAT.hormigon, () => { m.triV(o0[k], o0[f], o1[f], junta(o0[k]), junta(o0[f]), jo(o1[f]), n); m.triV(o0[k], o1[f], o1[k], junta(o0[k]), jo(o1[f]), jo(o1[k]), n); });
        m.con(MAT.piedra, () => { m.triV(o1[k], o1[f], o2[f], t(o1[k]).multiplyScalar(0.8), t(o1[f]).multiplyScalar(0.8), t(o2[f]), n); m.triV(o1[k], o2[f], o2[k], t(o1[k]).multiplyScalar(0.8), t(o2[f]), t(o2[k]), n); m.triV(o2[k], o2[f], ce, t(o2[k]), t(o2[f]), t(ce), n); }); });
    });
    const todo = [...con, ...huecos.flat()].map((p) => pt(p[0], p[1], 0.024));
    m.con(MAT.hormigon, () => { for (const [a, b, c] of ShapeUtils.triangulateShape(V(con), huecos.map(V))) m.triV(todo[a], todo[b], todo[c], junta(todo[a]), junta(todo[b]), junta(todo[c]), n); });
  };

  // ---------- murete sur: mampostería tosca bajo la coronación de hormigón ----------
  { const y1 = COR - 0.2, L = PATIO.z1 - zS, H = y1 - B, sem: [number, number, string][] = [], T = ['#a58c6e', '#b59c7c', '#94795f', '#a8906f', '#b7a184', '#9c8268'];
    for (let j = 0, k = 0; j < 4; j++) for (let i = 0; i < 6; i++, k++) sem.push([(i + 0.5 + (j % 2) * 0.35 + (h3(k, 1, 0) - 0.5) * 0.6) * (L / 6), (j + 0.5 + (h3(k, 2, 0) - 0.5) * 0.5) * (H / 4), T[Math.floor(h3(k, 3, 0) * 6)]]);
    mamposteria([[0, 0], [L, 0], [L, H], [0, H]], sem, (a, b, s) => [XM - s, B + b, zS + a], [-1, 0, 0], 0.016, hormigon(new Color('#857b6a'), 0.6, B + 0.3), 0.06, (p, c) => { c.lerp(negro, 0.5 * entre(0.5, 0.7, nube(p, 2.4, 71))); return c.lerp(musgo, 0.6 * entre(0.55, 0.72, nube(p, 1.9, 33) + 0.15 * entre(B + 0.6, B, p[1]))); });
    caraX(XM - 0.05, zS, zF, y1, COR - 0.09, -1, MU, MAT.hormigon); m.con(MAT.hormigon, () => m.quad([XM - 0.05, y1, zS], [XM, y1, zS], [XM, y1, zF], [XM - 0.05, y1, zF], '#5e574b', [0, -1, 0]));
    lomo(XM - 0.05, X2, zS, zF, MU); caraX(X2, zS, zF, G - 0.4, COR - 0.09, 1, MU, MAT.hormigon, 0.14); caraZ(zF, XO - 0.1, X2, G - 0.6, COR - 0.03, 1, MU, MAT.hormigon, 0.14);
    // cierre del sur, con la misma coronación
    caraZ(PATIO.z1, XO, XM, B - 0.05, COR - 0.09, -1, MU, MAT.hormigon); pano((u, v) => { const a = Math.PI * v; return [XO - 0.1 + (XM - XO + 0.1) * u, COR - 0.09 + Math.sin(a) * 0.09, (PATIO.z1 + zF) / 2 - Math.cos(a) * (zF - PATIO.z1) / 2]; }, 12, 6, MU, ARRIBA, MAT.hormigon);
    // firme que cierra el pico entre el patio y la calle
    tapa(XO - 0.4, XM + 0.3, zF - 0.02, -47.3, 0, () => new Color('#746c65'), MAT.asfalto, 0.5, 0, (x, z) => suelo(x, z) + 0.166);
    // hierbas que salen de las juntas (Guía de Soria y Proynerso)
    m.con(MAT.hoja, () => { for (const [z, y, n] of [[0.08, 0.7, 34], [0.4, 0.3, 16], [0.9, 0.5, 20], [1.25, 0.36, 24]] as const) for (let k = 0; k < n; k++) { const q = (e: number) => h3(k, z * 10 + e, y), a0: V3 = [XM - 0.03, B + y + (q(1) - 0.5) * 0.06, zS + z + (q(2) - 0.5) * 0.14], l = 0.1 + 0.2 * q(3), dz = (q(4) - 0.5) * 0.22, me: V3 = [a0[0] - 0.05 - 0.05 * q(5), a0[1] + l * 0.7, a0[2] + dz * 0.5], fi: V3 = [me[0] - 0.05, a0[1] + l * (0.7 + 0.3 * q(6)), a0[2] + dz], c = ['#7c8246', '#9a9458', '#b0a468', '#63733a'][Math.floor(q(7) * 4)], g = 0.004; m.quad([a0[0], a0[1], a0[2] - g], [a0[0], a0[1], a0[2] + g], [me[0], me[1], me[2] + g], [me[0], me[1], me[2] - g], c, [-1, 0.3, 0]); m.tri([me[0], me[1], me[2] - g], [me[0], me[1], me[2] + g], fi, c, [-1, 0.3, 0]); } }); }
  // murete del parque: humedad en la cara que da al patio
  { const y1 = suelo(-100.2, -52.5) + 0.41, MO = hormigon(new Color('#aaa294'), 0.8, B + 0.75); caraX(XO + 0.012, PATIO.z0, PATIO.z1, B, y1, -1 * -1, MO, MAT.hormigon, 0.13); }

  // ---------- basamento: dos hiladas de sillares ----------
  const S1 = B + 0.74, S2 = COR - 0.07, SAL = 0.03, TS = ['#b0917a', '#a88a70', '#b99c80', '#a27f6a', '#b3957c', '#ac8d74'], cañosZ = [-1.38, -0.98, -0.74, -0.42, -0.1, 0.06, 0.5, 1.12];
  const sillar = (cortes: number[], eje: 0 | 2, org: number, sem: number): Tono => (p) => {
    const s = p[eje] - org; let k = 0; while (k < cortes.length && s > cortes[k]) k++; const j = Math.min(...cortes.map((c) => Math.abs(c - s)), 9);
    const c = new Color(TS[(k * 5 + sem) % 6]).multiplyScalar(0.82 + 0.36 * nube(p, 3.1, sem * 9)); c.lerp(gris, 0.55 * entre(0.05, 0.0, j));
    c.lerp(gris, 0.3); c.lerp(blanco, 0.4 * entre(0.55, 0.62, nube([p[0], p[1] * 0.7, p[2]], 13, 14 + sem))); c.lerp(pardo, 0.4 * entre(0.56, 0.66, nube(p, 6.3, 91 + sem))); c.lerp(negro, 0.5 * entre(0.56, 0.72, nube([p[0] * 2, p[1] * 0.4, p[2] * 2], 2.6, 66)));
    if (p[1] > S1 - 0.12 && p[1] < S1) c.lerp(negro, 0.45);
    // franja mojada: musgo y verdín por encima del agua, más alta junto a los caños
    const y = p[1] - AG, alto = 0.2 + 0.16 * nube(p, 3, 5) + (eje === 2 ? 0.1 * Math.max(0, ...cañosZ.map((z) => 1 - Math.abs(p[2] - zc - z) / 0.16)) : 0.1);
    if (y < alto) { c.lerp(musgo.clone().lerp(new Color('#6b4a1e'), ruido(p[2] * 6, p[1] * 6, 2)), 0.85 * entre(alto, alto - 0.14, y)); c.lerp(hondo, 0.75 * entre(0.12, 0.0, y)); }
    return c;
  };
  const CB = [0.62, 1.3, 1.98, 2.68], CA = [0.5, 1.02, 1.56, 2.12, 2.7], XT = XF + FO, zn = zc - ML, zs = zc + ML, desgaste = (p: V3) => 0.02 * (ruido(p[0] * 9, p[1] * 9, p[2] * 9) - 0.5);
  const cuerpoB = (y0: number, y1: number, sale: number, cz: number[], sem: number) => {
    const tz = sillar(cz, 2, zn, sem), tx = sillar([0.55], 0, XF, sem + 2), nv = pasos(y1 - y0, 0.048);
    pano((u, v) => { const p: V3 = [XF - sale, y0 + (y1 - y0) * v, zn - sale + (2 * ML + 2 * sale) * u]; return u > 0 && u < 1 && v > 0 && v < 1 ? [p[0] + desgaste(p), p[1], p[2]] : p; }, 68, nv, tz, [-1, 0, 0], MAT.piedra);
    for (const g of [-1, 1]) pano((u, v) => { const p: V3 = [XF - sale + (FO + sale) * u, y0 + (y1 - y0) * v, g < 0 ? zn - sale : zs + sale]; return u > 0 && u < 1 && v > 0 && v < 1 ? [p[0], p[1], p[2] + desgaste(p)] : p; }, 18, nv, tx, [0, 0, g], MAT.piedra);
    // juntas verticales de mortero, algo salidas
    m.con(MAT.hormigon, () => { for (const c of cz) { const z = zn + c, x = XF - sale - 0.009, a = Math.max(y0, AG + 0.12), l = 0.009; m.quad([x, a, z - l], [x, a, z + l], [x, y1, z + l], [x, y1, z - l], '#a5957f', [-1, 0, 0]); for (const q of [-1, 1]) m.quad([x, a, z + q * l], [x, y1, z + q * l], [XF - sale + 0.012, y1, z + q * l * 1.7], [XF - sale + 0.012, a, z + q * l * 1.7], '#8f7d68', [-0.4, 0, q]); } });
  };
  cuerpoB(B - 0.05, S1 - 0.02, 0, CB, 0); cuerpoB(S1, S2, SAL, CA, 3);
  // ranura entre hiladas, con el canto de abajo a la sombra
  m.con(MAT.piedra, () => { const o = SAL, a: V3[] = [[XF - o, S1, zn - o], [XT, S1, zn - o], [XT, S1, zs + o], [XF - o, S1, zs + o]]; m.quad(a[0], a[1], a[2], a[3], '#3a332a', [0, -1, 0]); caraX(XF + 0.012, zn, zs, S1 - 0.03, S1 + 0.002, -1, () => hondo.clone(), MAT.piedra, 0.8); });
  caraX(XT, zn, zs, G - 0.3, S2, 1, hormigon(new Color('#a39a8a'), 0.7), MAT.hormigon, 0.12);
  // losa de remate, gastada, con el canto matado
  { const o = 0.055, x0 = XF - SAL - o, x1 = XT + 0.03, z0 = zn - SAL - o, z1 = zs + SAL + o, ch = 0.014, LO: Tono = (p) => { const c = hormigon(new Color('#c4b7a2'), 0.45)(p); return c.lerp(new Color('#a9785a'), 0.35 * entre(0.6, 0.72, nube(p, 1.8, 83))); };
    tapa(x0 + ch, x1, z0 + ch, z1 - ch, COR, LO, MAT.hormigon, 0.09); caraX(x0, z0, z1, S2, COR - ch, -1, LO, MAT.hormigon, 0.09); caraX(x1, z0, z1, G - 0.05, COR - 0.002, 1, LO, MAT.hormigon, 0.14); for (const g of [-1, 1]) caraZ(g < 0 ? z0 : z1, x0, x1, S2, COR - ch, g, LO, MAT.hormigon, 0.09);
    m.con(MAT.hormigon, () => { m.quad([x0, COR - ch, z0], [x0, COR - ch, z1], [x0 + ch, COR, z1 - ch], [x0 + ch, COR, z0 + ch], '#c8beac', [-1, 1, 0]); m.quad([x0, COR - ch, z0], [x1, COR - ch, z0], [x1, COR, z0 + ch], [x0 + ch, COR, z0 + ch], '#bdb29f', [0, 1, -1]); m.quad([x0, COR - ch, z1], [x1, COR - ch, z1], [x1, COR, z1 - ch], [x0 + ch, COR, z1 - ch], '#c2b7a4', [0, 1, 1]); m.quad([x0, S2, z0], [x1, S2, z0], [x1, S2, z1], [x0, S2, z1], '#4d463b', [0, -1, 0]); }); }

  // ---------- pilón: rodea el frente y dobla por el costado sur ----------
  const PI = hormigon(new Color('#b3a994'), 0.45, B + 0.14), xe = XF - VU, xi = xe + GR, pN = zn - 0.12, pS = zs + 0.36, yP = B + HP;
  caraX(xe, pN - GR, PATIO.z1, B, yP - 0.012, -1, PI, MAT.hormigon); caraZ(pN - GR, xe, XF + 0.1, B, yP - 0.012, -1, PI, MAT.hormigon);
  tapa(xe + 0.012, xi, pN - GR, pS, yP, PI, MAT.hormigon, 0.08); tapa(xi, XM, pN - GR, pN, yP, PI, MAT.hormigon, 0.08);
  m.con(MAT.hormigon, () => m.quad([xe, yP - 0.012, pN - GR], [xe, yP - 0.012, PATIO.z1], [xe + 0.012, yP, PATIO.z1], [xe + 0.012, yP, pN - GR], '#c5bba7', [-1, 1, 0]));
  const vaso: Tono = (p) => PI(p).lerp(musgo, 0.55).lerp(hondo, 0.35 + 0.35 * entre(AG + 0.06, AG, p[1]));
  caraX(xi, pN, pS, AG - 0.02, yP, 1, vaso, MAT.hormigon); caraZ(pN, xi, XM, AG - 0.02, yP, 1, vaso, MAT.hormigon); caraZ(pS, xi, XM, AG - 0.02, yP, -1, vaso, MAT.hormigon);
  // losa que sigue a ras del pilón hacia el sur, mojada donde rebosa
  tapa(xe + 0.012, XM, pS, PATIO.z1, yP, (p) => { const c = PI(p); return c.lerp(pardo, 0.7 * entre(0.44, 0.6, nube(p, 1.7, 15) + 0.3 * entre(0.7, 0, p[2] - pS))); }, MAT.hormigon, 0.1);
  const limo: Tono = (p) => new Color('#4f4c2c').lerp(new Color('#8a7a4a'), entre(0.4, 0.7, nube(p, 2.6, 19))).lerp(new Color('#23251a'), 0.8 * entre(0.16, 0, Math.min(Math.abs(p[0] - XF) + (p[2] > zs ? 1 : 0), p[0] - xi, pS - p[2])));
  tapa(xi, XF + 0.02, pN, pS, AG, limo, MAT.agua, 0.09); tapa(XF + 0.02, XM, zs - 0.02, pS, AG, limo, MAT.agua, 0.09); tapa(XF + 0.02, XM, pN, zn + 0.02, AG, limo, MAT.agua, 0.12);

  // ---------- once caños de cobre con su chorro ----------
  const tubo = (a: V3, b: V3, r: number, c: string) => tuboRedondo(m, a, b, r, c);
  const chorro = (x: number, z: number, dx: number, dz: number, k: number) => {
    const y = AG + 0.2 + 0.035 * (h3(k, 4, 1) - 0.5), la = 0.11 + 0.04 * h3(k, 5, 1), f = 0.11 + 0.05 * h3(k, 6, 1), a: V3 = [x - dx * 0.03, y, z - dz * 0.03], b: V3 = [x + dx * la, y - 0.012, z + dz * la]; tubo(a, b, 0.017, k % 3 ? '#8a5c3c' : '#6f5a44');
    const p = (t: number, s: number, al: number): V3 => { const g = 0.0085 * (1 + 0.7 * t); return [b[0] + dx * f * t - dz * s * g, b[1] - 0.004 - (b[1] - AG) * t * t + al * g, b[2] + dz * f * t + dx * s * g]; };
    m.con(MAT.agua, () => { for (let i = 0; i < 6; i++) { const t = i / 6, u = (i + 1) / 6; m.quad(p(t, -1, 0), p(t, 1, 0), p(u, 1, 0), p(u, -1, 0), i > 3 ? '#e4ecec' : '#c3d0d2', [dx, 0.7, dz]); m.quad(p(t, 0, -1), p(t, 0, 1), p(u, 0, 1), p(u, 0, -1), '#d3dee0', [-dz, 0, dx]); }
      // espuma donde cae
      const cx = b[0] + dx * f, cz = b[2] + dz * f, bl = new Color('#e6ece8'), R = 0.075, n = 14; for (let i = 0; i < n; i++) { const g = (q: number): V3 => { const t = (q % n) / n * 6.2832, r = R * (0.8 + 0.4 * h3(q % n, k, 7)); return [cx + Math.cos(t) * r, AG + 0.005, cz + Math.sin(t) * r]; }, u = g(i), v = g(i + 1); m.triV([cx, AG + 0.012, cz], u, v, bl, limo(u), limo(v), ARRIBA); } });
  };
  cañosZ.forEach((z, k) => chorro(XF, zc + z, -1, 0, k));
  [0.09, 0.2, 0.31].forEach((x, k) => chorro(XF + x, zs, 0, 1, k + 8));
  // desagüe más alto, a medio basamento
  { const y = AG + 0.44, z = zc + 0.2, c = (a: number, r: number, x: number): V3 => [x, y + Math.sin(a) * r, z + Math.cos(a) * r]; for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.2832, b = ((k + 1) / 12) * 6.2832; m.con(MAT.metal, () => m.quad(c(a, 0.036, XF - 0.02), c(b, 0.036, XF - 0.02), c(b, 0.026, XF - 0.022), c(a, 0.026, XF - 0.022), '#6e655a', [-1, 0, 0])); m.con(MAT.liso, () => m.tri(c(a, 0.027, XF - 0.018), c(b, 0.027, XF - 0.018), [XF - 0.018, y, z], '#12110f', [-1, 0, 0])); } }

  // losa inclinada entre los escalones y el pilón
  { const z0 = PATIO.zp + 0.12, z1 = pN - GR, a = B + 0.44, b = B + 0.27, LI = hormigon(new Color('#aaa08d'), 0.6); tapa(xe, XM, z0, z1, b, LI, MAT.hormigon, 0.1, a - b); caraX(xe, z0, z1, B, b, -1, LI, MAT.hormigon); pano((u, v) => [xe + (XM - xe) * u, B + (b - B + (a - b) * u) * v, z0], 10, 4, LI, [0, 0, -1], MAT.hormigon); pano((u, v) => [xe + (XM - xe) * u, B + (b - B + (a - b) * u) * v, z1], 10, 4, LI, [0, 0, 1], MAT.hormigon); }

  // ---------- cuerpo: costados de hormigón que se meten en el hombro, y paños de piedra ----------
  const Y0 = COR, FR = XF + 0.11, TRA = FR + 1.0, PERF: P2[][] = [[[1.42, 0], [1.415, 0.15], [1.4, 0.32], [1.35, 0.5], [1.26, 0.67], [1.13, 0.83], [0.98, 0.98], [0.85, 1.13], [0.75, 1.29], [0.67, 1.45]], [[0.57, 1.45], [0.57, 1.66], [0.26, 2.03]]];
  const COS = hormigon(new Color('#978e7e'), 1.15), OC = '#b2986a', CR = '#c4b083', AM = '#b5925a', RO = '#7f5449', PD = '#a78d63', GZ = '#a89c80';
  const SEM: [number, number, string][][] = [[
    [-1.1, 0.14, CR], [-0.78, 0.2, OC], [-0.5, 0.18, AM], [-0.24, 0.2, OC], [0.02, 0.16, CR], [0.28, 0.2, OC], [0.52, 0.17, PD], [0.78, 0.2, OC], [1.08, 0.18, CR],
    [-1.12, 0.46, PD], [-0.84, 0.55, CR], [-0.5, 0.5, GZ], [-0.18, 0.5, RO], [0.22, 0.48, RO], [0.62, 0.52, AM], [0.98, 0.5, PD],
    [-0.8, 0.8, GZ], [-0.42, 0.78, CR], [-0.12, 0.78, OC], [0.3, 0.8, CR], [0.68, 0.82, OC],
    [-0.52, 1.06, PD], [-0.1, 1.12, CR], [0.34, 1.12, GZ], [0.5, 1.32, CR], [-0.36, 1.34, OC], [0.08, 1.38, PD]],
  [[-0.32, 1.56, OC], [0.0, 1.54, CR], [0.32, 1.57, AM], [-0.2, 1.76, RO], [0.12, 1.75, CR], [0.02, 1.93, GZ]]];
  PERF.forEach((pf, tr) => {
    const xa = FR + (tr ? 0.05 : 0), xb = TRA - (tr ? 0.05 : 0), bo = tr ? 0.05 : 0.15, top = pf[pf.length - 1][1];
    for (const g of [-1, 1]) for (let k = 0; k + 1 < pf.length; k++) { const [w0, h0] = pf[k], [w1, h1] = pf[k + 1], l = Math.hypot(w1 - w0, h1 - h0), nz = (h1 - h0) / l, ny = (w0 - w1) / l;
      pano((u, v) => { const p: V3 = [xa + (xb - xa) * u, Y0 + h0 + (h1 - h0) * v, zc + g * (w0 + (w1 - w0) * v)], d = u > 0 && u < 1 && v > 0 && v < 1 ? desgaste(p) * 1.2 : 0; return [p[0], p[1] + ny * d, p[2] + g * nz * d]; }, 15, pasos(l, 0.06), COS, [0, ny, g * nz], MAT.hormigon); }
    tapa(xa, xb, zc - pf[pf.length - 1][0], zc + pf[pf.length - 1][0], Y0 + top, COS, MAT.hormigon, 0.12);
    // marco liso y piedras, por delante y por la cara de la plaza
    const din = pf.map(([w, h], k): P2 => [w - bo * (tr && k === 2 ? 0.8 : 1), k === pf.length - 1 ? h - (tr ? 0.04 : 0.02) : h + (k ? 0 : 0.015)]);
    for (const g of [-1, 1]) {
      const x = g < 0 ? xa : xb, pt = (a: number, b: number, s: number): V3 => [x + g * s, Y0 + b, zc + a], n: V3 = [g, 0, 0], MA = hormigon(new Color('#a79d8b'), 0.8);
      m.con(MAT.hormigon, () => { const cu = (a: V3, b: V3, c: V3, d: V3, nn: V3) => { m.triV(a, b, c, MA(a), MA(b), MA(c), nn); m.triV(a, c, d, MA(a), MA(c), MA(d), nn); };
        for (const q of [-1, 1]) for (let k = 0; k + 1 < pf.length; k++) { const [a, b] = [pf[k], pf[k + 1]], [c, d] = [din[k], din[k + 1]], me = (s: P2, t: P2): P2 => [(s[0] + t[0]) / 2, (s[1] + t[1]) / 2], e0 = me(a, c), e1 = me(b, d);
          cu(pt(q * a[0], a[1], 0.012), pt(q * b[0], b[1], 0.012), pt(q * e1[0], e1[1], 0.03), pt(q * e0[0], e0[1], 0.03), n); cu(pt(q * e0[0], e0[1], 0.03), pt(q * e1[0], e1[1], 0.03), pt(q * d[0], d[1], 0.024), pt(q * c[0], c[1], 0.024), n); cu(pt(q * a[0], a[1], 0), pt(q * b[0], b[1], 0), pt(q * b[0], b[1], 0.012), pt(q * a[0], a[1], 0.012), [0, 0, q]); }
        const t = pf[pf.length - 1], i = din[din.length - 1]; cu(pt(-t[0], t[1], 0.012), pt(t[0], t[1], 0.012), pt(i[0], i[1], 0.024), pt(-i[0], i[1], 0.024), n); });
      // la cara de la plaza se ve de lejos en Street View: mismas piedras, con otro orden
      mamposteria([...din.map(([w, h]): P2 => [w, h]), ...[...din].reverse().map(([w, h]): P2 => [-w, h])], g < 0 ? SEM[tr] : SEM[tr].map(([a, b, c], k) => [-a + (h3(k, 8, tr) - 0.5) * 0.1, b + (h3(k, 9, tr) - 0.5) * 0.06, c]), pt, n, 0.012, hormigon(new Color('#b3aa96'), 0.45), 0.02, (p, c) => { c.lerp(negro, 0.35 * entre(0.56, 0.72, nube([p[0], p[1] * 0.5, p[2]], 3.2, 29))); return c.lerp(blanco, 0.35 * entre(0.62, 0.74, nube(p, 5.2, 47))); });
    }
  });

  // ---------- farol ----------
  { const y = Y0 + 2.03, xm = (FR + TRA) / 2, FU = '#26312f', giro = (R: P2[], c: string, mat: number, n = 16, estrias = 0) => m.con(mat, () => { for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) { const p = (q: number, [r, h]: P2): V3 => { const a = (q / n) * 6.2832, s = r * (1 - (q % 2) * estrias); return [xm + Math.cos(a) * s, y + h, zc + Math.sin(a) * s]; }, a = ((k + 0.5) / n) * 6.2832; m.quad(p(k, R[i]), p(k + 1, R[i]), p(k + 1, R[i + 1]), p(k, R[i + 1]), c, [Math.cos(a), (R[i][0] - R[i + 1][0]) * 3, Math.sin(a)]); } });
    giro([[0.15, 0], [0.15, 0.03], [0.12, 0.05]], FU, MAT.metal); giro([[0.08, 0.05], [0.115, 0.12], [0.1, 0.2], [0.066, 0.36], [0.06, 0.42]], FU, MAT.metal, 24, 0.16); giro([[0.082, 0.42], [0.082, 0.46], [0.055, 0.48], [0.04, 0.62], [0.042, 0.78], [0.075, 0.82], [0.1, 0.9], [0.11, 0.92]], FU, MAT.metal);
    giro([[0.1, 0.92], [0.245, 1.3]], '#a9b6bb', MAT.vidrio, 20); giro([[0.035, 0.93], [0.045, 1.2]], '#e6e4da', MAT.plastico, 10); giro([[0.27, 1.29], [0.27, 1.325], [0.24, 1.37], [0.16, 1.42], [0.0, 1.45]], '#8c9490', MAT.metal, 20); giro([[0.27, 1.29], [0.0, 1.29]], '#c9cdca', MAT.metal, 20); }

  // ---------- barandilla azul de tres tubos redondos ----------
  const baranda = (a: P2, b: P2, y: number) => barandaAzul(m, a, b, y);
  const xb = (XM + X2) / 2, zb = (PATIO.z1 + zF) / 2;
  baranda([xb, PATIO.z0 + 0.12], [xb, zN - 0.22], COR); baranda([xb, zS + 0.3], [xb, zb], COR); baranda([xb, zb], [XO - 0.1, zb], COR);
  // cartel de agua no potable, en el extremo de la barandilla (Proynerso)
  { const x = XM + 0.13, z = zN - 0.3, y = COR + 0.36, q = (a: number, b: number, d: number): V3 => [x - d, y + b, z + a], disco = (r: number, d: number, c: string) => { for (let k = 0; k < 20; k++) { const g = (k / 20) * 6.2832, h = ((k + 1) / 20) * 6.2832; m.tri(q(0, 0.09, d), q(Math.cos(g) * r, 0.09 + Math.sin(g) * r, d), q(Math.cos(h) * r, 0.09 + Math.sin(h) * r, d), c, [-1, 0, 0]); } }, ca = (a0: number, a1: number, b0: number, b1: number, d: number, c: string) => m.quad(q(a0, b0, d), q(a1, b0, d), q(a1, b1, d), q(a0, b1, d), c, [-1, 0, 0]);
    m.con(MAT.plastico, () => { ca(-0.11, 0.11, -0.16, 0.2, 0, '#eeece6'); m.quad(q(-0.11, -0.16, -0.004), q(0.11, -0.16, -0.004), q(0.11, 0.2, -0.004), q(-0.11, 0.2, -0.004), '#b9b8b2', [1, 0, 0]); disco(0.09, 0.003, '#c0343a'); disco(0.072, 0.005, '#f0eee8'); ca(-0.012, 0.034, 0.1, 0.122, 0.007, '#24262a'); ca(0.016, 0.034, 0.07, 0.122, 0.007, '#24262a'); ca(-0.03, -0.012, 0.03, 0.06, 0.007, '#24262a');
      m.quad(q(-0.057, 0.135, 0.009), q(-0.045, 0.147, 0.009), q(0.057, 0.045, 0.009), q(0.045, 0.033, 0.009), '#c0343a', [-1, 0, 0]); for (const b of [-0.045, -0.085, -0.125]) ca(-0.09, 0.09, b, b + 0.03, 0.003, '#c8545a'); }); }
  // papelera azul en la barandilla del parque
  { const x = XO - 0.36, z = -54.3, y = suelo(-100.2, -52.5) + 0.5, c = '#2f63b8'; caraX(x - 0.13, z - 0.17, z + 0.17, y, y + 0.5, -1, () => new Color(c), MAT.plastico, 0.5); caraX(x + 0.13, z - 0.17, z + 0.17, y, y + 0.5, 1, () => new Color(c), MAT.plastico, 0.5); for (const g of [-1, 1]) caraZ(z + g * 0.17, x - 0.13, x + 0.13, y, y + 0.5, g, () => new Color(c), MAT.plastico, 0.5); tapa(x - 0.13, x + 0.13, z - 0.17, z + 0.17, y + 0.47, () => new Color('#15181d'), MAT.plastico, 0.5); m.con(MAT.plastico, () => m.quad([x - 0.13, y, z - 0.17], [x + 0.13, y, z - 0.17], [x + 0.13, y, z + 0.17], [x - 0.13, y, z + 0.17], c, [0, -1, 0])); }

  // ---------- por dónde no se pasa ----------
  segs.push([XM, PATIO.z0, XM, PATIO.z1], [X2, PATIO.z0, X2, zn], [XM, PATIO.z0, X2, PATIO.z0], [X2, zs, X2, zF], [XO, PATIO.z1, XM, PATIO.z1], [XO, zF, X2, zF], [xe, PATIO.zp + 0.12, xe, PATIO.z1], [xe, PATIO.zp + 0.12, XM, PATIO.zp + 0.12], [XT + 0.03, zn, XT + 0.03, zs], [X2, zn, XT + 0.03, zn], [X2, zs, XT + 0.03, zs]);
}
