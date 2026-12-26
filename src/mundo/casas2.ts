/** Segunda parte de las casas a medida: edificio de los pilares de ladrillo, chalé del porche en arco, balcón cubierto, terrazas y escaleras.
 *  Leídas en la foto de fachada del Catastro. u es la distancia a la esquina izquierda vista desde la calle; las alturas son estimadas. */
import { baranda, barra, losa, metida, pano, type Obra } from './casas';
import type { Hueco } from './carpinteria';
import { type Malla, MAT, type V3 } from './malla';
import type { Pared } from './pared';
import { hojas } from './piezas';
import { macetonSocial } from './macetas';

type P2 = [number, number];
type Pieza = (m: Malla, d: Malla, P: Pared, o: Obra) => void;
const NEGRO = '#1f1d1c', LADRILLO = '#b0583c';

/** Escalera de obra pegada a la fachada: rellano entre u0 y u1 y peldaños a la izquierda, a la derecha o de frente. */
type Escalera = { L: number; u0: number; u1: number; V: number; alto: number; n: number; a: 'izq' | 'der' | 'frente'; h?: number; c?: string; baranda?: number };
function escalera(m: Malla, d: Malla, P: Pared, o: Obra, e: Escalera) {
  const S = (u: number) => P.L - u, H = e.h ?? 0.29, c = e.c ?? '#8f857b', c2 = '#998f84', { u0, u1, V, n } = e, g = Math.max(o.g(S(u0)), o.g(S(u1))), y = g + e.alto, dy = e.alto / (n + 1), y0 = Math.min(o.g(S(u0 - n * H)), o.g(S(u1 + n * H)), g) - 0.35;
  const cj = (a: number, b: number, h: number, v: number, k: number) => P.caja(m, S(b), S(a), y0, h, 0, v, k % 2 ? c2 : c, false);
  m.con(MAT.hormigon, () => {
    cj(u0, u1, y, V, 0);
    for (let k = 1; k <= n; k++) { if (e.a === 'frente') cj(u0, u1, y - dy * k, V + H * k, k); else if (e.a === 'izq') cj(u0 - H * k, u0 - H * (k - 1), y - dy * k, V, k); else cj(u1 + H * (k - 1), u1 + H * k, y - dy * k, V, k); }
  });
  if (e.baranda) {
    const q = V - 0.05, z = y - dy * n; const r: [number, number, number][] = e.a === 'izq' ? [[u0 - H * n + 0.05, q, z], [u0, q, y], [u1 - 0.05, q, y], [u1 - 0.05, 0.02, y]] : [[u0 + 0.05, 0.02, y], [u0 + 0.05, q, y], [u1, q, y], [u1 + H * n - 0.05, q, z]];
    baranda(d, P, r, e.baranda);
  }
  const p = (u: number, q: number): P2 => { const w = P.en(S(u), 0, q); return [w[0], w[2]]; };
  if (e.alto > 0.6) o.segs.push([...p(u0, V), ...p(u1, V)], ...(e.a === 'izq' ? [[...p(u1, V), ...p(u1, 0)] as [number, number, number, number]] : [[...p(u0, V), ...p(u0, 0)] as [number, number, number, number]]));
}
const ESCALERAS: Record<string, Escalera[]> = {
  '1330701WM7013S_part2': [{ L: 12.88, u0: 4.85, u1: 6.0, V: 0.95, alto: 0.5, n: 2, a: 'izq', baranda: 0.88 }],
  '1230614WM7013S_part1': [{ L: 2.28, u0: 1.05, u1: 2.24, V: 0.85, alto: 0.95, n: 4, a: 'izq', h: 0.24, c: '#8d867c' }],
  '1229402WM7013S_part1': [{ L: 9.74, u0: 3.75, u1: 5.4, V: 0.3, alto: 0.3, n: 2, a: 'frente', h: 0.24 }],
  '1328901WM7012N_part1': [{ L: 10.22, u0: 3.75, u1: 5.85, V: 0.45, alto: 0.32, n: 2, a: 'frente', h: 0.28, c: '#8b8a85' }],
  '1230608WM7013S_part1': [{ L: 12.27, u0: 3.45, u1: 5.4, V: 0.3, alto: 0.16, n: 1, a: 'frente', h: 0.3 }],
};
const escaleras = (id: string): Pieza => (m, d, P, o) => { for (const e of ESCALERAS[id]) if (Math.abs(P.L - e.L) < 0.15) escalera(m, d, P, o, e); };

/** San Pedro 22 y las demás llevan solo escalera. 1328901: además, balcón corrido cubierto con postes negros. */
const balconCubierto: Pieza = (m, d, P, o) => {
  escaleras('1328901WM7012N_part1')(m, d, P, o); if (Math.abs(P.L - 10.22) > 0.15) return;
  const S = (u: number) => P.L - u, U0 = 0.25, U1 = 8.2, V = 1.05, y = o.g(S(4.8)) + 3.0, yt = Math.min(o.ale - 0.12, y + 2.35);
  m.con(MAT.enfoscado, () => losa(m, P, [[U0, 0], [U0, V], [U1, V], [U1, 0]], y - 0.2, y, '#dcd9d0', '#a89a8c', '#d5d1c6'));
  baranda(d, P, [[U0 + 0.04, 0.02, y], [U0 + 0.04, V - 0.05, y], [U1 - 0.04, V - 0.05, y], [U1 - 0.04, 0.02, y]], 0.98, '#24272c', 0.13);
  d.con(MAT.metal, () => { for (const u of [U0 + 0.06, (U0 + U1) / 2, U1 - 0.06]) barra(d, P, [u, V - 0.06, y], [u, V - 0.06, yt - 0.12], 0.03, '#24272c'); barra(d, P, [U0, V - 0.06, yt - 0.12], [U1, V - 0.06, yt - 0.12], 0.035, '#24272c'); });
  const e = (u: number, q: number, h: number) => P.en(S(u), h, q);
  m.con(MAT.metal, () => { m.quad(e(U0 - 0.1, 0, yt), e(U1 + 0.1, 0, yt), e(U1 + 0.1, V + 0.15, yt - 0.1), e(U0 - 0.1, V + 0.15, yt - 0.1), '#5b5a57', [0, 1, 0]); m.quad(e(U0 - 0.1, 0, yt - 0.03), e(U1 + 0.1, 0, yt - 0.03), e(U1 + 0.1, V + 0.15, yt - 0.13), e(U0 - 0.1, V + 0.15, yt - 0.13), '#3c3b39', [0, -1, 0]); });
};

/** 1328202: cuerpo saliente con arco bajo el balcón de celosía blanca y dos rosetones. */
const porcheArco: Pieza = (m, d, P, o) => {
  if (Math.abs(P.L - 12.64) > 0.15) return;
  const S = (u: number) => P.L - u, U0 = 3.75, U1 = 8.05, V = 1.35, g = o.g(S(5.9)), y = g + 3.05, C = '#e3c34c', B = '#efece2', uc = (U0 + U1) / 2, R = 1.6, yr = g + 1.75, rise = 0.75, n = 14;
  for (const [a, b] of [[U0, uc - R], [uc + R, U1]]) m.con(MAT.enfoscado, () => P.caja(m, S(b), S(a), g - 0.4, y - 0.2, V - 0.32, V, C, false));
  const e = (t: number, q: number): V3 => P.en(S(uc) + Math.cos(t) * R, yr + Math.sin(t) * rise, q), x = (t: number, q: number): V3 => P.en(S(uc) + Math.cos(t) * R, y - 0.2, q);
  m.con(MAT.enfoscado, () => {
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 1) / n) * Math.PI, w = (a + b) / 2; m.quad(e(a, V), e(b, V), x(b, V), x(a, V), C, [P.nx, 0, P.nz]); m.quad(e(a, V - 0.32), e(b, V - 0.32), x(b, V - 0.32), x(a, V - 0.32), C, [-P.nx, 0, -P.nz]); m.quad(e(a, V), e(b, V), e(b, V - 0.32), e(a, V - 0.32), B, [-P.ux * Math.cos(w), -Math.sin(w), -P.uz * Math.cos(w)]); }
    P.caja(m, S(U1 + 0.12), S(U0 - 0.12), y - 0.2, y, 0, V + 0.12, B);
    P.caja(m, S(U1), S(U0), y, y + 0.08, V - 0.02, V + 0.08, B);
  });
  m.con(MAT.baldosa, () => P.caja(m, S(U1), S(U0), g - 0.4, g + 0.1, 0, V, '#a5765c', false));
  // Celosía blanca del balcón: rombos entre pasamanos y pilares de las esquinas.
  const rombos = (a: [number, number], b: [number, number]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / 0.22)), q = (t: number, h: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y + h]; for (let i = 0; i < k; i++) { for (const [h0, h1] of [[0.12, 0.45], [0.45, 0.78]]) { barra(d, P, q(i / k, h0), q((i + 1) / k, h1), 0.018, B); barra(d, P, q(i / k, h1), q((i + 1) / k, h0), 0.018, B); } } barra(d, P, q(0, 0.83), q(1, 0.83), 0.045, B); };
  d.con(MAT.enfoscado, () => { rombos([U0, 0.02], [U0, V]); rombos([U0, V], [U1, V]); rombos([U1, V], [U1, 0.02]); for (const u of [U0, U1]) barra(d, P, [u, V, y], [u, V, y + 0.98], 0.07, B); });
  // Rosetones de forja a los lados del balcón.
  d.con(MAT.metal, () => { for (const u of [4.35, 7.45]) { const h = y + 1.65, r = 0.42, q = (t: number, k: number) => P.en(S(u) + Math.cos(t) * k, h + Math.sin(t) * k, 0.03); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, b = ((i + 1) / 24) * 6.2832; for (const [k0, k1] of [[r - 0.05, r], [r * 0.45, r * 0.45 + 0.04]]) m.quad(q(a, k0), q(b, k0), q(b, k1), q(a, k1), '#6b5a24', [P.nx, 0, P.nz]); } for (let i = 0; i < 8; i++) { const t = (i / 8) * 6.2832; barra(d, P, [u, 0.03, h], [u - Math.cos(t) * r, 0.03, h + Math.sin(t) * r], 0.014, '#6b5a24'); } } });
  const p = (u: number, q: number): P2 => { const w = P.en(S(u), 0, q); return [w[0], w[2]]; };
  o.segs.push([...p(U0, 0), ...p(U0, V)], [...p(U0, V), ...p(uc - R, V)], [...p(uc + R, V), ...p(U1, V)], [...p(U1, V), ...p(U1, 0)]);
};

/** Terraza volada y cubierta de Soledad 3 (1230706), en el extremo izquierdo de la planta alta. */
const terrazaVolada: Pieza = (m, d, P, o) => {
  if (Math.abs(P.L - 9.4) > 0.2 || P.nx > 0) return;
  const S = (u: number) => P.L - u, U0 = 0.12, U1 = 3.2, V = 0.95, y = o.ale - 2.3, yt = o.ale - 0.02, e = (u: number, q: number, h: number) => P.en(S(u), h, q);
  m.con(MAT.enfoscado, () => losa(m, P, [[U0, 0], [U0, V], [U1, V], [U1, 0]], y - 0.18, y, '#d8d4ca', '#9a8f84', '#cfcabf'));
  baranda(d, P, [[U0 + 0.04, 0.02, y], [U0 + 0.04, V - 0.05, y], [U1 - 0.04, V - 0.05, y], [U1 - 0.04, 0.02, y]], 0.95);
  d.con(MAT.metal, () => { for (const u of [U0 + 0.05, U1 - 0.05]) barra(d, P, [u, V - 0.06, y], [u, V - 0.06, yt - 0.1], 0.028, NEGRO); });
  m.con(MAT.metal, () => { m.quad(e(U0 - 0.1, 0, yt + 0.08), e(U1 + 0.05, 0, yt + 0.08), e(U1 + 0.05, V + 0.15, yt - 0.06), e(U0 - 0.1, V + 0.15, yt - 0.06), '#8a4a3c', [0, 1, 0]); m.quad(e(U0 - 0.1, 0, yt + 0.05), e(U1 + 0.05, 0, yt + 0.05), e(U1 + 0.05, V + 0.15, yt - 0.09), e(U0 - 0.1, V + 0.15, yt - 0.09), '#4a3a34', [0, -1, 0]); });
};

/** Edificio de los pilares de ladrillo de la calle Mayor (1231726): escalinata, porche corrido y cierre de vidrio al fondo. Es un frente en dos paredes. */
export function pilares(m: Malla, d: Malla, P: Pared, cortes: Hueco[], ale: number, gs: (s: number) => number) {
  const L = P.L, S = (u: number) => L - u, izq = L > 6, y1 = ale - 0.42, yp = ale - 3.1, F = 3.5, D = 1.95, OSC = '#33343a', g = Math.min(gs(0.2), gs(L - 0.2));
  const a0 = izq ? 0.35 : 0, a1 = izq ? L : L - 0.75, D3 = D + 0.3, ar = izq ? L + 0.126 * F : L - 1.5;
  // Las dos paredes hacen un quiebro de 7 grados: por dentro el porche sigue seguido, sin tabique en la junta, y a la derecha se estrecha para no meterse en la casa vecina.
  const ab = (q: number) => (izq ? L + 0.126 * q : L - 0.75), e = (u: number, y: number, q: number) => P.en(S(u), y, -q); cortes.push({ a: S(a1), b: S(a0), y0: g - 0.4, y1 });
  if (izq) pano(m, P, [a0, 0], [a0, -F], yp, y1, 8, LADRILLO, [1, 0]);
  else { pano(m, P, [a1, 0], [a1, -D3], yp, y1, 8, LADRILLO, [-1, 0]); pano(m, P, [a1, -D3], [ar, -D3], yp, y1, 8, LADRILLO, [0, 1]); pano(m, P, [ar, -D3], [ar, -F], yp, y1, 8, LADRILLO, [-1, 0]); }
  const rd = izq ? ab(D3) : ar;
  m.con(MAT.enfoscado, () => { m.quad(e(a0, y1, 0), e(a1, y1, 0), e(ab(D3), y1, D3), e(a0, y1, D3), '#e2ddd2', [0, -1, 0]); m.quad(e(a0, y1, D3), e(rd, y1, D3), e(ar, y1, F), e(a0, y1, F), '#e2ddd2', [0, -1, 0]); });
  m.con(MAT.hormigon, () => { m.quad(e(a0, yp, D), e(ab(D), yp, D), e(ab(D3), yp, D3), e(a0, yp, D3), '#a08f80', [0, 1, 0]); m.quad(e(a0, yp, D3), e(rd, yp, D3), e(ar, yp, F), e(a0, yp, F), '#a08f80', [0, 1, 0]); });
  // Escalinata: baja del porche a la acera dentro de la propia planta del edificio.
  const n = Math.max(2, Math.round((yp - g) / 0.165)), h = (yp - g) / n, w = Math.min(0.3, D / n);
  m.con(MAT.piedra, () => { for (let k = 1; k < n; k++) P.caja(m, S(ab(D - w * k)), S(a0), g - 0.4, yp - h * k, -D + w * (k - 1), -D + w * k, k % 2 ? '#c2a888' : '#b89c7c', false); P.caja(m, S(a1), S(a0), g - 0.4, yp, -D - 0.02, -D, '#c2a888', false); if (D - w * (n - 1) > 0.02) P.caja(m, S(a1), S(a0), g - 0.4, g + 0.02, -D + w * (n - 1), 0, '#a99e90', false); });
  if (izq) pano(m, P, [a0, -D], [a0, 0], g - 0.4, yp, 8, LADRILLO, [1, 0]); if (!izq) pano(m, P, [a1, -D], [a1, 0], g - 0.4, yp, 8, LADRILLO, [-1, 0]);
  // Pilares de delante y de detrás, y viga de hormigón encima.
  const pilar = (u: number, q: number, r: number) => { for (const [a, b, c] of [[[u - r, q + r], [u + r, q + r], [0, 1]], [[u - r, q - r], [u + r, q - r], [0, -1]], [[u - r, q - r], [u - r, q + r], [-1, 0]], [[u + r, q - r], [u + r, q + r], [1, 0]]] as [P2, P2, P2][]) pano(m, P, a, b, yp, y1, 8, LADRILLO, c); };
  const us = izq ? [2.6, 5.35, L - 0.05] : [2.55]; for (const u of us) { pilar(u, -D - 0.25, 0.21); pilar(u + 0.3 > ar - 0.2 ? ar - 0.2 : u + 0.3, -F + 0.3, 0.17); }
  m.con(MAT.hormigon, () => P.caja(m, S(ab(D)), S(a0), y1 - 0.3, y1, -D - 0.45, -D - 0.05, '#ddd6c8'));
  // Cierre de vidrio con carpintería oscura.
  const Q = metida(P, -F + 0.02); m.con(MAT.vidrio, () => Q.plano(m, S(ar), S(a0), yp + 0.45, y1, 0, '#2a2f33')); m.con(MAT.metal, () => Q.plano(m, S(ar), S(a0), yp, yp + 0.45, 0.005, OSC));
  d.con(MAT.metal, () => { const k = Math.round((ar - a0) / 0.95); for (let i = 0; i <= k; i++) { const s = S(a0 + ((ar - a0) * i) / k); Q.caja(d, s - 0.035, s + 0.035, yp, y1, 0, 0.06, OSC); } for (const y of [yp + 0.45, yp + 2.1]) Q.caja(d, S(ar), S(a0), y, y + 0.06, 0, 0.055, OSC); });
  // Dos pasamanos azules (Street View, 2024; en 2017 eran rojos).
  d.con(MAT.metal, () => { for (const u of izq ? [2.6, 5.35] : []) { const r = '#2f62b8'; barra(d, P, [u, -D - 0.02, yp], [u, -D - 0.02, yp + 0.9], 0.024, r); barra(d, P, [u, -D - 0.02, yp + 0.9], [u, -0.15, g + 0.95], 0.024, r); barra(d, P, [u, -0.15, g], [u, -0.15, g + 0.95], 0.024, r); } });
  if (izq) macetonSocial(m, d, P, gs);
  if (!izq) {
    // Jardinera de ladrillo con un ciprés, junto a la casa de la derecha.
    const j0 = L - 2.1, j1 = a1, yj = yp + 0.45; pano(m, P, [j0, -0.03], [j1, -0.03], g - 0.4, yj, 8, LADRILLO, [0, 1]); pano(m, P, [j0, -D], [j0, -0.03], g - 0.4, yj, 8, LADRILLO, [-1, 0]);
    m.con(MAT.tierra, () => m.quad(P.en(S(j0), yj, -D), P.en(S(j1), yj, -D), P.en(S(j1), yj, -0.03), P.en(S(j0), yj, -0.03), '#5b4a38', [0, 1, 0]));
    const [cx, , cz] = P.en(S((j0 + j1) / 2), 0, -0.85); d.con(MAT.hoja, () => hojas(d, 620, 41, 0.13, ['#2f4a28', '#3d5c31', '#27401f'], (a, b) => { const t = a * 6.283, r = 0.52 * Math.sqrt(1 - b) * Math.min(1, 0.55 + b * 3); return { p: [cx + Math.cos(t) * r, yj + 0.1 + b * 1.95, cz + Math.sin(t) * r], n: [Math.cos(t), 0.5, Math.sin(t)] }; }));
  }
}

/** 1130507: pilar de ladrillo en la esquina izquierda de la terraza. */
const pilarTerraza: Pieza = (m, _d, P, o) => { if (Math.abs(P.L - 3.55) < 0.15) m.con(MAT.enfoscado, () => { P.caja(m, P.L - 0.32, P.L, o.ale, o.ale + 1.1, -0.32, 0, '#8f5a3e'); P.caja(m, P.L - 0.36, P.L + 0.02, o.ale + 1.1, o.ale + 1.18, -0.36, 0.04, '#cfc7b6'); }); };

export const OBRAS2: Record<string, Pieza | undefined> = {
  '1130507WM8013S_part1': pilarTerraza,
  '1230614WM7013S_part1': escaleras('1230614WM7013S_part1'), '1229402WM7013S_part1': escaleras('1229402WM7013S_part1'), '1230608WM7013S_part1': escaleras('1230608WM7013S_part1'), '1330701WM7013S_part2': escaleras('1330701WM7013S_part2'),
  '1328901WM7012N_part1': balconCubierto, '1328202WM7012N_part1': porcheArco, '1230706WM7013S_part2': terrazaVolada,
};
