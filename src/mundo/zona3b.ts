/** Zona 3, segunda parte: los dos huecos tapiados de Soledad 21, con su cerco dentado de ladrillo (foto del Catastro y Street View de abril de 2024). */
import { azar } from '../datos';
import type { Hueco } from './carpinteria';
import { MAT, matiz, type Malla } from './malla';
import type { Pared } from './pared';

export function zona3b(id: string, d: Malla, P: Pared, suelo: (x: number, z: number) => number, cortes: Hueco[]) {
  if (id !== '1328201WM7012N_part1' || Math.abs(P.L - 14.27) > 0.12) return;
  const s = P.L - 12.8, [x, , z] = P.en(s, 0, 0.6), g = suelo(x, z), L = '#a14e35', alto = cortes.filter((h) => h.y0 - g > 2.4).sort((a, b) => a.y0 - b.y0)[0], bajo = cortes.filter((h) => h.y0 - g < 1.6 && h.y1 - h.y0 < 1.7).sort((a, b) => a.y0 - b.y0)[0];
  for (const [h, ladrillo] of [[bajo, false], [alto, true]] as const) {
    if (!h) continue;
    const a = s - 0.55, b = s + 0.55, y0 = h.y0, y1 = h.y1, n = Math.round((y1 - y0 + 0.4) / 0.075), F = ladrillo ? 15 : 7;
    d.con(MAT.barro, () => {
      P.caja(d, a, b, y0, y1, 0, 0.008, ladrillo ? '#b5806a' : '#a58a78'); // tendel de la obra que cierra el hueco
      for (let j = 0; j < F; j++) { const N = ladrillo ? 5 : 3, q = (y1 - y0) / F; for (let i = 0; i <= N; i++) { const c = Math.max(a, a + ((i - (j % 2) / 2) * (b - a)) / N) + 0.008, e = Math.min(b, a + ((i + 1 - (j % 2) / 2) * (b - a)) / N) - 0.008; if (e - c > 0.03) P.caja(d, c, e, y0 + j * q + 0.007, y0 + (j + 1) * q - 0.007, 0.004, 0.016 + (ladrillo ? 0 : 0.012 * azar(i + j * 5)), matiz(ladrillo ? '#a9583f' : '#8a6654', azar(i * 3 + j * 7), 0.14)); } }
      for (let i = 0; i < n; i++) { const v = y0 - 0.16 + i * 0.075, w = Math.floor(i / 4) % 2 ? 0.14 : 0.27, c = matiz(L, azar(i * 3), 0.12); P.caja(d, a - w, a, v + 0.005, v + 0.07, 0, 0.03, c); P.caja(d, b, b + w, v + 0.005, v + 0.07, 0, 0.03, c); }
      for (let i = 0; i < 14; i++) for (const [p, q] of [[y1, y1 + 0.24], [y0 - 0.16, y0]]) P.caja(d, a + ((b - a) * i) / 14 + 0.004, a + ((b - a) * (i + 1)) / 14 - 0.004, p, q, 0, 0.035, matiz(L, azar(i * 7 + p), 0.12));
    });
  }
}
