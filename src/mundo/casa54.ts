/** Calle las Colmenas 54 (Street View de abril de 2024, foto de cerca): revoco rosa liso con juntas finas, un paño rehundido,
 *  zócalo de tres hiladas de baldosa, recercados tostados con filo blanco, contrafuerte de esquina, pedestal con la placa del
 *  sol y la luna, puerta remetida, contador, tubo y canalones. Anchos del Catastro; el resto, proporcional a la foto. */
import { CIFRAS, ventanaR, type Hueco } from './carpinteria';
import { MAT, type Malla, type V3 } from './malla';
import { Pared } from './pared';

const TOSTADO = '#d3a084', BALDOSA = '#cf9677', LECHADA = '#e6d3c6', FILO = '#efe3da', LLAGA = '#b98a77', BLANCO = '#ece8e3', PARDO = '#3f302b', CANTO = '#c08464';

/** Tubo de seis caras que sigue una lista de puntos. */
function tubo(d: Malla, q: V3[], r: number, c: string) {
  for (let i = 0; i + 1 < q.length; i++) {
    const a = q[i], b = q[i + 1], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(v[0], v[1], v[2]) || 1, t = v.map((x) => x / l);
    const w = Math.abs(t[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0];
    let e = [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]]; const le = Math.hypot(e[0], e[1], e[2]); e = e.map((x) => x / le);
    const f = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]];
    const o = (p: V3, k: number): V3 => { const g = (k * Math.PI) / 3; return [0, 1, 2].map((j) => p[j] + (e[j] * Math.cos(g) + f[j] * Math.sin(g)) * r) as V3; };
    for (let k = 0; k < 6; k++) { const g = ((k + 0.5) * Math.PI) / 3; d.quad(o(a, k), o(b, k), o(b, k + 1), o(a, k + 1), c, [0, 1, 2].map((j) => e[j] * Math.cos(g) + f[j] * Math.sin(g)) as V3); }
  }
}

/** Canto redondeado de baldosa, de a a b, con el vuelo hacia la calle. */
function bocel(d: Malla, P: Pared, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) {
  const r = (y1 - y0) / 2, ym = (y0 + y1) / 2, n = 6;
  P.caja(d, a, b, y0, y1, d0, d1 - r, c);
  for (let k = 0; k < n; k++) {
    const t0 = -Math.PI / 2 + (k * Math.PI) / n, t1 = t0 + Math.PI / n, tm = (t0 + t1) / 2, e = (s: number, t: number) => P.en(s, ym + Math.sin(t) * r, d1 - r + Math.cos(t) * r);
    d.quad(e(a, t0), e(b, t0), e(b, t1), e(a, t1), c, [P.nx * Math.cos(tm), Math.sin(tm), P.nz * Math.cos(tm)]);
    for (const [s, g] of [[a, -1], [b, 1]]) d.tri(P.en(s, ym, d1 - r), e(s, t0), e(s, t1), c, [P.ux * g, 0, P.uz * g]);
  }
}

/** Piedra irregular: mampuestos achaflanados sobre un fondo de mortero. */
function mampuestos(d: Malla, P: Pared, a: number, b: number, y0: number, y1: number, sal: number, sem: number) {
  const rnd = (k: number) => { const v = Math.sin(sem * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); };
  const COL = ['#a9765a', '#b98d6b', '#9c6a52', '#c2a07c', '#8f7460', '#b07f5e', '#a68b72'];
  P.plano(d, a, b, y0, y1, sal, '#9b8571');
  let y = y0, k = 0;
  while (y < y1 - 0.03) {
    const h = Math.min(y1 - y, 0.1 + rnd(k++) * 0.15); let s = a;
    while (s < b - 0.02) {
      const w = Math.min(b - s, 0.1 + rnd(k++) * 0.26), j = 0.016, x0 = s + j, x1 = Math.max(x0 + 0.02, s + w - j), v0 = y + j, v1 = Math.max(v0 + 0.02, y + h - j), z = 0.018 + rnd(k++) * 0.022, c = COL[Math.floor(rnd(k++) * COL.length)];
      const t = (q: number) => (rnd(k + q) - 0.5) * 0.05;
      const o: [number, number][] = [[x0, v0], [x1, v0], [x1, v1], [x0, v1]], i: [number, number][] = [[x0 + 0.02 + t(1), v0 + 0.018 + t(2)], [x1 - 0.02 + t(3), v0 + 0.018 + t(4)], [x1 - 0.02 + t(5), v1 - 0.018 + t(6)], [x0 + 0.02 + t(7), v1 - 0.018 + t(8)]];
      const O = o.map(([u, v]) => P.en(u, v, sal)), I = i.map(([u, v]) => P.en(u, v, sal + z)); k += 9;
      d.quad(I[0], I[1], I[2], I[3], c, [P.nx, 0, P.nz]);
      const N: V3[] = [[P.nx, -1.2, P.nz], [P.nx + P.ux, 0, P.nz + P.uz], [P.nx, 1.2, P.nz], [P.nx - P.ux, 0, P.nz - P.uz]];
      for (let q = 0; q < 4; q++) d.quad(O[q], O[(q + 1) % 4], I[(q + 1) % 4], I[q], c, N[q]);
      s += w;
    }
    y += h;
  }
}

/** Placa redonda de metal envejecido: sol de rayos con perlas en el borde y una luna creciente en el centro. */
function solYLuna(d: Malla, P: Pared, s: number, y: number, z: number, R: number) {
  const n: V3 = [P.nx, 0, P.nz], e = (a: number, r: number, h: number): V3 => P.en(s - Math.cos(a) * r * R, y + Math.sin(a) * r * R, z + h);
  const aro = (r0: number, h0: number, r1: number, h1: number, c: string | ((k: number) => string), K = 32) => {
    for (let k = 0; k < K; k++) {
      const a = (k * 2 * Math.PI) / K, b = ((k + 1) * 2 * Math.PI) / K, m = (a + b) / 2, g = h1 < h0 ? 1 : h1 > h0 ? -1 : 0;
      d.quad(e(a, r0, h0), e(b, r0, h0), e(b, r1, h1), e(a, r1, h1), typeof c === 'string' ? c : c(k), [n[0] - P.ux * Math.cos(m) * g, Math.sin(m) * g, n[2] - P.uz * Math.cos(m) * g]);
    }
  };
  aro(1, 0, 0.97, 0.022, '#59605b'); aro(0.97, 0.022, 0.5, 0.018, '#6f7a74');
  // Perlas del borde
  for (let k = 0; k < 24; k++) {
    const a = (k * 2 * Math.PI) / 24, c = e(a, 0.86, 0.036), q = (t: number): V3 => { const o = e(a, 0.86, 0.018); return [o[0] + P.ux * Math.cos(t) * 0.075 * R, o[1] + Math.sin(t) * 0.075 * R, o[2] + P.uz * Math.cos(t) * 0.075 * R]; };
    for (let j = 0; j < 8; j++) { const t = (j * Math.PI) / 4, u = t + Math.PI / 4, m = t + Math.PI / 8; d.tri(c, q(t), q(u), k % 2 ? '#b9b39b' : '#8d9a94', [n[0] + P.ux * Math.cos(m), Math.sin(m), n[2] + P.uz * Math.cos(m)]); }
  }
  // Rayos en arista, uno largo y uno corto
  for (let k = 0; k < 24; k++) {
    const a = ((k + 0.5) * 2 * Math.PI) / 24, w = Math.PI / 24, r = k % 2 ? 0.76 : 0.68, i0 = e(a - w, 0.46, 0.02), i1 = e(a + w, 0.46, 0.02), c = e(a, 0.46, 0.036), p = e(a, r, 0.02);
    d.tri(c, i0, p, '#a99a72', n); d.tri(c, i1, p, '#7f7a62', n);
  }
  aro(0.5, 0.018, 0.47, 0.04, '#4c524e'); aro(0.47, 0.04, 0.42, 0.028, '#8b8468');
  // Cara abombada del sol
  for (const [r0, h0, r1, h1] of [[0.42, 0.028, 0.32, 0.042], [0.32, 0.042, 0.18, 0.051], [0.18, 0.051, 0, 0.055]]) aro(r0, h0, r1, h1, '#bfa36e', 24);
  // Luna creciente, a la izquierda, con el perfil hacia la derecha
  const N = 14, T: [number, number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const v = -1 + (2 * k) / N, ext = -Math.sqrt(Math.max(0, 1 - v * v)) * 0.42, per = [-0.02, -0.09, -0.13, -0.12, -0.06, -0.08, -0.05, 0.03, -0.03, -0.09, -0.12, -0.11, -0.08, -0.03, 0][k];
    T.push([v * 0.42, ext, Math.max(ext, per)]);
  }
  const pt = (u: number, v: number, h: number): V3 => P.en(s - u * R, y + v * R, z + h);
  for (let k = 0; k < N; k++) {
    const [v0, a0, b0] = T[k], [v1, a1, b1] = T[k + 1];
    d.quad(pt(a0, v0, 0.034), pt(b0, v0, 0.064), pt(b1, v1, 0.064), pt(a1, v1, 0.034), '#aeb3a6', n);
    d.quad(pt(b0, v0, 0.064), pt(b0, v0, 0.04), pt(b1, v1, 0.04), pt(b1, v1, 0.064), '#5b5f58', [-P.ux, 0, -P.uz]);
  }
  const rasgo = (u0: number, u1: number, v0: number, v1: number, h: number, c: string) => d.quad(pt(u0, v0, h), pt(u1, v0, h), pt(u1, v1, h), pt(u0, v1, h), c, n);
  rasgo(-0.18, -0.12, 0.1, 0.125, 0.0655, '#4a4d47'); rasgo(0.1, 0.2, 0.1, 0.13, 0.056, '#5d4d33'); rasgo(0.02, 0.16, -0.17, -0.145, 0.056, '#6b5433');
}

/** Azulejo cuadrado con el número y cenefa azul, como los que enseñan las fotos. s = centro. */
export function azulejo(d: Malla, P: Pared, s: number, y: number, n: number, r = 0.085, o: { fondo?: string; orla?: [string, string]; tinta?: string; z?: number } = {}) {
  const Z = o.z ?? 0, [o1, o2] = o.orla ?? ['#3f5c92', '#8ea2c4'];
  d.con(MAT.baldosa, () => {
    const q = (u0: number, u1: number, v0: number, v1: number, z: number, c: string) => P.plano(d, s - u1, s - u0, y + v0, y + v1, Z + z, c);
    P.caja(d, s - r - 0.006, s + r + 0.006, y - r - 0.006, y + r + 0.006, 0, Z + 0.008, '#b9ab99'); P.caja(d, s - r, s + r, y - r, y + r, 0, Z + 0.014, o.fondo ?? '#e8e6df');
    for (let k = 0; k < 7; k++) for (const [u, v] of [[k, 0], [k, 6], [0, k], [6, k]]) { const x = -r + 0.012 + (u * (2 * r - 0.024)) / 6, w = -r + 0.012 + (v * (2 * r - 0.024)) / 6; q(x - 0.008, x + 0.008, w - 0.008, w + 0.008, 0.0155, (u + v) % 2 ? o1 : o2); }
    [...String(n)].forEach((c, i, t) => {
      const x = (i - (t.length - 1) / 2) * 0.054, f = CIFRAS[+c], a = 0.018, h = 0.037, g = 0.005, tinta = o.tinta ?? '#26304a';
      [h, 0, -h].forEach((v, k) => { if (f[k] === '1') q(x - a - g, x + a + g, v - g, v + g, 0.0165, tinta); });
      [[-a, 0, h], [a, 0, h], [-a, -h, 0], [a, -h, 0]].forEach(([u, v0, v1], k) => { if (f[3 + k] === '1') q(x + u - g, x + u + g, v0, v1, 0.0165, tinta); });
    });
  });
}

/** Revoco liso, con el mismo material que el resto del muro. */
const revoco = (m: Malla, P: Pared, g: number, f: () => void) => { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 3, L: P.L, g }; f(); m.marco = null; };

/** m: malla general. d: malla de detalle. g: rasante en el centro. */
export function casa54(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[], pared: string, gs: (s: number) => number) {
  const L = P.L, izquierda = L < 4.9, Z = izquierda ? 0.93 : 0.86;
  // Las medidas van de izquierda a derecha según se mira desde la calle.
  const H = (a: number, b: number, y0: number, y1: number): Hueco => ({ a: L - b, b: L - a, y0: g + y0, y1: g + y1 });
  const caja = (a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) => P.caja(d, L - b, L - a, g + y0, g + y1, d0, d1, c);
  const liso = (a: number, b: number, y0: number, y1: number, z: number, c: string) => P.plano(d, L - b, L - a, g + y0, g + y1, z, c);
  const X = (a: number, y: number, z: number) => P.en(L - a, g + y, z);
  /** Juntas del revoco: una llaga fina, sin cambiar el tono del paño. */
  const juntas = (h: [number, number, number][], v: [number, number, number][], z = 0.006) => d.con(MAT.liso, () => {
    for (const [a, b, y] of h) liso(a, b, y - 0.008, y + 0.008, z, LLAGA);
    for (const [s, y0, y1] of v) liso(s - 0.008, s + 0.008, y0, y1, z, LLAGA);
  });
  const cerco = (Q: Pared, h: Hueco, w: number, pie: boolean) => {
    for (const [e, z, c, mt] of [[w + 0.016, 0.016, FILO, MAT.liso], [w, 0.028, TOSTADO, MAT.enfoscado]] as [number, number, string, number][]) d.con(mt, () => {
      Q.caja(d, h.a - e, h.a, h.y0 - (pie ? 0 : 0.03), h.y1 + e, 0, z, c); Q.caja(d, h.b, h.b + e, h.y0 - (pie ? 0 : 0.03), h.y1 + e, 0, z, c); Q.caja(d, h.a, h.b, h.y1, h.y1 + e, 0, z, c);
    });
  };
  const ventana = (Q: Pared, a: number, b: number, y0: number, y1: number, w = 0.12, pers = 1) => {
    const h = H(a, b, y0, y1); if (Q === P) cortes.push(h);
    cerco(Q, h, w, false);
    ventanaR(m, d, Q, h, { carp: BLANCO, pared: TOSTADO, prof: 0.16, sem: 7 + a * 3 + y0, metal: true, persiana: pers, colorPersiana: '#f1f0ee' });
    if (pers) d.con(MAT.plastico, () => { for (const s of [h.a + 0.012, h.b - 0.045]) Q.caja(d, s, s + 0.033, h.y0 + 0.02, h.y1, -0.09, -0.03, BLANCO); for (const f of [0.22, 0.78]) Q.caja(d, h.a + (h.b - h.a) * f - 0.02, h.a + (h.b - h.a) * f + 0.02, h.y0 + 0.02, h.y0 + 0.06, -0.09, -0.055, '#8d8d8a'); });
    d.con(MAT.piedra, () => Q.caja(d, h.a - w - 0.03, h.b + w + 0.03, h.y0 - 0.035, h.y0 + 0.006, -0.12, 0.055, FILO));
  };
  /** Zócalo que imita sillares: dos hiladas y media de piezas y, abajo, una tira lisa. */
  const zocalo = (a: number, b: number, alto: number, z = 0.02) => {
    d.con(MAT.enfoscado, () => { caja(a, b, 0.02, alto, 0, z, BALDOSA); caja(a, b, -1, 0.02, 0, z + 0.02, CANTO); });
    d.con(MAT.liso, () => {
      for (const y of [alto, alto - 0.33, alto - 0.66, 0.1]) liso(a, b, y - 0.012, y, z + 0.004, LECHADA);
      for (let s = Math.ceil((a + 0.06) / 0.58) * 0.58; s < b - 0.05; s += 0.58) liso(s - 0.006, s + 0.006, 0.1, alto, z + 0.004, LECHADA);
    });
  };
  /** Canalón de media caña. */
  const canalon = () => d.con(MAT.metal, () => {
    const y = ale - 0.1, r = 0.075, z = 0.37;
    for (let k = 0; k < 6; k++) { const a = Math.PI + (k * Math.PI) / 6, b = a + Math.PI / 6, t = (a + b) / 2, e = (s: number, u: number) => P.en(s, y + Math.sin(u) * r, z + Math.cos(u) * r), n: V3 = [P.nx * Math.cos(t), Math.sin(t), P.nz * Math.cos(t)]; d.quad(e(0, a), e(L, a), e(L, b), e(0, b), PARDO, n); d.quad(e(0, a), e(L, a), e(L, b), e(0, b), '#2c211e', [-n[0], -n[1], -n[2]]); }
    for (let s = 0.4; s < L; s += 0.8) P.caja(d, s, s + 0.025, y - 0.085, y + 0.01, 0, z + r, PARDO);
  });

  // Tira clara de mortero bajo la teja, con el festón de las bocas.
  d.con(MAT.enfoscado, () => { P.caja(d, 0, L, ale - 0.12, ale - 0.045, 0, 0.27, '#d8c8b8'); for (let s = 0.1; s < L; s += 0.2) P.caja(d, s - 0.05, s + 0.05, ale - 0.05, ale - 0.005, 0.1, 0.285, '#cdbcab'); });
  /** Bajante con codo bajo el canalón y codo hacia fuera al pie. */
  const bajada = (s: number, y0: number) => d.con(MAT.plastico, () => {
    tubo(d, [P.en(s, ale - 0.16, 0.37), P.en(s, ale - 0.25, 0.36), P.en(s, ale - 0.46, 0.1), P.en(s, ale - 0.58, 0.065), P.en(s, y0 + 0.16, 0.065), P.en(s, y0 + 0.07, 0.09), P.en(s, y0 + 0.03, 0.19)], 0.045, PARDO);
    for (let y = y0 + 0.5; y < ale - 0.7; y += 1.7) P.caja(d, s - 0.057, s + 0.057, y, y + 0.03, 0, 0.117, '#2b201d');
  });

  if (izquierda) {
    ventana(P, 1.57, 2.17, 3.33, 4.07);
    juntas([[0.18, 2.12, 2.55], [2.12, L, 2.53], [2.57, L, 3.95], [0.98, 2.07, 1.6], [2.66, 2.8, 2.08]], [[2.57, 2.53, ale - g - 0.15], [4.2, 2.53, ale - g - 0.15], [2.1, 2.3, 2.55]]);
    // Puerta remetida, con las jambas blancas arriba y tostadas abajo.
    const p = H(2.98, 4.2, 0.35, 2.26), D = -0.3; cortes.push(p); cerco(P, p, 0.13, true);
    const q = H(3.12, 3.94, 0.35, 2.18);
    d.con(MAT.enfoscado, () => {
      for (const [y0, y1, c] of [[p.y0, g + Z, BALDOSA], [g + Z, p.y1, BLANCO]] as [number, number, string][]) {
        for (const s of [p.a, p.b]) P.lamina(d, s, y0, y1, D, 0, c);
        P.plano(d, p.a, q.a, y0, y1, D, c); P.plano(d, q.b, p.b, y0, y1, D, c);
      }
      P.plano(d, q.a, q.b, q.y1, p.y1, D, BLANCO);
      d.quad(P.en(p.a, p.y1, D), P.en(p.b, p.y1, D), P.en(p.b, p.y1, 0), P.en(p.a, p.y1, 0), BLANCO, [0, -1, 0]);
      // Escalón de baldosa con el canto redondo.
      caja(2.86, 4.32, -0.7, 0.29, 0, 0.16, BALDOSA); P.caja(d, p.a, p.b, g - 0.2, p.y0 - 0.002, D - 0.05, 0.02, BALDOSA);
      bocel(d, P, p.a - 0.1, p.b + 0.1, g + 0.29, g + 0.352, -0.02, 0.21, CANTO);
    });
    d.con(MAT.liso, () => { for (let s = 3.0; s < 4.3; s += 0.21) { liso(s, s + 0.008, -0.05, 0.29, 0.164, LECHADA); caja(s, s + 0.007, 0.345, 0.354, -0.25, 0.18, LECHADA); } });
    // Hoja blanca detrás y cortina de tiras oscuras por delante.
    P.plano(m, q.a, q.b, q.y0, q.y1, D - 0.02, '#1f1b1a');
    d.con(MAT.metal, () => { P.plano(d, q.a + 0.02, q.b - 0.02, q.y0 + 0.02, q.y0 + 0.72, D + 0.004, '#cfd6da'); P.caja(d, q.a, q.b, q.y1 - 0.055, q.y1, D, D + 0.07, '#c9b9a6'); for (const s of [q.a, q.b - 0.035]) P.caja(d, s, s + 0.035, q.y0, q.y1, D, D + 0.05, BLANCO); });
    d.con(MAT.tela, () => {
      const n = 46, w = (q.b - q.a - 0.08) / n;
      for (let i = 0; i < n; i++) {
        const s = q.a + 0.04 + i * w, u = Math.sin(i * 12.9) * 43758.5, r = u - Math.floor(u), z = D + 0.03 + (i % 3) * 0.01;
        P.plano(d, s, s + w * (0.86 + r * 0.16), q.y0 + 0.7, q.y1 - 0.05, z, ['#2a2220', '#352b28', '#231d1c'][i % 3]);
        if (r > 0.42) P.plano(d, s, s + w * 0.8, q.y0 + 0.03 + r * 0.03, q.y0 + 0.7, z, i % 2 ? '#2a2423' : '#3b3432');
      }
    });
    // Buzón negro de tapa curva, dentro del hueco.
    d.con(MAT.metal, () => { const b = H(4.0, 4.16, 1.52, 1.98), bs = (b.a + b.b) / 2; P.caja(d, b.a, b.b, b.y0, b.y1 - 0.06, D, D + 0.13, '#232122'); P.arco(d, bs, b.b - b.a, b.y0, b.y1, D + 0.131, '#2b292a'); P.caja(d, b.a - 0.008, b.b + 0.008, b.y1 - 0.13, b.y1 - 0.115, D, D + 0.145, '#151414'); P.caja(d, bs - 0.012, bs + 0.012, b.y0 + 0.1, b.y0 + 0.125, D + 0.13, D + 0.14, '#b9a05a'); });
    // Contrafuerte de la esquina, que sobresale también hacia el lateral.
    m.con(MAT.enfoscado, () => { revoco(m, P, g, () => P.plano(m, L - 0.96, L + 0.2, g - 1, g + 2.42, 0.05, pared)); P.lamina(m, L - 0.96, g - 1, g + 2.42, 0, 0.05, pared); m.quad(P.en(L - 0.96, g + 2.42, 0), P.en(L + 0.2, g + 2.42, 0), P.en(L + 0.2, g + 2.42, 0.05), P.en(L - 0.96, g + 2.42, 0.05), pared, [0, 1, 0]); });
    zocalo(-0.2, 0.96, Z, 0.07); zocalo(0.96, 2.08, Z); zocalo(2.63, 2.85, Z); zocalo(4.33, L, Z);
    // Pedestal: base de piedra con tejadillo de baldosa, fuste tostado, remate y placa.
    const a0 = L - 2.99, a1 = L - 2.07, f0 = L - 2.64, f1 = L - 2.09, lado = (s: number, dd: number, g_: number) => { const o = P.en(s, 0, g_ > 0 ? dd : 0), k = g_ > 0 ? -1 : 1; return new Pared(o[0], o[2], P.nx * k, P.nz * k, dd); };
    d.con(MAT.piedra, () => {
      mampuestos(d, P, a0, a1, g - 0.35, g + 0.6, 0.6, 3);
      for (const [s, k] of [[a1, 1], [a0, -1]]) { const Q = lado(s, 0.6, k); mampuestos(d, Math.sign(Q.nx * P.ux + Q.nz * P.uz) === k ? Q : lado(s, 0.6, -k), 0, 0.6, g - 0.35, g + 0.6, 0, 5 + k); }
    });
    d.con(MAT.enfoscado, () => {
      bocel(d, P, a0 - 0.02, a1 + 0.02, g + 0.6, g + 0.66, 0, 0.66, CANTO);
      d.quad(P.en(a0, g + 0.66, 0.56), P.en(f0, g + 0.66, 0.56), P.en(f0, g + 0.86, 0), P.en(a0, g + 0.86, 0), BALDOSA, [P.nx * 0.3, 1, P.nz * 0.3]);
      d.tri(P.en(a0, g + 0.66, 0), P.en(a0, g + 0.66, 0.56), P.en(a0, g + 0.86, 0), CANTO, [-P.ux, 0, -P.uz]);
      P.caja(d, f0, f1, g + 0.66, g + 2.24, 0, 0.42, '#dba98c');
      bocel(d, P, f0 - 0.05, f1 + 0.05, g + 2.24, g + 2.3, 0, 0.49, CANTO);
      const cs = (f0 + f1) / 2, y = g + 2.3, e = [P.en(f0 - 0.05, y, 0), P.en(f0 - 0.05, y, 0.46), P.en(f1 + 0.05, y, 0.46), P.en(f1 + 0.05, y, 0)], c0 = P.en(cs, y + 0.06, 0), c1 = P.en(cs, y + 0.06, 0.4);
      d.quad(e[0], e[1], c1, c0, BALDOSA, [-P.ux, 2, -P.uz]); d.quad(e[3], e[2], c1, c0, BALDOSA, [P.ux, 2, P.uz]); d.tri(e[1], e[2], c1, CANTO, [P.nx, 1, P.nz]);
    });
    d.con(MAT.liso, () => { for (const s of [a0 + 0.2, a0 + 0.43, a0 + 0.66]) P.caja(d, s, s + 0.006, g + 0.6, g + 0.662, 0.5, 0.662, LECHADA); P.caja(d, (f0 + f1) / 2 - 0.003, (f0 + f1) / 2 + 0.003, g + 2.24, g + 2.302, 0.4, 0.492, LECHADA); });
    d.con(MAT.metal, () => solYLuna(d, P, L - 2.36, g + 1.98, 0.42, 0.145));
    // Contador con visor, caja de conexiones, tubo con grapas y cable.
    d.con(MAT.plastico, () => {
      caja(1.09, 1.34, 1.16, 1.53, 0, 0.13, '#4d453f'); caja(1.07, 1.36, 1.52, 1.55, 0, 0.15, '#3a332f'); caja(1.14, 1.29, 1.24, 1.44, 0.13, 0.137, '#7d766c'); caja(1.165, 1.265, 1.35, 1.42, 0.137, 0.14, '#a9b3a0'); caja(1.2, 1.23, 1.27, 1.3, 0.137, 0.143, '#d8d4c8');
      caja(0.7, 0.93, 4.55, 4.82, 0, 0.1, '#cbb2a4'); caja(0.72, 0.91, 4.57, 4.8, 0.1, 0.106, '#d6c0b3');
      tubo(d, [X(0.85, 4.55, 0.05), X(0.97, 4.42, 0.04), X(0.97, 1.78, 0.04), X(1.0, 1.66, 0.045), X(1.14, 1.62, 0.05), X(1.14, 1.54, 0.06)], 0.02, '#41322d');
      for (let y = 1.95; y < 4.3; y += 0.42) caja(0.94, 1.0, y, y + 0.018, 0, 0.066, '#b8aca2');
      tubo(d, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t): V3 => X(0.93 + (L - 0.93) * t, 4.68 - 0.1 * Math.sin(t * Math.PI) + 0.05 * t, 0.03)), 0.009, '#5a4740');
    });
    azulejo(d, P, L - 3.58, g + 2.55, 54);
    // Tubo de la estufa y ventana de tejado, vistos en la cubierta.
    const te = (a: number, z: number, h: number): V3 => { const o = P.en(L - a, 0, -z); return [o[0], ale + z * 0.26 + h, o[2]]; };
    d.con(MAT.metal, () => { tubo(d, [te(0.85, 1.7, -0.1), te(0.85, 1.7, 0.75)], 0.085, '#a9adb0'); tubo(d, [te(0.85, 1.7, 0.75), te(0.85, 1.7, 0.8)], 0.14, '#8b8f92'); tubo(d, [te(0.85, 1.7, 0.86), te(0.85, 1.7, 0.9)], 0.13, '#9a9ea1'); });
    d.con(MAT.metal, () => { d.quad(te(1.45, 1.0, 0.12), te(2.0, 1.0, 0.12), te(2.0, 1.55, 0.12), te(1.45, 1.55, 0.12), '#4a4a4b', [0, 1, 0]); });
    d.con(MAT.vidrio, () => d.quad(te(1.51, 1.06, 0.13), te(1.94, 1.06, 0.13), te(1.94, 1.49, 0.13), te(1.51, 1.49, 0.13), '#5d6d78', [0, 1, 0]));
    bajada(0.05, gs(0.05) + 0.17);
    // Pulsador blanco bajo el buzón, y anclaje oscuro de la izquierda con su cable fino en diagonal.
    d.con(MAT.plastico, () => { caja(4.06, 4.1, 1.36, 1.42, -0.3, -0.285, '#eceae6'); caja(0.4, 0.46, 4.42, 4.66, 0, 0.05, '#2f2826'); tubo(d, [X(0.43, 4.44, 0.04), X(0.7, 4.3, 0.03), X(0.96, 4.4, 0.04)], 0.007, '#3b322e'); });
  } else {
    // Paño rehundido de la planta alta, con el canto tostado a la derecha.
    const pa = H(0.73, 4.42, 2.7, 4.98), R = -0.045, Q = new Pared(P.x + P.nx * R, P.z + P.nz * R, P.ux, P.uz, L), v = H(1.58, 2.5, 3.9, 4.84); cortes.push(pa);
    m.con(MAT.enfoscado, () => revoco(m, P, g, () => {
      Q.plano(m, pa.a, v.a, pa.y0, pa.y1, 0, pared); Q.plano(m, v.b, pa.b, pa.y0, pa.y1, 0, pared); Q.plano(m, v.a, v.b, pa.y0, v.y0, 0, pared); Q.plano(m, v.a, v.b, v.y1, pa.y1, 0, pared);
    }));
    d.con(MAT.enfoscado, () => { P.lamina(d, pa.a, pa.y0, pa.y1, R, 0, TOSTADO); P.lamina(d, pa.b, pa.y0, pa.y1, R, 0, pared); for (const [y, k] of [[pa.y0, 1], [pa.y1, -1]]) d.quad(P.en(pa.a, y, R), P.en(pa.b, y, R), P.en(pa.b, y, 0), P.en(pa.a, y, 0), pared, [0, k, 0]); });
    ventana(Q, 1.58, 2.5, 3.9, 4.84, 0.1);
    juntas([[0.73, 1.46, 3.84], [2.62, 4.42, 3.84]], [[2.58, 2.7, 3.84]], R + 0.006);
    juntas([[0, L, 2.68]], [[4.45, Z, 2.68]]);
    ventana(P, 1.42, 2.78, 1.0, 2.2, 0.13); ventana(P, 1.86, 2.26, 5.42, 5.8, 0.07, 0);
    zocalo(0.03, L, Z);
    d.con(MAT.plastico, () => tubo(d, [0, 0.25, 0.5, 0.75, 1].map((t): V3 => X(L * t, 5.12 - 0.09 * Math.sin(t * Math.PI), 0.025)), 0.009, '#5a4740'));
    bajada(0.08, gs(0.08) + 0.17); d.con(MAT.plastico, () => P.caja(d, 0.02, 0.14, g + 1.95, g + 2.0, 0, 0.12, '#e6e2dc'));
    // Ramal corto con su aislador, a media ventana.
    d.con(MAT.plastico, () => { tubo(d, [X(1.35, 5.04, 0.03), X(1.35, 4.74, 0.03)], 0.007, '#5a4740'); caja(1.325, 1.375, 4.68, 4.75, 0, 0.05, '#e0dcd4'); });
  }
  canalon();
}

/** Lateral norte, según la captura de Mapas de Apple que dejó el usuario el 24-12-2026: con una
 *  ventana baja enrejada, un hueco alto y estrecho, y un ventanuco bajo el tejado. Posiciones calculadas desde la foto, con el largo
 *  de la pared del Catastro. La captura es de antes de repintar (pared gris): por indicación del usuario lleva el salmón y el zócalo de la fachada. s = 0 es la calle. */
export function lateral54(m: Malla, d: Malla, P: Pared, suelo: (s: number) => number, cortes: Hueco[], pared: string, gris: string) {
  const L = P.L, alto = suelo(-0.2) + 2.5, g0 = suelo(0.4), n = Math.max(1, Math.round(L / 0.58)), w = L / n;
  m.con(MAT.enfoscado, () => { revoco(m, P, g0, () => P.plano(m, -0.05, 0.9, g0 - 1, alto, 0.2, pared)); P.lamina(m, 0.9, g0 - 1, alto, 0, 0.2, pared); m.quad(P.en(-0.05, alto, 0), P.en(0.9, alto, 0), P.en(0.9, alto, 0.2), P.en(-0.05, alto, 0.2), pared, [0, 1, 0]); });
  // Zócalo paralelo a la rasante, sin escalones, con las mismas hiladas que la fachada.
  const g1 = suelo(L - 0.3), cota = (s: number) => g0 + ((g1 - g0) * Math.max(0, s - 0.4)) / (L - 0.7), nor: V3 = [P.nx, 0, P.nz];
  const banda = (a: number, b: number, h0: number, h1: number, z: number, c: string) => d.quad(P.en(a, cota(a) + h0, z), P.en(b, cota(b) + h0, z), P.en(b, cota(b) + h1, z), P.en(a, cota(a) + h1, z), c, nor);
  for (let i = 0; i < n; i++) for (const [a, b] of i * w < 0.92 && (i + 1) * w > 0.92 ? [[i * w, 0.92], [0.92, (i + 1) * w]] : [[i * w, (i + 1) * w]]) {
    const z = a < 0.9 ? 0.215 : 0.02;
    d.con(MAT.enfoscado, () => { banda(a, b, -0.8, 0.93, z, BALDOSA); d.quad(P.en(a, cota(a) + 0.93, 0), P.en(b, cota(b) + 0.93, 0), P.en(b, cota(b) + 0.93, z), P.en(a, cota(a) + 0.93, z), CANTO, [0, 1, 0]); if (b === 0.92) P.lamina(d, b, cota(b) - 0.8, cota(b) + 0.93, 0, z, BALDOSA); });
    d.con(MAT.liso, () => { for (const h of [0.1, 0.27, 0.6, 0.93]) banda(a, b, h - 0.012, h, z + 0.004, LECHADA); if (b !== 0.92) banda(b - 0.012, b, 0.1, 0.93, z + 0.004, LECHADA); });
  }
  const gv = suelo(8.2), H = (a: number, b: number, y0: number, y1: number): Hueco => ({ a, b, y0: gv + y0, y1: gv + y1 });
  // Ventana baja: reja de pletinas verticales a haces de la pared, con la persiana clara detrás.
  const r = H(7.85, 8.67, 1.18, 2.1), t = H(6.95, 7.33, 3.28, 4.1), v = H(7.77, 8.33, 5.05, 5.8); cortes.push(r, t, v);
  ventanaR(m, d, P, r, { carp: BLANCO, pared: gris, prof: 0.16, sem: 3, metal: true, persiana: 1, colorPersiana: '#c9c8c4' });
  d.con(MAT.metal, () => {
    const N = 8, c = '#1d1d1f';
    for (let k = 0; k <= N; k++) { const x = r.a + ((r.b - r.a - 0.022) * k) / N; P.caja(d, x, x + 0.022, r.y0, r.y1, -0.035, -0.005, c); }
    for (const y of [r.y0, r.y1 - 0.022]) P.caja(d, r.a, r.b, y, y + 0.022, -0.035, -0.003, c);
  });
  // Hueco alto y estrecho, muy hondo, con un vierteaguas fino. Ventanuco con carpintería blanca.
  ventanaR(m, d, P, t, { carp: '#6b645a', pared: gris, prof: 0.34, sem: 9 });
  ventanaR(m, d, P, v, { carp: '#f1f1ee', pared: gris, prof: 0.2, sem: 11, metal: true });
  d.con(MAT.piedra, () => P.caja(d, t.a - 0.02, t.b + 0.02, t.y0 - 0.02, t.y0 + 0.004, -0.3, 0.03, '#b9b2a6'));
  // Las dos cajas de registro.
  d.con(MAT.plastico, () => { for (const s of [9.3, 9.46]) P.caja(d, s, s + 0.11, gv + 2.05, gv + 2.22, 0, 0.03, '#dfe2e2'); });
}

/** Trasera al corral (Street View de abril de 2024, desde el callejón): crema liso, con ventanuco pegado al alero, dos ventanas con persiana y bajante.
 *  Las medidas van desde la esquina de la calle; el alto de las ventanas no se pudo medir y es el de la planta alta de la fachada. */
export function trasera54(m: Malla, d: Malla, P: Pared, ale: number, pie: number, cortes: Hueco[], pared: string) {
  const L = P.L, H = (a: number, b: number, y0: number, y1: number): Hueco => ({ a: L - b, b: L - a, y0: ale + y0, y1: ale + y1 });
  const o = { carp: BLANCO, pared, prof: 0.16, metal: true, colorPersiana: '#f1f0ee' };
  for (const [a, b] of [[5.4, 6.3], [9.5, 10.3]]) { const h = H(a, b, -2.34, -1.4); cortes.push(h); ventanaR(m, d, P, h, { ...o, sem: a, persiana: 1 }); d.con(MAT.piedra, () => P.caja(d, h.a - 0.03, h.b + 0.03, h.y0 - 0.035, h.y0 + 0.005, -0.12, 0.045, FILO)); }
  const v = H(5.65, 5.95, -0.56, -0.24); cortes.push(v); ventanaR(m, d, P, v, { ...o, sem: 4 });
  d.con(MAT.metal, () => { P.caja(d, 0, L, ale - 0.17, ale - 0.09, 0.3, 0.42, PARDO); });
  d.con(MAT.plastico, () => tubo(d, [P.en(L - 5.2, ale - 0.16, 0.36), P.en(L - 5.2, ale - 0.25, 0.35), P.en(L - 5.2, ale - 0.46, 0.09), P.en(L - 5.2, pie, 0.065)], 0.045, PARDO));
}

/** Medianera que asoma sobre el tejado bajo: revoco claro grisáceo. */
export function medianera54(d: Malla, P: Pared, y0: number, ale: number) { d.con(MAT.enfoscado, () => P.plano(d, 0, P.L, y0, ale - 0.02, 0.012, '#cfc5b8')); }

/** Ventanuco apaisado del costado oeste de la nave: marco de madera, malla oscura y reja gris de cinco barrotes. s = centro. */
export function ventanuco46(m: Malla, d: Malla, P: Pared, s: number, y: number, cortes: Hueco[]) {
  const h: Hueco = { a: s - 0.35, b: s + 0.35, y0: y, y1: y + 0.55 }; cortes.push(h);
  P.plano(m, h.a, h.b, h.y0, h.y1, -0.14, '#1f1d1b');
  d.con(MAT.enfoscado, () => { for (const q of [h.a, h.b]) P.lamina(d, q, h.y0, h.y1, -0.14, 0, '#a57f5b'); for (const [q, k] of [[h.y0, 1], [h.y1, -1]]) d.quad(P.en(h.a, q, -0.14), P.en(h.b, q, -0.14), P.en(h.b, q, 0), P.en(h.a, q, 0), '#a57f5b', [0, k, 0]); });
  d.con(MAT.madera, () => { for (const q of [h.a, h.b - 0.05]) P.caja(d, q, q + 0.05, h.y0, h.y1, -0.14, -0.08, '#7a5a40'); for (const q of [h.y0, h.y1 - 0.05]) P.caja(d, h.a, h.b, q, q + 0.05, -0.14, -0.08, '#7a5a40'); });
  d.con(MAT.metal, () => { for (let k = 0; k < 5; k++) { const x = h.a + (0.7 * (k + 0.5)) / 5; P.caja(d, x - 0.009, x + 0.009, h.y0, h.y1, -0.04, -0.022, '#83878a'); } });
}

/** Cobertizo junto al garaje: revoco viejo con la piedra asomando abajo, puertecilla rojiza alzada y tejadillo de chapa oscura con junta alzada. */
export function cobertizo48(m: Malla, d: Malla, P: Pared, g: number, cortes: Hueco[], ale: number, caida: number) {
  const L = P.L, h: Hueco = { a: L - 1.4, b: L - 0.81, y0: g + 0.5, y1: g + 1.68 }; cortes.push(h);
  d.con(MAT.madera, () => {
    for (let i = 0; i < 4; i++) { const w = (h.b - h.a) / 4; P.caja(d, h.a + i * w + 0.004, h.a + (i + 1) * w - 0.004, h.y0, h.y1, -0.13, -0.1, i % 2 ? '#6d2f2a' : '#74342d'); }
    for (const t of [h.a, h.b - 0.05]) P.caja(d, t, t + 0.05, h.y0, h.y1, -0.13, -0.07, '#5a2a25'); for (const y of [h.y0, h.y1 - 0.06, h.y0 + 0.55]) P.caja(d, h.a, h.b, y, y + 0.06, -0.13, -0.075, '#5a2a25');
    P.caja(d, h.a - 0.08, h.b + 0.08, h.y1, h.y1 + 0.09, -0.12, 0.012, '#7d5a41');
  });
  P.plano(m, h.a, h.b, h.y0 - 0.02, h.y1, -0.14, '#2a2320');
  d.con(MAT.enfoscado, () => { for (const t of [h.a, h.b]) P.lamina(d, t, h.y0, h.y1, -0.14, 0, '#a08a72'); P.plano(d, h.a, h.b, h.y0, h.y0 + 0.001, -0.14, '#a08a72'); });
  d.con(MAT.piedra, () => { mampuestos(d, P, 0.02, h.a - 0.12, g - 0.3, g + 0.36, 0.004, 5); mampuestos(d, P, h.a - 0.12, h.b + 0.12, g - 0.3, g + 0.47, 0.02, 11); mampuestos(d, P, h.b + 0.12, L - 0.02, g - 0.3, g + 0.42, 0.004, 23); });
  // Cemento gastado y ennegrecido que tapa a medias la piedra del pie.
  pieGastado(d, P, g, [[0.02, h.a - 0.12, 0.34, 5], [h.b + 0.12, L - 0.02, 0.38, 31]], ['#857965', '#857965'], 0.046); pieGastado(d, P, g, [[h.a - 0.14, h.b + 0.14, 0.42, 12]], ['#a89b85', '#a89b85'], 0.062);
  d.con(MAT.enfoscado, () => P.caja(d, h.a - 0.12, h.b + 0.12, g + 0.46, g + 0.5, -0.13, 0.06, '#c3b59e'));
  const y = (z: number) => ale + caida * -z + 0.03, F0 = 0.2, F1 = -2.85;
  d.con(MAT.metal, () => {
    d.quad(P.en(-0.02, y(F0), F0), P.en(L + 0.02, y(F0), F0), P.en(L + 0.02, y(F1), F1), P.en(-0.02, y(F1), F1), '#454e5a', [P.nx * caida, 1, P.nz * caida]);
    d.quad(P.en(-0.02, y(F0) - 0.04, F0), P.en(L + 0.02, y(F0) - 0.04, F0), P.en(L + 0.02, y(F0), F0), P.en(-0.02, y(F0), F0), '#343b45', [P.nx, 0, P.nz]);
    for (let i = 0; i <= 7; i++) { const s0 = -0.02 + ((L + 0.01) * i) / 7, q = (s: number, z: number, e: number) => P.en(s, y(z) + e, z); d.quad(q(s0, F0, 0.035), q(s0 + 0.03, F0, 0.035), q(s0 + 0.03, F1, 0.035), q(s0, F1, 0.035), '#59636f', [0, 1, 0]); for (const [s, v] of [[s0, -1], [s0 + 0.03, 1]]) d.quad(q(s, F0, 0), q(s, F1, 0), q(s, F1, 0.035), q(s, F0, 0.035), '#39414b', [P.ux * v, 0, P.uz * v]); }
  });
}

/** Portón de dos hojas de chapa grecada, con marco, pernios y puerta de paso en la hoja derecha. */
function portonChapa(m: Malla, d: Malla, P: Pared, a: number, b: number, y0: number, y1: number, o: { ch: string; ch2: string; marco: string; muro: string; paso: number; alto: number }) {
  const c = (a + b) / 2, CH = o.ch, CH2 = o.ch2, MARCO = o.marco, n: V3 = [P.nx, 0, P.nz];
  // Fondo oscuro y grueso del muro, para que las juntas se lean.
  P.plano(m, a, b, y0 - 0.3, y1, -0.09, '#23262a');
  d.con(MAT.enfoscado, () => { for (const s of [a, b]) P.lamina(d, s, y0 - 0.1, y1, -0.09, 0, o.muro); P.caja(d, a, b, y1 - 0.01, y1 + 0.05, -0.09, 0.004, o.muro); });
  // Chapa grecada: valle, flanco, cresta y flanco, cada 10 cm.
  const greca = (s0: number, s1: number, v0: number, v1: number, z: number) => {
    const k = Math.max(1, Math.round((s1 - s0) / 0.1)), w = (s1 - s0) / k, h = 0.018;
    for (let i = 0; i < k; i++) { const o = s0 + i * w, q: [number, number][] = [[o, 0], [o + w * 0.3, 0], [o + w * 0.42, h], [o + w * 0.88, h], [o + w, 0]];
      for (let j = 0; j < 4; j++) { const [x0, h0] = q[j], [x1, h1] = q[j + 1], t = (h0 - h1) / (x1 - x0); d.quad(P.en(x0, v0, z + h0), P.en(x1, v0, z + h1), P.en(x1, v1, z + h1), P.en(x0, v1, z + h0), j === 2 ? CH : CH2, [n[0] + P.ux * t, 0, n[2] + P.uz * t]); } }
  };
  const tubos = (s0: number, s1: number, v0: number, v1: number, z: number, r: number) => { for (const s of [s0, s1 - r]) P.caja(d, s, s + r, v0, v1, z - 0.03, z + 0.03, MARCO); for (const v of [v0, v1 - r]) P.caja(d, s0, s1, v, v + r, z - 0.03, z + 0.028, MARCO); };
  d.con(MAT.metal, () => {
    greca(c + 0.045, b - 0.045, y0 + 0.05, y1 - 0.05, -0.035); tubos(c + 0.006, b - 0.01, y0 + 0.02, y1 - 0.01, -0.03, 0.04);
    // Hoja derecha, con la puerta de paso pegada al centro.
    const w0 = c - o.paso, w1 = c - 0.05, wy = y0 + (y1 - y0) * o.alto;
    greca(a + 0.045, c - 0.045, wy + 0.04, y1 - 0.05, -0.035); greca(a + 0.045, w0 - 0.02, y0 + 0.05, wy + 0.04, -0.035); greca(w0 + 0.03, w1 - 0.03, y0 + 0.07, wy - 0.02, -0.03);
    tubos(a + 0.01, c - 0.006, y0 + 0.02, y1 - 0.01, -0.03, 0.04); tubos(w0, w1, y0 + 0.05, wy, -0.022, 0.028);
    // Manilla con su bocallave, y tres pernios por lado.
    const hx = w1 - 0.1, hy = y0 + 0.98; P.caja(d, hx - 0.025, hx + 0.025, hy - 0.09, hy + 0.07, 0, 0.012, '#1d1f22'); P.caja(d, hx - 0.12, hx + 0.01, hy + 0.02, hy + 0.04, 0.03, 0.05, '#1d1f22'); P.caja(d, hx - 0.01, hx + 0.01, hy + 0.02, hy + 0.04, 0.01, 0.05, '#1d1f22');
    for (const t of [0.12, 0.5, 0.88]) { const y = y0 + (y1 - y0) * t; for (const s of [a, b]) P.caja(d, s - 0.03, s + 0.03, y - 0.06, y + 0.06, -0.005, 0.03, '#2a2d31'); }
  });
}

/** Pie de revoco gastado, de borde irregular. Cada tramo: desde, hasta, alto medio y semilla. */
function pieGastado(d: Malla, P: Pared, g: number, tramos: number[][], c: [string, string], z = 0.004) {
  void c[1];
  const rz = (k: number) => { const v = Math.sin(k * 57.31) * 43758.5; return v - Math.floor(v); };
  d.con(MAT.enfoscado, () => { for (const [s0, s1, h, q] of tramos) { const N = Math.max(4, Math.round((s1 - s0) / 0.07)), y = (i: number) => g + h * (0.72 + 0.2 * Math.sin(i * 0.55 + q) + 0.13 * Math.sin(i * 1.37 + q * 2) + 0.05 * rz(q + i)); for (let i = 0; i < N; i++) { const x0 = s0 + ((s1 - s0) * i) / N, x1 = s0 + ((s1 - s0) * (i + 1)) / N; d.quad(P.en(x0, g - 0.5, z), P.en(x1, g - 0.5, z), P.en(x1, y(i + 1), z), P.en(x0, y(i), z), c[0], [P.nx, 0, P.nz]); } } });
}

/** Nave de Colmenas 46: portón verde de dos hojas con puerta de paso, pie gastado y solera de hormigón delante. */
export function nave46(m: Malla, d: Malla, P: Pared, g: number, cortes: Hueco[], suelo: (x: number, z: number) => number, ale: number) {
  const a = 1.2, b = 5.8, y0 = g + 0.2, y1 = g + 3.72; cortes.push({ a, b, y0: y0 - 0.02, y1 });
  portonChapa(m, d, P, a, b, y0, y1, { ch: '#2a7f4c', ch2: '#216b3e', marco: '#1c5a36', muro: '#927a5c', paso: 1.0, alto: 0.63 });
  pieGastado(d, P, g, [[0, a, 0.38, 7], [b, P.L, 0.42, 60]], ['#85745c', '#85745c']);
  pieGastado(d, P, g, [[0, a, 0.2, 17], [b, P.L, 0.24, 71]], ['#74664f', '#74664f'], 0.007);
  // Placas onduladas a dos aguas, con el vuelo oscuro del costado, y remate de mortero en el hastial (foto del Catastro).
  const LF = 8.55, M = P.L / 2, V = 0.34, paso = 0.177, nO = Math.round(LF / paso), y = (s: number) => ale + 0.33 * (M - Math.abs(s - M)) + 0.05;
  d.con(MAT.metal, () => { for (let k = 0; k < nO; k++) for (let i = 0; i < 6; i++) {
    const z0 = -0.1 - ((k + i / 6) * paso), z1 = -0.1 - ((k + (i + 1) / 6) * paso), h0 = 0.021 * Math.cos((i * Math.PI) / 3), h1 = 0.021 * Math.cos(((i + 1) * Math.PI) / 3), t = (h1 - h0) / (paso / 6), c = i === 2 || i === 3 ? '#8b857a' : '#a39d92';
    for (const [e, g_] of [[-V, 1], [P.L + V, -1]]) {
      const n: V3 = [P.nx * t - P.ux * 0.33 * g_, 1, P.nz * t - P.uz * 0.33 * g_];
      d.quad(P.en(e, y(e) + h0, z0), P.en(M, y(M) + h0, z0), P.en(M, y(M) + h1, z1), P.en(e, y(e) + h1, z1), c, n);
      const w = g_ > 0 ? 0 : P.L; d.quad(P.en(e, y(e) + h0 - 0.008, z0), P.en(w, y(w) + h0 - 0.008, z0), P.en(w, y(w) + h1 - 0.008, z1), P.en(e, y(e) + h1 - 0.008, z1), '#6d655a', [0, -1, 0]);
    }
  } });
  m.con(MAT.enfoscado, () => { const K = 22, o = (i: number, z: number, e: number): V3 => { const s = (P.L * i) / K, v = Math.sin(i * 57.3) * 43758.5; return P.en(s, y(s) + e + (e > 0 ? 0.035 * (v - Math.floor(v)) : 0), z); };
    for (let i = 0; i < K; i++) { d.quad(o(i, 0.035, -0.2), o(i + 1, 0.035, -0.2), o(i + 1, 0.02, 0.07), o(i, 0.02, 0.07), '#978b7c', [P.nx, 0.2, P.nz]); d.quad(o(i, 0.02, 0.07), o(i + 1, 0.02, 0.07), o(i + 1, -0.2, 0.06), o(i, -0.2, 0.06), '#8d8274', [0, 1, 0]); } });
  // Placa del 46 sobre el portón, cable grapado que sube por la esquina y herraje viejo a la izquierda (foto del Catastro).
  azulejo(d, P, a + 0.49 * (b - a), y1 + 0.23, 46);
  d.con(MAT.metal, () => P.caja(d, a - 0.04, b + 0.04, y1 - 0.01, y1 + 0.09, 0, 0.11, '#256f42'));
  d.con(MAT.plastico, () => tubo(d, [P.en(P.L - 0.05, g + 3.72, 0.02), P.en(b, g + 3.8, 0.02), P.en(a + 0.2, g + 3.98, 0.02), P.en(0.3, g + 4.05, 0.02), P.en(0.24, g + 4.12, 0.02), P.en(0.22, g + 4.62, 0.02)], 0.011, '#4a3f35'));
  d.con(MAT.metal, () => { const s = P.L - 0.55, y = g + 1.75, c = '#4a332a'; tubo(d, [P.en(s, y, 0.0), P.en(s, y + 0.02, 0.05), P.en(s, y + 0.3, 0.05), P.en(s, y + 0.32, 0)], 0.011, c); tubo(d, Array.from({ length: 13 }, (_, k): V3 => P.en(s + Math.sin((k * Math.PI) / 6) * 0.045, y - 0.03 + Math.cos((k * Math.PI) / 6) * 0.045, 0.055)), 0.008, c); });
  // Solera de hormigón gastado (Street View de 2024): sale algo más de un metro, más por la izquierda, y acaba en punta pasada la jamba derecha. Va por encima del asfalto.
  const N = 18, F = 6, rz = (k: number) => { const v = Math.sin(k * 31.7) * 43758.5; return v - Math.floor(v); };
  const losa = (ex: number, sobre: number, borde: number, c: string) => {
    const pt = (i: number, k: number): V3 => { const t = i / N, f = k / F, x = a - 0.9 - ex + (b - a + 1 + 2 * ex) * t, fin = (1.1 + 0.4 * t + 0.12 * (rz(i + 3) - 0.5) + 0.06 * Math.sin(i * 0.9)) * Math.min(1, (x - a + 0.9 + ex + 0.05) / 0.9) - (i === N ? 0.15 : 0), q = P.en(x - (i === N ? 0.12 * f : 0), 0, -0.05 + f * (fin + ex)); return [q[0], suelo(q[0], q[2]) + (k === F || ((i === 0 || i === N) && k > 0) ? borde : sobre), q[2]]; };
    for (let i = 0; i < N; i++) for (let k = 0; k < F; k++) m.quad(pt(i, k), pt(i + 1, k), pt(i + 1, k + 1), pt(i, k + 1), c, [0, 1, 0]);
  };
  m.con(MAT.hormigon, () => { losa(0.07, 0.182, 0.176, '#6f685e'); losa(0, 0.215, 0.186, '#a39c90'); });
}

/** Garaje de Colmenas 48 (Street View de abril de 2024 y foto del Catastro): portón de dos hojas de chapa grecada gris azulada
 *  con puerta de paso, a ras del revoco, y cubierta de chapa ondulada a un agua que cae hacia la calle.
 *  Proporciones medidas en las fotos sobre los 3,95 m de frente del Catastro. */
export function garaje48(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[], caida: number) {
  const L = P.L, a = L - 0.33 - 3, b = L - 0.33, y0 = g + 0.02, y1 = ale - 0.13, n: V3 = [P.nx, 0, P.nz];
  cortes.push({ a, b, y0: y0 - 0.02, y1 });
  portonChapa(m, d, P, a, b, y0, y1, { ch: '#66717c', ch2: '#55606b', marco: '#30353b', muro: '#a48d6c', paso: 0.88, alto: 0.64 });
  azulejo(d, P, 0.42, y1 - 0.13, 48, 0.085, { fondo: '#27365f', orla: ['#27365f', '#3c4f80'], tinta: '#eef0f2' });
  // Pie del revoco gastado y ennegrecido, de borde irregular, a los dos lados del portón.
  pieGastado(d, P, g, [[0, a, 0.34, 3], [b, L, 0.2, 40]], ['#a48f72', '#a48f72']);
  pieGastado(d, P, g, [[0, a, 0.18, 9], [b, L, 0.11, 47]], ['#6f6555', '#6f6555'], 0.007);
  // Cubierta ondulada, a un agua. En planta: 3,95 m delante y un ensanche detrás del cobertizo (Catastro).
  const y = (z: number) => ale + caida * -z, fondo = (s: number) => -8.43 + ((s + 1.09) * 0.53) / 5.65, R = 0.021, paso = 0.177, F = 6;
  const frente = (s: number) => (s > L + 0.04 ? -(s - L - 0.04) * 12.6 : s > 0.05 ? 0.2 : -2.95);
  d.con(MAT.metal, () => { for (let k = 0; -1.75 + k * paso < 4.55; k++) { const s0 = -1.75 + k * paso, sm = s0 + paso / 2, z1 = frente(sm), z0 = sm < -1.09 ? -3.16 - (sm + 1.8) * 7.4 : fondo(sm); if (z1 - z0 < 0.15) continue;
    for (let i = 0; i < F; i++) { const t0 = (i / F) * 2 * Math.PI, t1 = ((i + 1) / F) * 2 * Math.PI, x0 = s0 + (paso * i) / F, x1 = s0 + (paso * (i + 1)) / F, h0 = 0.045 + R * Math.cos(t0), h1 = 0.045 + R * Math.cos(t1), t = (h0 - h1) / (x1 - x0), col = i === 2 || i === 3 ? '#a3abb0' : '#b9c0c4';
      d.quad(P.en(x0, y(z1) + h0, z1), P.en(x1, y(z1) + h1, z1), P.en(x1, y(z0) + h1, z0), P.en(x0, y(z0) + h0, z0), col, [P.ux * t, 1, P.uz * t]);
      // canto y cara de abajo del vuelo
      if (z1 > 0) { d.quad(P.en(x0, y(z1) + h0 - 0.008, z1), P.en(x1, y(z1) + h1 - 0.008, z1), P.en(x1, y(z1) + h1, z1), P.en(x0, y(z1) + h0, z1), '#8d959a', n); d.quad(P.en(x0, y(z1) + h0 - 0.008, z1), P.en(x1, y(z1) + h1 - 0.008, z1), P.en(x1, y(0) + h1 - 0.008, 0), P.en(x0, y(0) + h0 - 0.008, 0), '#7d858a', [0, -1, 0]); } } } });
}
