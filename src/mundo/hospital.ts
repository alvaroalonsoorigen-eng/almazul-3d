/** Casa de los dos escudos, en la calle del Hospital: ventanas entre sillares, portal de piedra en arco y zócalo de placas.
 *  Medidas tomadas de fotografías de fachada, con error de 5 a 10 cm. `s` va en metros desde la esquina izquierda vista desde la calle. */
import { azar } from '../datos';
import { barra, ventanaR, type Hueco } from './carpinteria';
import { MAT, type Malla, type V3 } from './malla';
import type { Pared } from './pared';

const PIEDRA = ['#c4ab84', '#b39670', '#bda27a', '#ab8f6b'], PUERTA = '#4b2c1e', ZOCALO = '#cfc6b2';

/** `desde` es la distancia de la esquina izquierda de toda la fachada a la de este cuerpo. */
export function hospital(m: Malla, d: Malla, P: Pared, suelo: number, cortes: Hueco[], desde: number) {
  const g = suelo + 0.1, L = P.L, x = (s: number) => L - (s - desde), dentro = (s: number) => s >= desde && s <= desde + L;
  const caja = (M: Malla, a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) => { const A = Math.max(a, desde), B = Math.min(b, desde + L); if (B - A > 0.01) P.caja(M, x(B), x(A), g + y0, g + y1, d0, d1, c); };
  const ventana = (s: number, w: number, h0: number, h1: number, persiana: number, sem: number) => {
    if (!dentro(s)) return;
    const h: Hueco = { a: x(s + w / 2), b: x(s - w / 2), y0: g + h0, y1: g + h1 }, H = h1 - h0, a = s - w / 2, b = s + w / 2, marron = s > 8.3; cortes.push(h);
    ventanaR(m, d, P, h, { carp: marron ? '#6b3524' : '#e8e7e3', pared: '#b9a07a', prof: 0.16, sem, metal: true, persiana, colorPersiana: marron ? '#6b3524' : '#dfddd6' });
    d.con(MAT.piedra, () => { const t = (k: number) => PIEDRA[Math.floor(azar(sem * 3 + k) * 4)]; caja(d, a - 0.27, b + 0.27, h1, h1 + 0.38, 0, 0.035, t(1)); caja(d, a - 0.5, b + 0.5, h0 - 0.22, h0 - 0.02, 0, 0.04, t(2)); for (const [e0, e1, k] of [[a - 0.38, a, 3], [b, b + 0.38, 4]]) caja(d, e0, e1, h0 + H * 0.55 + 0.01, h1 - 0.01, 0, 0.035, t(k)); for (const [e0, e1, k] of [[a - 0.5, a, 5], [b, b + 0.5, 6]]) caja(d, e0, e1, h0 - 0.01, h0 + H * 0.55, 0, 0.035, t(k)); });
    d.con(MAT.barro, () => caja(d, a, b, h0 - 0.02, h0 + 0.004, -0.1, 0.045, '#9c4a35'));
  };
  for (const [s, k] of [[3.3, 0], [10.6, 1]]) ventana(s, 1.2, 1.5, 2.8, k ? 0.45 : 0.93, 3 + k); for (const [s, w, k] of [[3.3, 1.2, 0], [7, 0.95, 1], [10.6, 1.2, 2]]) ventana(s, w, 4.4, 5.7, k > 1 ? 0.5 : 0.93, 11 + k);
  // zócalo de placas claras, interrumpido en el portal
  d.con(MAT.piedra, () => { for (let k = 0; k * 0.62 < 13.4; k++) { const a = k * 0.62 + 0.004, b = (k + 1) * 0.62 - 0.004; if (b > 5.6 && a < 8.4) continue; caja(d, a, b, -0.6, 0.58, 0, 0.022, k % 3 ? ZOCALO : '#c6bca6'); } caja(d, 5.3, 5.66, -0.6, 0.58, 0, 0.022, ZOCALO); });
  if (!dentro(7)) return;
  // portal: puerta de medio punto con cuarterones, dovelas y jambas que se abren en escalera
  const C = 7, R = 0.6, ALTO = 2.65, hy = ALTO - R, F = -0.2, en = (s: number, h: number, v: number) => P.en(x(s), g + h, v), N: V3 = [P.nx, 0, P.nz], n = 14;
  const hueco: Hueco = { a: x(C + R), b: x(C - R), y0: g - 0.1, y1: g + hy }; cortes.push(hueco);
  const curva = (h: number) => (h <= hy ? R : Math.sqrt(Math.max(0, R * R - (h - hy) ** 2)));
  m.con(MAT.piedra, () => { for (const v of [-1, 1]) m.quad(en(C + v * R, -0.1, 0.03), en(C + v * R, hy, 0.03), en(C + v * R, hy, F), en(C + v * R, -0.1, F), '#ad9268', [-v * -P.ux, 0, -v * -P.uz]); m.quad(en(C - R, 0.02, 0.06), en(C + R, 0.02, 0.06), en(C + R, 0.02, F), en(C - R, 0.02, F), '#a99a80', [0, 1, 0]); });
  m.con(MAT.madera, () => P.plano(m, x(C + R), x(C - R), g - 0.05, g + hy, F, PUERTA));
  // el medio punto se resuelve a ras del muro: hoja oscura con su sombra y las dovelas por delante
  m.con(MAT.madera, () => { for (let k = 0; k < n; k++) { const a = (Math.PI * k) / n, b = (Math.PI * (k + 1)) / n; m.tri(en(C, hy, 0.006), en(C + Math.cos(a) * R, hy + Math.sin(a) * R, 0.006), en(C + Math.cos(b) * R, hy + Math.sin(b) * R, 0.006), '#40251a', N); } });
  d.con(MAT.madera, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const a = C - R + 0.05 + i * 0.285, b = a + 0.235, h0 = 0.08 + j * 0.365, h1 = Math.min(h0 + 0.3, hy + curva(0) * 0.9), alto = h1 > hy; const lim = Math.max(Math.abs(a - C), Math.abs(b - C)); if (h1 <= h0 + 0.05 || (alto && lim > curva(h1) - 0.03)) continue; const f = alto ? 0.008 : F; if (h0 < hy && alto) continue; P.caja(d, x(b), x(a), g + h0, g + h1, f, f + 0.022, '#573424'); } P.caja(d, x(C + 0.008), x(C - 0.008), g, g + hy, F, F + 0.028, '#3b1f15'); });
  d.con(MAT.madera, () => P.caja(d, x(C + R), x(C - R), g + hy - 0.045, g + hy + 0.03, -0.02, 0.022, '#34201a'));
  d.con(MAT.metal, () => { P.caja(d, x(C + 0.12), x(C + 0.08), g + 1.05, g + 1.17, F + 0.022, F + 0.06, '#c0a45a'); barra(d, P, x(C - 0.1), g + 1.3, g + 1.42, F + 0.05, 0.012, '#2a2624'); });
  d.con(MAT.piedra, () => {
    for (let k = 0; k < 11; k++) { const a = (Math.PI * (k + 0.05)) / 11, b = (Math.PI * (k + 0.95)) / 11, r1 = R + 0.42, q = (t: number, r: number, v: number) => en(C + Math.cos(t) * r, hy + Math.sin(t) * r, v), c = ['#c2a06c', '#b8965f', '#c9aa78'][k % 3]; d.quad(q(a, R - 0.01, 0.04), q(b, R - 0.01, 0.04), q(b, r1, 0.04), q(a, r1, 0.04), c, N); d.quad(q(a, R - 0.01, 0), q(b, R - 0.01, 0), q(b, R - 0.01, 0.04), q(a, R - 0.01, 0.04), '#9b7f52', [0, -1, 0]); }
    for (const v of [-1, 1]) [0.735, 0.6, 0.68, 0.5, 0.56].forEach((w, k) => { const e = C + v * R, o = C + v * (R + w), h0 = k * (hy / 5); caja(d, Math.min(e, o), Math.max(e, o), h0 + (k ? 0.006 : -0.5), h0 + hy / 5 - 0.006, 0, 0.04, ['#b8965f', '#c2a06c', '#bd9d6a'][(k + (v > 0 ? 1 : 0)) % 3]); });
  });
  // números junto al arco y dos buzones blancos
  d.con(MAT.plastico, () => { for (const s of [5.92, 8.08]) { caja(d, s - 0.07, s + 0.07, 2.53, 2.67, 0, 0.012, '#2d3a80'); caja(d, s - 0.055, s + 0.055, 2.545, 2.655, 0.012, 0.014, '#f2efe6'); } for (const s of [5.38, 8.13]) { caja(d, s - 0.15, s + 0.15, 1.2, 1.6, 0, 0.12, '#e8e8e4'); caja(d, s - 0.11, s + 0.11, 1.5, 1.52, 0.12, 0.122, '#5a5a58'); } });
}
