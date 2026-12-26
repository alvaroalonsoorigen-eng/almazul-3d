/** Recorrido crítico, mitad norte, segunda parte: huecos leídos en Street View (abril de 2024). Medidas estimadas sobre foto. */
import { MAT, matiz, type Malla } from './malla';
import { Pared } from './pared';

/** Hospital 36: ventana alta y estrecha, tapiada por dentro con ladrillo; alféizar y reguero de óxido debajo. */
function hospital36(d: Malla, P: Pared, g: (s: number) => number) {
  const s = P.L - 7.95, a = s - 0.21, b = s + 0.21, y = g(s), y0 = y + 1.42, y1 = y + 2.95, n = 17, h = (y1 - y0) / n;
  d.con(MAT.enfoscado, () => {
    P.caja(d, a, b, y0, y1, -0.15, -0.13, '#8f8172');
    for (let i = 0; i < n; i++) for (const [p, q] of i % 2 ? [[a + 0.005, s - 0.005], [s + 0.005, b - 0.005]] : [[a + 0.005, a + 0.1], [a + 0.11, b - 0.11], [b - 0.1, b - 0.005]]) P.caja(d, p, q, y0 + i * h + 0.006, y0 + (i + 1) * h - 0.006, -0.13, -0.118, matiz('#b08d74', ((i * 37 + p * 91) % 1 + 1) % 1, 0.1));
    d.quad(P.en(b + 0.09, y0 - 0.02, 0.008), P.en(b + 0.004, y0 - 0.02, 0.008), P.en(b + 0.004, y1 + 0.03, 0.008), P.en(b + 0.07, y1 + 0.03, 0.008), '#b3917a', [P.nx, 0, P.nz]);
    d.quad(P.en(a + 0.04, y0 - 0.42, 0.008), P.en(b + 0.02, y0 - 0.42, 0.008), P.en(b + 0.05, y0 - 0.05, 0.008), P.en(a - 0.02, y0 - 0.05, 0.008), '#ab8063', [P.nx, 0, P.nz]);
  });
  d.con(MAT.piedra, () => P.caja(d, a - 0.03, b + 0.03, y0 - 0.05, y0 + 0.012, -0.1, 0.04, '#b5a797'));
}
/** Real 50 (1431901): dos contraventanas blancas de tablas, cerradas, y dintel de madera. */
function real50(d: Malla, P: Pared, g: (s: number) => number) {
  const s = P.L - 2.6, a = s - 0.39, b = s + 0.39, y = g(s), y0 = y + 1.25, y1 = y + 2.25;
  d.con(MAT.madera, () => {
    for (let i = 0; i < 6; i++) P.caja(d, a + i * 0.13 + 0.003, a + (i + 1) * 0.13 - (i === 2 ? 0.01 : 0.003), y0 + 0.02, y1 - 0.01, -0.09, -0.065, matiz('#d5d6d2', (i * 0.37) % 1, 0.07));
    P.caja(d, a - 0.2, b + 0.2, y1 + 0.004, y1 + 0.1, -0.03, 0.03, '#6b5242');
  });
}
/** Colmenas 2 (1231727): hueco alto cegado con adobe encima del portón, con cargadero y alféizar de madera. */
function nicho1231727(d: Malla, P: Pared, g: (s: number) => number) {
  const s = P.L - 5.8, a = s - 0.48, b = s + 0.48, y = g(s) + 2.98, n = 7, h = 0.82 / n;
  d.con(MAT.enfoscado, () => {
    P.caja(d, a, b, y, y + 0.82, 0, 0.006, '#6f452f');
    for (let i = 0; i < n; i++) { const c = i % 2 ? [a, a + 0.16, s, b - 0.16, b] : [a, a + 0.32, b - 0.32, b]; for (let k = 0; k + 1 < c.length; k++) P.caja(d, c[k] + 0.008, c[k + 1] - 0.008, y + i * h + 0.008, y + (i + 1) * h - 0.008, 0, 0.016, matiz('#a5633f', ((i * 3 + k) * 0.29) % 1, 0.1)); }
  });
  d.con(MAT.madera, () => { P.caja(d, a - 0.12, b + 0.12, y + 0.82, y + 0.9, 0, 0.035, '#6b4a34'); P.caja(d, a - 0.04, b + 0.04, y - 0.05, y, 0, 0.03, '#6b4a34'); });
}
const cerca = (P: Pared, x: number, z: number) => { const p = P.en(P.L / 2, 0, 0); return Math.hypot(p[0] - x, p[2] - z) < 0.6; };
export function criticaN2(id: string, d: Malla, P: Pared, g: (s: number) => number) {
  if (id === '1331702WM7013S_part1' && cerca(P, 61.4, -166.55)) hospital36(d, P, g);
  else if (id === '1231727WM7013S_part1' && cerca(P, -101.8, -108.9)) nicho1231727(d, P, g);
  else if (id === '1431901WM7013S_part1' && cerca(P, 123.85, -200.7)) real50(d, P, g);
}
