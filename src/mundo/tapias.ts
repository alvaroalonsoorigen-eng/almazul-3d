import { Color } from 'three';
import { azar, caja, dentro, type Datos, type TipoTapia } from '../datos';
import { prisma } from './piezas';
import { MAT, Malla, matiz, type V3 } from './malla';
import { Pared } from './pared';
import { placa, puertaR, teja } from './carpinteria';
import { azulejo } from './casa54';
import { SITIOS_TAPIA } from './numeros';

const PIEDRAS = ['#b49a72', '#a89070', '#b8a07a', '#a8957a', '#b09670'];
const ENCALADO = '#ebe6dc', TEJA = '#86685c', MADERA = '#6a4a32';
const GRUESO = 0.5;

export function mallaTapias(d: Datos, suelo: (x: number, z: number) => number) {
  const m = new Malla();
  const segmentos: [number, number, number, number][] = [];
  (d.tapias ?? []).forEach((t, n) => {
    const pts: [number, number][] = [];
    for (let k = 0; k < t.length; k += 2) pts.push([t[k], t[k + 1]]);
    const tt = d.tapiaTipos?.[n] ?? {};
    if (tt.porton_en?.[0] === -19.05) { corral54(m, suelo, simplificar(pts, 0.3), tt, 'tapia' + n, segmentos); return; }
    if (tt.perfil) { muroRuina(m, suelo, simplificar(pts, 0.3), tt, 'tapia' + n, segmentos); return; }
    tapia(m, suelo, tt.porton_en ? simplificar(pts, 0.3) : pts, tt, 'tapia' + n, segmentos);
  });
  if (!d.soloVistos) contencion(d, suelo, m, segmentos);
  return { malla: m, segmentos };
}

/** Larguero entre dos puntos con cotas distintas: sigue la cuesta, igual que los barrotes. h0 y h1 se cuentan desde cada cota. */
function larguero(m: Malla, a: [number, number], b: [number, number], ya: number, yb: number, ancho: number, h0: number, h1: number, c: Color | string) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, w = ancho / 2;
  const A = (s: number, h: number): V3 => [a[0] - uz * s, ya + h, a[1] + ux * s], B = (s: number, h: number): V3 => [b[0] - uz * s, yb + h, b[1] + ux * s];
  for (const s of [w, -w]) m.quad(A(s, h0), B(s, h0), B(s, h1), A(s, h1), c, [-uz * Math.sign(s), 0, ux * Math.sign(s)]);
  m.quad(A(w, h1), A(-w, h1), B(-w, h1), B(w, h1), c, [0, 1, 0]);
  m.quad(A(w, h0), A(-w, h0), B(-w, h0), B(w, h0), c, [0, -1, 0]);
  m.quad(A(w, h0), A(-w, h0), A(-w, h1), A(w, h1), c, [-ux, 0, -uz]);
  m.quad(B(w, h0), B(-w, h0), B(-w, h1), B(w, h1), c, [ux, 0, uz]);
}

type Seg = [number, number, number, number];

function simplificar(pts: [number, number][], tol: number): [number, number][] {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  let peor = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const dd = Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / L;
    if (dd > peor) { peor = dd; k = i; }
  }
  if (peor <= tol) return [a, b];
  return [...simplificar(pts.slice(0, k + 1), tol).slice(0, -1), ...simplificar(pts.slice(k), tol)];
}
/** Corral de Colmenas 54 (Street View de abril de 2024): tapia pegada a la casa, de unos 3,2 m junto a ella y poco más de 2 m al fondo porque sube la calle, con faja de
 *  revoco y albardilla de teja vieja. Puerta de tablas remetida, dintel de madera, placa del 52, tres escalones toscos, poyo corrido y agujero de desagüe. */
function corral54(m: Malla, suelo: (x: number, z: number) => number, pts: [number, number][], tt: TipoTapia, id: string, segs: Seg[]) {
  const [A, B] = pts, L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, h = GRUESO / 2, w = 1, CASA = 0.36, q0 = 1.25, q1 = q0 + w, FONDO = 2.2, en = (q: number): [number, number] => [A[0] + ux * q, A[1] + uz * q];
  const muro: TipoTapia = { ...tt, porton: 'no', alto: FONDO, color: '#b3977b' };
  tapia(m, suelo, pts.slice(1), muro, id, segs); segs.push([A[0], A[1], B[0], B[1]]);
  const G0 = suelo(...A), G1 = suelo(...B), rasante = (q: number) => G0 + ((G1 - G0) * q) / L, cab = (q: number) => G0 + 3.2 + ((G1 + FONDO - G0 - 3.2) * Math.min(q, L)) / L;
  const cM = new Color(), cT = new Color(); matiz(muro.color!, azar(id + 'c'), 0.03, cM); matiz(TEJA, azar(id + 't'), 0.08, cT);
  // C mira a la calle y crece hacia la casa; D mira al corral y crece hacia el fondo. Las medidas q van siempre desde la casa.
  const C = new Pared(B[0], B[1], -ux, -uz, L), D = new Pared(A[0], A[1], ux, uz, L), calle = C.en(L - (q0 + q1) / 2, 0, h + 0.4), y0 = suelo(calle[0], calle[2]) + 0.6, y1 = y0 + 1.7;
  type Alto = number | ((q: number) => number); const v = (a: Alto, q: number) => (typeof a === 'number' ? a : a(q));
  const cara = (W: Pared, a: number, b: number, yb: Alto, yt: Alto, d: number, c: Color | string) => { const s = (q: number) => (W === C ? L - q : q); m.quad(W.en(s(a), v(yb, a), d), W.en(s(b), v(yb, b), d), W.en(s(b), v(yt, b), d), W.en(s(a), v(yt, a), d), c, [W.nx, 0, W.nz]); };
  const pie = (q: number) => rasante(q) - 0.6, F = L + h;
  for (const W of [C, D]) {
    m.marco = { ox: W.x, oz: W.z, ux: W.ux, uz: W.uz, tipo: 2, L, g: (W === C ? G1 : G0) + 0.05, g1: (W === C ? G0 : G1) + 0.05 };
    cara(W, 0, q0, pie, cab, h, cM); cara(W, q1, W === C ? F : L, pie, cab, h, cM); cara(W, q0, q1, pie, y0 - 0.06, h, cM); cara(W, q0, q1, y1 + 0.13, cab, h, cM);
    m.marco = null;
  }
  for (const q of [q0, q1]) { const a = C.en(L - q, y0, h), b = C.en(L - q, y0, -h); m.quad(a, b, [b[0], y1 + 0.02, b[2]], [a[0], y1 + 0.02, a[2]], '#a0785f', [ux * (q === q0 ? 1 : -1), 0, uz * (q === q0 ? 1 : -1)]); }
  // Faja lisa de revoco pardo bajo la teja, con el borde de abajo irregular.
  m.con(MAT.enfoscado, () => { const N = 26, b = (q: number) => cab(q) - 0.4 - 0.07 * Math.sin(q * 3.1) - 0.05 * Math.sin(q * 7.7 + 1); const q = (k: number) => CASA + ((F - CASA) * k) / N; for (let k = 0; k < N; k++) cara(C, q(k), q(k + 1), b, cab, h + 0.012, '#a3907c'); });
  // Albardilla de teja curva a dos aguas, pieza a pieza.
  m.con(MAT.barro, () => {
    for (const g of [1, -1]) { const nx = uz * g, nz = -ux * g, u = (q: number, d: number, y: number): V3 => { const [x, z] = en(q); return [x + nx * d, y, z + nz * d]; }; m.quad(u(CASA, h + 0.1, cab(CASA) - 0.06), u(L, h + 0.1, cab(L) - 0.06), u(L, 0, cab(L) + 0.2), u(CASA, 0, cab(CASA) + 0.2), cT.clone().multiplyScalar(0.55), [nx, 1, nz]); }
    for (let q = CASA + 0.09; q < L + 0.1; q += 0.2) for (const g of [1, -1]) { const [x, z] = en(q), nx = uz * g, nz = -ux * g, e = azar(id + q + g), c = cT.clone().multiplyScalar(0.7 + 0.45 * e).lerp(new Color('#8d8a72'), 0.25 * azar(id + 'l' + q)); teja(m, [x + nx * (h + 0.13 + 0.03 * e), cab(q) - 0.055, z + nz * (h + 0.13 + 0.03 * e)], [x + nx * 0.03, cab(q) + 0.205, z + nz * 0.03], 0.085, c); }
    for (let q = CASA; q < L - 0.1; q += 0.36) { const [x, z] = en(q), [X, Z] = en(q + 0.42); teja(m, [x, cab(q) + 0.2, z], [X, cab(q + 0.42) + 0.19, Z], 0.1, cT.clone().multiplyScalar(0.85 + 0.3 * azar(id + q)), 5); }
  });
  // Puerta: sP cuenta desde la jamba del fondo hacia la casa.
  const P = new Pared(en(q1)[0], en(q1)[1], -ux, -uz, w), Q = new Pared(en(q0)[0], en(q0)[1], ux, uz, w);
  m.con(MAT.madera, () => {
    P.caja(m, -0.4, w + 0.28, y1, y1 + 0.14, h - 0.14, h + 0.035, '#5b4636'); P.caja(m, 0, w, y1, y1 + 0.13, -h, h - 0.14, '#54402f');
    const n = 7, t = (w - 0.1) / n, z = h - 0.24;
    for (let k = 0; k < n; k++) P.caja(m, 0.05 + k * t + 0.003, 0.05 + (k + 1) * t - 0.003, y0 + 0.02, y1 - 0.05, z - 0.03, z + 0.004 * azar(id + k), matiz('#234334', azar(id + 'p' + k), 0.06));
    for (const s of [0, w - 0.05]) P.caja(m, s, s + 0.05, y0, y1, z - 0.04, z + 0.025, '#1c372b'); P.caja(m, 0, w, y1 - 0.05, y1, z - 0.04, z + 0.025, '#1c372b');
    Q.plano(m, 0, w, y0, y1, -z + 0.045, '#234334');
  });
  m.con(MAT.metal, () => P.caja(m, 0.1, 0.135, y0 + 0.92, y0 + 1.06, h - 0.24, h - 0.222, '#2a2623'));
  // Jambas de ladrillo rojo y piedra, a dientes.
  m.con(MAT.piedra, () => { for (let k = 0, y = y0; y < y1 - 0.03; k++) { const e = azar(id + 'j' + k), a = Math.min(y1, y + (e > 0.6 ? 0.17 : 0.07)); for (const g of [0, 1]) { const l = 0.13 + 0.15 * azar(id + 'k' + k + g), c = matiz(e > 0.6 ? '#ab9478' : '#a4614a', azar(id + 'n' + k + g), 0.08); P.caja(m, g ? w : -l, g ? w + l : 0, y + 0.006, a - 0.006, h - 0.1, h + 0.014, c); } y = a; } });
  azulejo(m, C, L - (q0 + q1) / 2 + 0.05, (y1 + 0.14 + cab(q0 + 0.5)) / 2, 52, 0.085, { orla: ['#a4553f', '#c98f7c'], tinta: '#4a3b3a', z: h + 0.012 });
  m.con(MAT.piedra, () => {
    P.caja(m, -0.06, w + 0.06, y0 - 0.12, y0, -h, h + 0.05, '#a89680');
    // Tres escalones de piedra y hormigón gastado, el de abajo más ancho.
    const laja = (r: [number, number][], yb: number, yt: number, c: string) => { for (let k = 0; k < r.length; k++) { const [s0, d0] = r[k], [s1, d1] = r[(k + 1) % r.length], cs = r.reduce((q, v) => q + v[0], 0) / r.length, cd = r.reduce((q, v) => q + v[1], 0) / r.length, i = (a: number, b: number): V3 => P.en(cs + (a - cs) * 0.93, yt, cd + (b - cd) * 0.93), f = P.en((s0 + s1) / 2, 0, (d0 + d1) / 2), o = P.en(cs, 0, cd); m.quad(P.en(s0, yb, d0), P.en(s1, yb, d1), P.en(s1, yt - 0.03, d1), P.en(s0, yt - 0.03, d0), c, [f[0] - o[0], 0, f[2] - o[2]]); m.quad(P.en(s0, yt - 0.03, d0), P.en(s1, yt - 0.03, d1), i(s1, d1), i(s0, d0), c, [f[0] - o[0], 0.6, f[2] - o[2]]); m.tri(i(s0, d0), i(s1, d1), P.en(cs, yt + 0.008, cd), c, [0, 1, 0]); } };
    const b = y0 - 0.95;
    laja([[-0.12, h], [1.06, h], [1.1, h + 0.2], [0.85, h + 0.29], [0.2, h + 0.26], [-0.1, h + 0.22]], b, y0 - 0.16, '#8f806c');
    laja([[-0.4, h], [1.16, h], [1.2, h + 0.4], [0.7, h + 0.53], [0.1, h + 0.5], [-0.42, h + 0.42]], b, y0 - 0.32, '#a08f7a');
    laja([[-0.95, h], [1.24, h], [1.3, h + 0.6], [0.8, h + 0.8], [0, h + 0.77], [-0.7, h + 0.68], [-1.02, h + 0.4]], b, y0 - 0.46, '#978873');
  });
  // Poyo corrido de hormigón ocre, de los escalones al fondo, siguiendo la cuesta.
  m.con(MAT.hormigon, () => { const N = 8, a0 = q1 + 0.42, r = (k: number) => a0 + ((L - a0) * k) / N, t = (q: number, k: number) => rasante(q) + 0.4 + 0.01 * Math.sin(k * 2.3), f = (k: number) => h + 0.34 + 0.03 * Math.sin(k * 1.7), e = (k: number, d: number, y: number) => C.en(L - r(k), y, d), c = '#a8937a';
    for (let k = 0; k < N; k++) { const y = t(r(k), k), Y = t(r(k + 1), k + 1); m.quad(e(k, h, y), e(k + 1, h, Y), e(k + 1, f(k + 1), Y), e(k, f(k), y), c, [0, 1, 0]); m.quad(e(k, f(k), y - 1), e(k + 1, f(k + 1), Y - 1), e(k + 1, f(k + 1), Y), e(k, f(k), y), '#9b866d', [C.nx, 0, C.nz]); }
    for (const [k, g] of [[0, 1], [N, -1]]) { const y = t(r(k), k); m.quad(e(k, h, y - 1), e(k, f(k), y - 1), e(k, f(k), y), e(k, h, y), '#9b866d', [C.ux * g, 0, C.uz * g]); } });
  // Agujero de desagüe al pie, junto a la bajante.
  { const y = rasante(0.42) + 0.17; m.con(MAT.piedra, () => { C.caja(m, L - 0.6, L - 0.24, y + 0.17, y + 0.25, h - 0.02, h + 0.03, '#9c7a63'); for (const q of [0.24, 0.55]) C.caja(m, L - q - 0.05, L - q, y - 0.1, y + 0.17, h - 0.02, h + 0.025, '#a08670'); }); cara(C, 0.29, 0.55, y - 0.1, y + 0.17, h + 0.006, '#17120f'); }
}
/** Muro de una ruina, recto y con huecos de verdad: por el hueco de paso y la celosía se ve lo de detrás. El primer punto es el de la izquierda visto desde la calle. */
function muroRuina(m: Malla, suelo: (x: number, z: number) => number, pts: [number, number][], tt: TipoTapia, id: string, segs: Seg[]) {
  const A = pts[0], B = pts[pts.length - 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, h = GRUESO / 2, nx = -uz, nz = ux;
  const G0 = suelo(...A), G1 = suelo(...B), ras = (q: number) => G0 + ((G1 - G0) * q) / L, pf = tt.perfil!, H = tt.huecos ?? [], teja_ = tt.remate === 'teja';
  // C mira a la calle y D al interior; las dos tienen su cara en d = 0.
  const C = new Pared(B[0] + nx * h, B[1] + nz * h, -ux, -uz, L), D = new Pared(A[0] - nx * h, A[1] - nz * h, ux, uz, L), cM = matiz(tt.color ?? '#b0775a', azar(id + 'c'), 0.03).clone();
  const liso = (q: number) => { let k = 0; while (k < pf.length - 2 && q > pf[k + 1][0]) k++; const [a, u] = pf[k], [b, v] = pf[k + 1]; return u + (v - u) * Math.max(0, Math.min(1, (q - a) / (b - a || 1))); };
  const cab = (q: number) => ras(q) + liso(q) + (teja_ ? 0 : 0.16 * (azar(id + 'r' + q.toFixed(2)) - 0.5));
  const cortes = new Set([0, L, ...pf.map((p) => Math.min(L, p[0]))]); for (const { h: [c, w] } of H) { cortes.add(c - w / 2); cortes.add(c + w / 2); }
  const Q: number[] = []; { const o = [...cortes].sort((a, b) => a - b); for (let i = 0; i + 1 < o.length; i++) { const n = Math.max(1, Math.round((o[i + 1] - o[i]) / 0.38)); for (let j = 0; j < n; j++) Q.push(o[i] + ((o[i + 1] - o[i]) * j) / n); } Q.push(L); }
  const en = (W: Pared, q: number, y: number, d = 0) => W.en(W === C ? L - q : q, y, d), cota = (k: (typeof H)[number]) => ({ a: k.h[0] - k.h[1] / 2, b: k.h[0] + k.h[1] / 2, y0: ras(k.h[0]) + k.h[2], y1: ras(k.h[0]) + k.h[3] });
  for (const W of [C, D]) {
    m.marco = { ox: W.x, oz: W.z, ux: W.ux, uz: W.uz, tipo: tt.marco ?? 2, L, g: (W === C ? G1 : G0) + 0.05, g1: (W === C ? G0 : G1) + 0.05 };
    const cara = (a: number, b: number, y0: number, Y0: number, y1: number, Y1: number) => m.quad(en(W, a, y0), en(W, b, Y0), en(W, b, Y1), en(W, a, y1), cM, [W.nx, 0, W.nz]);
    for (let i = 0; i + 1 < Q.length; i++) {
      const a = Q[i], b = Q[i + 1], K = H.map(cota).filter((k) => k.a < (a + b) / 2 && k.b > (a + b) / 2).sort((u, v) => u.y0 - v.y0);
      // Puede haber dos huecos en la misma vertical: el ventanuco encima de la puerta.
      let y0 = ras(a) - 0.6, Y0 = ras(b) - 0.6;
      for (const k of K) { cara(a, b, y0, Y0, k.y0, k.y0); y0 = Y0 = k.y1; }
      cara(a, b, y0, Y0, cab(a), cab(b));
    }
  }
  // Testas.
  for (const [q, g] of [[0, -1], [L, 1]]) { const o = en(C, q, 0); m.marco = { ox: o[0], oz: o[2], ux: C.nx, uz: C.nz, tipo: tt.marco ?? 2, L: GRUESO, g: ras(q) + 0.05 }; m.quad(en(C, q, ras(q) - 0.6), en(C, q, ras(q) - 0.6, -GRUESO), en(C, q, cab(q), -GRUESO), en(C, q, cab(q)), cM, [ux * g, 0, uz * g]); }
  m.marco = null;
  const cT = cM.clone().lerp(new Color('#8f8068'), 0.35);
  if (!teja_) for (let i = 0; i + 1 < Q.length; i++) m.quad(en(C, Q[i], cab(Q[i])), en(C, Q[i + 1], cab(Q[i + 1])), en(C, Q[i + 1], cab(Q[i + 1]), -GRUESO), en(C, Q[i], cab(Q[i]), -GRUESO), cT, [0, 1, 0]);
  else {
    const t = matiz(TEJA, azar(id + 't'), 0.08).clone();
    for (const W of [C, D]) for (let i = 0; i + 1 < Q.length; i++) m.quad(en(W, Q[i], cab(Q[i]) - 0.05, 0.1), en(W, Q[i + 1], cab(Q[i + 1]) - 0.05, 0.1), en(W, Q[i + 1], cab(Q[i + 1]) + 0.19, -h), en(W, Q[i], cab(Q[i]) + 0.19, -h), t.clone().multiplyScalar(0.55), [W.nx, 1, W.nz]);
    m.con(MAT.barro, () => { for (let q = 0.1; q < L; q += 0.2) for (const W of [C, D]) { const e = azar(id + q.toFixed(1) + (W === C)); teja(m, en(W, q, cab(q) - 0.05, 0.13 + 0.05 * e), en(W, q, cab(q) + 0.2, -h + 0.02), 0.085, t.clone().multiplyScalar(0.75 + 0.45 * e)); } });
  }
  for (const k of H) {
    const { a, b, y0, y1 } = cota(k), G = GRUESO, s0 = L - b, s1 = L - a, w = b - a, c = k.c ?? '#6b513b';
    m.quad(en(C, a, y0), en(C, a, y0, -G), en(C, a, y1, -G), en(C, a, y1), cM, [ux, 0, uz]); m.quad(en(C, b, y0), en(C, b, y0, -G), en(C, b, y1, -G), en(C, b, y1), cM, [-ux, 0, -uz]);
    m.quad(en(C, a, y0), en(C, b, y0), en(C, b, y0, -G), en(C, a, y0, -G), cT, [0, 1, 0]);
    // Dintel de madera de lado a lado del muro.
    // Es una viga entera: vetas a lo largo, con el canto algo desigual. La textura de tablas la dibujaba como una valla.
    { const [cv, vv] = k.dv ?? [k.t === 'puerta' ? 0.24 : 0.12, 0.2], n = cv > 0.2 ? 4 : 3, x0 = s0 - vv, x1 = s1 + vv, T = 5, on = (e: number, i: number) => (i === 0 ? -0.002 : (cv * i) / n + (azar(id + 'viga' + i + e) - 0.5) * 0.016), y = (e: number, i: number) => y1 + on(e, i), sx = (e: number) => x0 + ((x1 - x0) * e) / T, z0 = k.dv ? 0.085 : 0.045, z1 = -G - 0.03;
      m.con(MAT.enfoscado, () => { for (let e = 0; e < T; e++) { for (const [z, g] of [[z0, 1], [z1, -1]]) for (let i = 0; i < n; i++) m.quad(C.en(sx(e), y(e, i), z), C.en(sx(e + 1), y(e + 1, i), z), C.en(sx(e + 1), y(e + 1, i + 1), z), C.en(sx(e), y(e, i + 1), z), matiz(k.dv ? '#a18a70' : '#7a5a42', azar(id + 'veta' + i), 0.12), [C.nx * g, 0, C.nz * g]); m.quad(C.en(sx(e), y(e, n), z0), C.en(sx(e + 1), y(e + 1, n), z0), C.en(sx(e + 1), y(e + 1, n), z1), C.en(sx(e), y(e, n), z1), '#8d6a4c', [0, 1, 0]); m.quad(C.en(sx(e), y(e, 0), z0), C.en(sx(e + 1), y(e + 1, 0), z0), C.en(sx(e + 1), y(e + 1, 0), z1), C.en(sx(e), y(e, 0), z1), '#5f4632', [0, -1, 0]); }
        for (const [e, g] of [[0, -1], [T, 1]]) m.quad(C.en(sx(e), y(e, 0), z0), C.en(sx(e), y(e, 0), z1), C.en(sx(e), y(e, n), z1), C.en(sx(e), y(e, n), z0), '#6e513a', [C.ux * g, 0, C.uz * g]); }); }
    if (k.t === 'puerta') { puertaR(m, m, C, { a: s0, b: s1, y0, y1 }, k.pt ?? 0, c, cM, L + a); m.con(k.pt === 4 ? MAT.metal : MAT.madera, () => D.plano(m, a, b, y0, y1, -G + 0.27, c)); }
    // Contraventana vieja de tablas, metida en el muro.
    if (k.t === 'ventana') m.con(MAT.madera, () => { const n = Math.max(3, Math.round(w / 0.13)), t = w / n; for (let i = 0; i < n; i++) C.caja(m, s0 + i * t + 0.004, s0 + (i + 1) * t - 0.004, y0, y1, -0.24, -0.2, matiz(c, azar(id + a + i), 0.1)); for (const f of [0.15, 0.8]) C.caja(m, s0, s1, y0 + (y1 - y0) * f, y0 + (y1 - y0) * f + 0.06, -0.2, -0.175, c); });
    if (k.t === 'celosia') m.con(MAT.madera, () => {
      const d = -0.2, g = 0.045, i0 = s0 + g, i1 = s1 - g, med = i0 + (i1 - i0) * 0.5, dentro_ = med + 0.03, tr = (p: number, q: number, u: number, v: number, f = 0.03) => C.caja(m, p, q, u, v, d, d + f, c);
      tr(s0, i0, y0, y1); tr(i1, s1, y0, y1); tr(i0, i1, y0, y0 + g); tr(i0, i1, y1 - g, y1);
      // Media hoja de tablillas a la izquierda y enrejado fino a la derecha.
      tr(med - 0.03, med + 0.03, y0 + g, y1 - g, 0.04); const n = 9, t = (y1 - y0 - 2 * g) / n;
      for (let i = 0; i < n; i++) tr(dentro_, i1, y0 + g + i * t, y0 + g + i * t + t * 0.62, 0.02);
      const e = w > 0.5 ? 0.06 : 0.05; for (let s = i0 + e; s < med - 0.03; s += e) tr(s - 0.006, s + 0.006, y0 + g, y1 - g, 0.01); for (let y = y0 + g + e; y < y1 - g; y += e) tr(i0, med - 0.03, y - 0.006, y + 0.006, 0.014);
    });
  }
  if (tt.no && SITIOS_TAPIA[tt.no] !== null) placa(m, C, H.map((k) => { const { a, b, y0, y1 } = cota(k); return { a: L - b, b: L - a, y0, y1 }; }), tt.no, ras(L / 2), undefined, SITIOS_TAPIA[tt.no] ?? undefined);
  for (const s of [h, -h]) segs.push([A[0] + nx * s, A[1] + nz * s, B[0] + nx * s, B[1] + nz * s]);
}
const SILLAR = '#c2aa7c', HIERRO = '#2b2b2b', VERDE_TUBO = '#3f6b45', GRIS = '#8a8d8f';
const PORTONES = { madera: MADERA, verde: '#3f6e3e', gris: '#8f9497', arco: '#5a3a26', negro: '#2f3032', marron: '#54392f', granate: '#6e2f30', beige: '#b3ab99' } as const;

function tapia(m: Malla, suelo: (x: number, z: number) => number, pts: [number, number][], tt: TipoTapia, id: string, segs: Seg[]) {
  const tipo = tt.tipo ?? (azar(id) < 0.25 ? 'encalada' : 'piedra');
  const largos = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  const total = largos.reduce((a, b) => a + b, 0);
  const cMuro = new Color(), cRem = new Color();
  const muroAlto = ['piedra', 'encalada', 'sillar', 'tapial', 'terraza'].includes(tipo);
  let alto = tt.alto ?? (muroAlto ? 1.9 + azar(id + 'h') * 0.5 : 0), grueso = GRUESO, marco = 2;
  let remate: 'teja' | 'losa' | 'piedras' | 'nada' = 'teja';
  let reja: null | { h: number; color: string; paso: number; tablas?: boolean; malla?: boolean } = null;
  switch (tipo) {
    case 'encalada': matiz(tt.color ?? ENCALADO, azar(id + 'c'), 0.03, cMuro); marco = 3; break;
    case 'sillar': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; break;
    case 'tapial': matiz(tt.color ?? '#b39b76', azar(id + 'c'), 0.03, cMuro); marco = 47; remate = 'piedras'; break;
    case 'terraza': matiz(tt.color ?? '#a8977c', azar(id + 'c'), 0.04, cMuro); remate = 'losa'; reja = { h: 1.0, color: HIERRO, paso: 0.14 }; break;
    case 'poyete': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; alto = tt.alto ?? 0.55; grueso = 0.4; break;
    case 'verja': matiz(tt.color ?? SILLAR, azar(id + 'c'), 0.03, cMuro); marco = 1; remate = 'losa'; alto = tt.murete ?? 0.45; grueso = 0.35; reja = { h: 0.9, color: HIERRO, paso: 0.13 }; break;
    case 'barandilla': matiz(tt.color ?? '#b8a888', azar(id + 'c'), 0.03, cMuro); remate = 'losa'; alto = tt.murete ?? 0.35; grueso = 0.35; reja = { h: 0.95, color: VERDE_TUBO, paso: 0.16 }; break;
    case 'jardin': matiz(tt.color ?? '#cdbb98', azar(id + 'c'), 0.03, cMuro); marco = 5; remate = 'losa'; alto = tt.murete ?? 0.7; grueso = 0.3; reja = { h: 0.85, color: '#7a5a3c', paso: 0, tablas: true }; break;
    case 'malla': cMuro.set(tt.color ?? '#b9b3a8'); marco = tt.murete ? 2 : 0; remate = 'losa'; alto = tt.murete ?? 0.25; grueso = 0.2; reja = { h: 1.65, color: GRIS, paso: 0, malla: true }; break;
    default: matiz(tt.color ?? PIEDRAS[Math.floor(azar(id + 'c') * PIEDRAS.length)], azar(id + 'm'), 0.05, cMuro);
  }
  if (reja && tt.reja_color) reja.color = tt.reja_color;
  if (reja && tt.reja_h) reja.h = tt.reja_h;
  if (tt.teja === false && remate === 'teja') remate = 'losa';
  // El revoco gastado de una tapia es de tono seguido; las islas de piedra (7), solo en la de mampostería con paños de revoco.
  if (tt.marco) marco = tt.marco === 7 && tt.tipo !== 'piedra' ? 57 : tt.marco;
  if (tt.remate) remate = tt.remate;
  if (remate === 'teja') matiz(TEJA, azar(id + 't'), 0.08, cRem);
  else if (remate === 'piedras') { matiz('#8f8068', azar(id + 't'), 0.05, cRem); cRem.lerp(cMuro, 0.55); }
  else if (remate === 'nada') cRem.copy(cMuro).lerp(new Color('#8d8a80'), 0.55);
  else cRem.copy(cMuro).offsetHSL(0, -0.03, 0.06);
  let porton = -1;
  const pc = tt.porton && tt.porton !== 'no' ? PORTONES[tt.porton] : MADERA;
  if (tt.porton && tt.porton !== 'no' && total > 2.2) {
    porton = total / 2;
    if (tt.porton_en) {
      let mejor = 1e9, acc = 0;
      for (let k = 0; k + 1 < pts.length; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = largos[k];
        const u = Math.max(0, Math.min(L, ((tt.porton_en[0] - ax) * (bx - ax) + (tt.porton_en[1] - az) * (bz - az)) / (L || 1)));
        const dd = Math.hypot(ax + ((bx - ax) * u) / (L || 1) - tt.porton_en[0], az + ((bz - az) * u) / (L || 1) - tt.porton_en[1]);
        if (dd < mejor) { mejor = dd; porton = acc + u; }
        acc += L;
      }
    }
    const mw = (tt.porton_w ?? 2.3) / 2;
    porton = Math.max(mw + 0.15, Math.min(total - mw - 0.15, porton)) - mw;
  } else if (!tt.porton && !tt.tipo && total > 7 && azar(id + 'p') < 0.5) porton = 1.5 + azar(id + 'pp') * (total - 4.5);

  // Esquinas a inglete: los dos paños acaban en la misma arista, sin solaparse.
  const normal = (k: number): [number, number] => [(pts[k + 1][1] - pts[k][1]) / (largos[k] || 1), -(pts[k + 1][0] - pts[k][0]) / (largos[k] || 1)];
  const inglete = (k: number): [number, number] => { const a = normal(k - 1), b = normal(k), q = Math.max(0.4, 1 + a[0] * b[0] + a[1] * b[1]); return [(a[0] + b[0]) / q, (a[1] + b[1]) / q]; };
  let acum = 0;
  for (let k = 0; k + 1 < pts.length; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1], L = largos[k];
    if (L < 1e-3) continue;
    const ux = (bx - ax) / L, uz = (bz - az) / L, nx = uz, nz = -ux, h = grueso / 2;
    const n0 = k === 0 ? [nx, nz] : inglete(k), n1 = k === pts.length - 2 ? [nx, nz] : inglete(k + 1);
    const p0: [number, number] = [ax, az], p1: [number, number] = [bx, bz];
    const g0 = suelo(...p0), g1 = suelo(...p1);
    const ya = g0 + alto, yb = g1 + alto;
    const P = (p: [number, number], s: number, y: number): V3 => { const [a, b] = p === p0 ? n0 : p === p1 ? n1 : [nx, nz]; return [p[0] + a * s, y, p[1] + b * s]; };
    // En el revoco caído la cota se baja: una tapia baja no debe quedar casi toda en piedra.
    const pie = marco === 7 ? -1.6 : 0.05;
    if (alto > 0.05) {
      m.marco = marco ? { ox: ax, oz: az, ux, uz, tipo: marco, L, g: g0 + pie, g1: g1 + pie } : null;
      for (const s of [h, -h]) m.quad(P(p0, s, g0 - 0.6), P(p1, s, g1 - 0.6), P(p1, s, yb), P(p0, s, ya), cMuro, [nx * s, 0, nz * s]);
      // Testas con el mismo material que los paños, para que el canto no parezca otra pieza.
      const testa = (o: [number, number], g: number) => { m.marco = marco ? { ox: o[0], oz: o[1], ux: nx, uz: nz, tipo: marco, L: grueso, g: g + pie } : null; };
      testa(p0, g0);
      if (k === 0) m.quad(P(p0, h, g0 - 0.6), P(p0, -h, g0 - 0.6), P(p0, -h, ya), P(p0, h, ya), cMuro, [-ux, 0, -uz]);
      testa(p1, g1);
      if (k === pts.length - 2) m.quad(P(p1, -h, g1 - 0.6), P(p1, h, g1 - 0.6), P(p1, h, yb), P(p1, -h, yb), cMuro, [ux, 0, uz]);
      m.marco = null;
      if (tt.zoc) {
        // Zócalo saliente, cortado donde hay puerta.
        const c = h + 0.035, cz = tt.zoc_color ?? '#8f7a68', w = Math.min(tt.porton_w ?? 2.3, L - 0.4), s0 = Math.max(0.2, porton - acum);
        const hueco = porton >= acum && porton < acum + L - 0.7, tr = hueco ? [[0, s0 - 0.13], [s0 + w + 0.13, L]] : [[0, L]];
        for (const [a, b] of tr) {
          if (b - a < 0.05) continue;
          const A: [number, number] = a === 0 ? p0 : [ax + ux * a, az + uz * a], B: [number, number] = b === L ? p1 : [ax + ux * b, az + uz * b], gA = g0 + ((g1 - g0) * a) / L, gB = g0 + ((g1 - g0) * b) / L, z = tt.zoc;
          for (const s of [c, -c]) {
            m.marco = { ox: ax, oz: az, ux, uz, tipo: tt.zoc_marco ?? 2, L, g: g0 + 0.05, g1: g1 + 0.05 };
            m.quad(P(A, s, gA - 0.6), P(B, s, gB - 0.6), P(B, s, gB + z), P(A, s, gA + z), cz, [nx * s, 0, nz * s]);
            m.marco = null;
            m.quad(P(A, s, gA + z), P(B, s, gB + z), P(B, 0, gB + z + 0.05), P(A, 0, gA + z + 0.05), cz, [0, 1, 0]);
          }
        }
      }
      if (remate === 'nada') {
        // Coronación de mortero, un poco irregular.
        const nP = Math.max(1, Math.round(L / 0.8)), hh = (i: number) => 0.02 + azar(id + (acum + (i * L) / nP).toFixed(1)) * 0.05;
        for (let i = 0; i < nP; i++) {
          const f0 = i / nP, f1 = (i + 1) / nP, q0: [number, number] = i === 0 ? p0 : [ax + ux * L * f0, az + uz * L * f0], q1: [number, number] = i === nP - 1 ? p1 : [ax + ux * L * f1, az + uz * L * f1];
          const y0 = ya + (yb - ya) * f0, y1 = ya + (yb - ya) * f1;
          for (const s of [h, -h]) m.quad(P(q0, s, y0), P(q1, s, y1), P(q1, s * 0.72, y1 + hh(i + 1)), P(q0, s * 0.72, y0 + hh(i)), cRem, [nx * Math.sign(s), 0.8, nz * Math.sign(s)]);
          m.quad(P(q0, h * 0.72, y0 + hh(i)), P(q0, -h * 0.72, y0 + hh(i)), P(q1, -h * 0.72, y1 + hh(i + 1)), P(q1, h * 0.72, y1 + hh(i + 1)), cRem, [0, 1, 0]);
        }
        if (tt.celosia) {
          // Hilada de celosía cerámica roja con su círculo calado (Castillo 27).
          const n = Math.max(1, Math.round(L / 0.22)), by = (t: number) => ya + (yb - ya) * t + 0.05;
          for (let i = 0; i < n; i++) {
            const a = i / n, b = (i + 1) / n, t = (a + b) / 2, x = ax + ux * L * t, z = az + uz * L * t, y = by(t), w = L / n;
            prisma(m, x, z, ux, uz, w, 0.1, y, y + 0.03, '#a5523c'); prisma(m, x, z, ux, uz, w, 0.1, y + 0.2, y + 0.23, '#a5523c');
            prisma(m, ax + ux * L * a, az + uz * L * a, ux, uz, 0.035, 0.1, y, y + 0.23, '#a5523c');
            for (const [e, v] of [[-1, 0.03], [1, 0.03], [-1, 0.145], [1, 0.145]]) prisma(m, x + ux * e * (w / 2 - 0.04), z + uz * e * (w / 2 - 0.04), ux, uz, 0.05, 0.09, y + v, y + v + 0.055, '#9a4a36');
            void b;
          }
        }
      } else if (remate === 'teja') {
        const v = h + 0.1, c = 0.22;
        for (const s of [1, -1]) m.quad(P(p0, s * v, ya - 0.06), P(p1, s * v, yb - 0.06), P(p1, 0, yb + c), P(p0, 0, ya + c), cRem, [nx * s, 1, nz * s]);
      } else if (remate === 'losa') {
        const v = h + 0.05;
        m.quad(P(p0, v, ya + 0.08), P(p0, -v, ya + 0.08), P(p1, -v, yb + 0.08), P(p1, v, yb + 0.08), cRem, [0, 1, 0]);
        for (const s of [v, -v]) m.quad(P(p0, s, ya - 0.02), P(p1, s, yb - 0.02), P(p1, s, yb + 0.08), P(p0, s, ya + 0.08), cRem, [nx * Math.sign(s), 0, nz * Math.sign(s)]);
      } else if (remate === 'piedras') {
        // La altura se decide en cada nudo y la comparten las dos piezas: el remate ondula con la pendiente, sin saltos.
        const nP = Math.max(1, Math.round(L / 0.45)), hh = (i: number) => 0.12 + azar(id + 'r' + (acum + (i * L) / nP).toFixed(1)) * 0.03;
        for (let i = 0; i < nP; i++) {
          const f0 = i / nP, f1 = (i + 1) / nP, h0 = hh(i), h1 = hh(i + 1);
          const q0: [number, number] = [p0[0] + (p1[0] - p0[0]) * f0, p0[1] + (p1[1] - p0[1]) * f0], q1: [number, number] = [p0[0] + (p1[0] - p0[0]) * f1, p0[1] + (p1[1] - p0[1]) * f1];
          const y0 = ya + (yb - ya) * f0, y1 = ya + (yb - ya) * f1;
          for (const s of [h, -h]) m.quad(P(q0, s * 0.9, y0), P(q1, s * 0.9, y1), P(q1, s * 0.7, y1 + h1), P(q0, s * 0.7, y0 + h0), cRem, [nx * Math.sign(s), 0.6, nz * Math.sign(s)]);
          m.quad(P(q0, h * 0.7, y0 + h0), P(q0, -h * 0.7, y0 + h0), P(q1, -h * 0.7, y1 + h1), P(q1, h * 0.7, y1 + h1), cRem, [0, 1, 0]);
          // Puntas cerradas.
          if (i === 0 && k === 0) m.quad(P(q0, h * 0.9, y0), P(q0, -h * 0.9, y0), P(q0, -h * 0.7, y0 + h0), P(q0, h * 0.7, y0 + h0), cRem, [-ux, 0, -uz]);
          if (i === nP - 1 && k === pts.length - 2) m.quad(P(q1, -h * 0.9, y1), P(q1, h * 0.9, y1), P(q1, h * 0.7, y1 + h1), P(q1, -h * 0.7, y1 + h1), cRem, [ux, 0, uz]);
        }
      }
    }
    if (reja) {
      const base0 = ya + (remate === 'losa' ? 0.08 : 0), base1 = yb + (remate === 'losa' ? 0.08 : 0), H = reja.h;
      const nPost = Math.max(1, Math.ceil(L / (reja.malla ? 2.5 : 2)));
      for (let i = 0; i <= nPost; i++) {
        if (i === 0 && k > 0) continue;
        const f = i / nPost, x = ax + ux * L * f, z = az + uz * L * f, y = base0 + (base1 - base0) * f;
        prisma(m, x, z, ux, uz, reja.tablas ? 0.09 : 0.05, reja.tablas ? 0.09 : 0.05, y - (reja.malla ? 0.2 : 0), y + H + (reja.malla ? 0.2 : 0), reja.color);
      }
      const barra = (ancho: number, h0: number, h1: number, c: string) => larguero(m, [ax, az], [bx, bz], base0, base1, ancho, h0, h1, c);
      if (reja.tablas) {
        for (const hh of [0.12, 0.42, 0.72]) barra(0.03, hh, hh + 0.2, reja.color);
      } else if (reja.malla) {
        barra(0.05, H + 0.15, H + 0.2, GRIS);
        if (tt.opaca) barra(0.02, 0.05, H + 0.1, '#2f5a3c');
        else for (const hh of [0.35, 0.75, 1.15]) barra(0.015, hh, hh + 0.015, '#9ea5a9');
      } else {
        barra(0.05, H - 0.05, H, reja.color);
        barra(0.03, 0.08, 0.11, reja.color);
        const nb = Math.max(1, Math.round(L / reja.paso));
        for (let i = 1; i < nb; i++) {
          const f = i / nb;
          prisma(m, ax + ux * L * f, az + uz * L * f, ux, uz, 0.018, 0.018, base0 + (base1 - base0) * f, base0 + (base1 - base0) * f + H, reja.color);
        }
      }
    }
    if (porton >= acum && porton < acum + L - 0.7 && alto > 1.5) {
      const s0 = Math.max(0.2, porton - acum), w = Math.min(tt.porton_w ?? (tt.porton ? 2.3 : 2.6), L - s0 - 0.2);
      if (w > 0.6) {
        const q0: [number, number] = [ax + ux * s0, az + uz * s0], q1: [number, number] = [ax + ux * (s0 + w), az + uz * (s0 + w)];
        const gq = Math.min(suelo(...q0), suelo(...q1)), hp = Math.min(alto - 0.3, tt.porton_h ?? (tt.porton === 'arco' ? 2.6 : w < 1.6 ? 2.05 : 2.3));
        const qm: [number, number] = [(q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2];
        for (const s of [h + 0.03, -h - 0.03]) {
          const sg = Math.sign(s), N: V3 = [nx * sg, 0, nz * sg];
          if (tt.porton === 'arco') {
            const r = w / 2, yr = gq + hp - r;
            m.quad(P(q0, s, gq), P(q1, s, gq), P(q1, s, yr), P(q0, s, yr), pc, N);
            for (let i = 0; i < 8; i++) {
              const a0 = (Math.PI * i) / 8, a1 = (Math.PI * (i + 1)) / 8;
              const A0: [number, number] = [qm[0] + ux * r * Math.cos(a0), qm[1] + uz * r * Math.cos(a0)], A1: [number, number] = [qm[0] + ux * r * Math.cos(a1), qm[1] + uz * r * Math.cos(a1)];
              m.quad(P(qm, s, yr), P(A0, s, yr + r * Math.sin(a0)), P(A1, s, yr + r * Math.sin(a1)), P(qm, s, yr), pc, N);
              const B0: [number, number] = [qm[0] + ux * (r + 0.3) * Math.cos(a0), qm[1] + uz * (r + 0.3) * Math.cos(a0)], B1: [number, number] = [qm[0] + ux * (r + 0.3) * Math.cos(a1), qm[1] + uz * (r + 0.3) * Math.cos(a1)];
              m.quad(P(A0, s * 1.01, yr + r * Math.sin(a0)), P(B0, s * 1.01, yr + (r + 0.3) * Math.sin(a0)), P(B1, s * 1.01, yr + (r + 0.3) * Math.sin(a1)), P(A1, s * 1.01, yr + r * Math.sin(a1)), '#d4c29c', N);
            }
          } else {
            // Cerco: madera en las puertas de tablas y cemento en las de chapa.
            { const c0: [number, number] = [q0[0] - ux * 0.11, q0[1] - uz * 0.11], c1: [number, number] = [q1[0] + ux * 0.11, q1[1] + uz * 0.11], f = s - sg * 0.018; m.quad(P(c0, f, gq), P(c1, f, gq), P(c1, f, gq + hp + 0.13), P(c0, f, gq + hp + 0.13), tt.cerco ?? (tt.porton === 'madera' ? '#8b7a66' : '#a59d92'), N); }
            m.quad(P(q0, s, gq), P(q1, s, gq), P(q1, s, gq + hp), P(q0, s, gq + hp), pc, N);
            const oscuro = tt.porton === 'gris' ? '#6d7275' : tt.porton === 'verde' ? '#2f5a33' : tt.porton === 'negro' ? '#1d1e20' : tt.porton === 'marron' ? '#3c2821' : tt.porton === 'granate' ? '#4f2021' : '#4a3424', chapa = tt.porton !== 'madera' && w > 1.6;
            if (w > 1.6) m.quad(P([qm[0] - ux * 0.03, qm[1] - uz * 0.03], s * 1.02, gq), P([qm[0] + ux * 0.03, qm[1] + uz * 0.03], s * 1.02, gq),
              P([qm[0] + ux * 0.03, qm[1] + uz * 0.03], s * 1.02, gq + hp), P([qm[0] - ux * 0.03, qm[1] - uz * 0.03], s * 1.02, gq + hp), oscuro, N);
            const nn = tt.porton === 'verde' ? 16 : chapa ? 8 : Math.max(4, Math.round(w / 0.2));
            for (let i = 1; i < nn; i++) {
              const f = i / nn, c: [number, number] = [q0[0] + (q1[0] - q0[0]) * f, q0[1] + (q1[1] - q0[1]) * f];
              m.quad(P([c[0] - ux * 0.015, c[1] - uz * 0.015], s * 1.015, gq), P([c[0] + ux * 0.015, c[1] + uz * 0.015], s * 1.015, gq),
                P([c[0] + ux * 0.015, c[1] + uz * 0.015], s * 1.015, gq + hp), P([c[0] - ux * 0.015, c[1] - uz * 0.015], s * 1.015, gq + hp), oscuro, N);
            }
          }
        }
      }
    }
    acum += L;
    for (const s of [h, -h]) segs.push([ax + nx * s, az + nz * s, bx + nx * s, bz + nz * s]);
  }
}

const URBANAS = new Set(['residential', 'living_street', 'unclassified', 'tertiary', 'pedestrian', 'service']);
function contencion(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segmentos: [number, number, number, number][]) {
  const plantas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const centros = plantas.map((q) => [(q.b.x0 + q.b.x1) / 2, (q.b.z0 + q.b.z1) / 2]);
  const C = 10, celda = (x: number, z: number) => Math.floor(x / C) * 100003 + Math.floor(z / C);
  const indice = <T,>(items: T[], caja_: (t: T) => [number, number, number, number]) => {
    const r = new Map<number, T[]>();
    for (const it of items) {
      const [x0, z0, x1, z1] = caja_(it);
      for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
        const k = i * 100003 + j, l = r.get(k);
        if (l) l.push(it); else r.set(k, [it]);
      }
    }
    return r;
  };
  const iPlantas = indice(plantas, (q) => [q.b.x0 - 0.6, q.b.z0 - 0.6, q.b.x1 + 0.6, q.b.z1 + 0.6]);
  const enCasa = (x: number, z: number) => (iPlantas.get(celda(x, z)) ?? []).some((q) => x >= q.b.x0 - 0.6 && x <= q.b.x1 + 0.6 && z >= q.b.z0 - 0.6 && z <= q.b.z1 + 0.6 && dentro(x, z, q.p));
  const quitado = (x: number, z: number) => (d.sinContencion ?? []).some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
  const C35 = new Map<number, number[][]>();
  for (const c of centros) { const k = Math.floor(c[0] / 35) * 100003 + Math.floor(c[1] / 35), l = C35.get(k); if (l) l.push(c); else C35.set(k, [c]); }
  const cerca = (x: number, z: number) => {
    if (quitado(x, z)) return false;
    const i = Math.floor(x / 35), j = Math.floor(z / 35);
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
      if ((C35.get(a * 100003 + b) ?? []).some(([cx, cz]) => Math.abs(cx - x) < 35 && Math.abs(cz - z) < 35)) return true;
    return false;
  };
  const tap: [number, number, number, number][] = [];
  for (const t of d.tapias ?? []) for (let k = 0; k + 3 < t.length; k += 2) tap.push([t[k], t[k + 1], t[k + 2], t[k + 3]]);
  const iTap = indice(tap, ([ax, az, bx, bz]) => [Math.min(ax, bx) - 1.5, Math.min(az, bz) - 1.5, Math.max(ax, bx) + 1.5, Math.max(az, bz) + 1.5]);
  const junto = (x: number, z: number) => (iTap.get(celda(x, z)) ?? []).some(([ax, az, bx, bz]) => {
    const l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
    return Math.hypot(ax + (bx - ax) * u - x, az + (bz - az) * u - z) < 1.5;
  });
  const cMuro = new Color(), cRem = new Color();
  for (const [ci, c] of d.calles.entries()) {
    if (!URBANAS.has(c.tipo)) continue;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5], L = Math.hypot(bx - ax, bz - az);
      if (L < 1) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / 2));
      for (const sg of [1, -1]) {
        const nx = uz * sg, nz = -ux * sg, borde = c.ancho / 2 + 0.3;
        const perfil = Array.from({ length: n + 1 }, (_, i) => {
          const sx = ax + (ux * L * i) / n, sz = az + (uz * L * i) / n, ex = sx + nx * borde, ez = sz + nz * borde, base = suelo(ex, ez);
          let top = base, malo = enCasa(ex, ez) || junto(ex, ez) || !cerca(ex, ez);
          for (let o = 0.5; o <= 6 && !malo; o += 0.5) {
            const px = ex + nx * o, pz = ez + nz * o;
            if (enCasa(px, pz)) malo = true;
            top = Math.max(top, suelo(px, pz));
          }
          return { ex, ez, base, top, ok: !malo && top - base > 0.95 };
        });
        const id = `${ci}:${k}:${sg}`, horm = azar(id + 'h') < 0.2;
        matiz(horm ? '#b4ada2' : '#9c8668', azar(id), 0.06, cMuro);
        matiz(horm ? '#c4beb4' : '#b2a084', azar(id + 'r'), 0.05, cRem);
        for (let i = 0; i < n; i++) {
          const a = perfil[i], b = perfil[i + 1];
          if (!a.ok || !b.ok) continue;
          const ya = a.top + 0.15, yb = b.top + 0.15, G = 0.5;
          const A = (y: number, o = 0): V3 => [a.ex + nx * o, y, a.ez + nz * o], B = (y: number, o = 0): V3 => [b.ex + nx * o, y, b.ez + nz * o];
          m.marco = { ox: a.ex, oz: a.ez, ux, uz, tipo: horm ? 3 : 2, L: 2 };
          m.quad(B(b.base - 0.4), A(a.base - 0.4), A(ya), B(yb), cMuro, [-nx, 0, -nz]);
          m.marco = null;
          m.quad(A(ya), A(ya, G), B(yb, G), B(yb), cRem, [0, 1, 0]);
          m.quad(A(Math.min(a.base, ya - 1)), B(Math.min(b.base, yb - 1)), B(yb, G), A(ya, G), cMuro, [nx, 0, nz]);
          m.quad(B(yb - 0.12, -0.06), A(ya - 0.12, -0.06), A(ya, -0.06), B(yb, -0.06), cRem, [-nx, 0, -nz]);
          if (!perfil[i - 1]?.ok) m.quad(A(a.base - 0.4), A(a.base - 0.4, G), A(ya, G), A(ya), cMuro, [-ux, 0, -uz]);
          if (!perfil[i + 2]?.ok) m.quad(B(b.base - 0.4, G), B(b.base - 0.4), B(yb), B(yb, G), cMuro, [ux, 0, uz]);
          if (Math.min(a.top - a.base, b.top - b.base) > 1.4 && azar(id + 'v') < 0.6) {
            const pc = (P: (y: number, o?: number) => V3, y: number) => {
              const [x, , z] = P(0, 0.25);
              m.quad([x - 0.03, y, z], [x + 0.03, y, z], [x + 0.03, y + 1.3, z], [x - 0.03, y + 1.3, z], '#8d9296', [-nx, 0, -nz]);
              m.quad([x, y, z - 0.03], [x, y, z + 0.03], [x, y + 1.3, z + 0.03], [x, y + 1.3, z - 0.03], '#8d9296', [-ux, 0, -uz]);
            };
            pc(A, ya);
            m.quad(B(yb + 1.24, 0.25), A(ya + 1.24, 0.25), A(ya + 1.3, 0.25), B(yb + 1.3, 0.25), '#8d9296', [-nx, 0, -nz]);
            for (const h of [0.15, 0.55, 0.9]) m.quad(B(yb + h, 0.25), A(ya + h, 0.25), A(ya + h + 0.025, 0.25), B(yb + h + 0.025, 0.25), '#9aa1a6', [-nx, 0, -nz]);
          }
          segmentos.push([a.ex, a.ez, b.ex, b.ez]);
        }
      }
    }
  }
}
