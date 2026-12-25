/** Segunda parte de la zona 6: detalles de San Pedro 51 y 55 leídos en Street View (abril de 2024). Medidas estimadas. */
import { reja } from './carpinteria';
import { barra, type Obra } from './casas';
import { type Malla, MAT } from './malla';
import { Pared } from './pared';

/** San Pedro 51 (1330504), costado a naciente: tablero de madera arriba, reja abajo y cable de la farola junto a la esquina. */
function costado51(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 10.82) > 0.12) return;
  const s = P.L - 6.07, w = 0.65, g = o.g(s);
  d.con(MAT.madera, () => { for (let i = 0; i < 2; i++) P.caja(d, s - w / 2 + 0.005 + (i * w) / 2, s + (i ? w / 2 : 0) - 0.005, g + 4.755, g + 5.895, -0.13, -0.1, i ? '#7d6250' : '#8d8078'); });
  reja(d, P, s - w / 2, s + w / 2, g + 1.95, g + 2.75, -0.06, '#3a2f2a');
  const q = P.L - 10.6; barra(d, P, [10.6, 0.02, o.g(q) + 0.1], [10.6, 0.02, g + 5.7], 0.012, '#8c8c88');
  escombro(d, P, o);
}

const az = (n: number) => { const v = Math.sin(n * 127.1 + 5.3) * 43758.5453; return v - Math.floor(v); };
/** Montón de adobe y piedra del cobertizo caído de San Pedro 53, junto a la esquina de San Pedro 51: [u, distancia al muro, radio, alto]. */
function escombro(d: Malla, P: Pared, o: Obra) {
  const C = ['#b5744f', '#a8684a', '#c08a66', '#b39a84', '#9d8573'];
  for (const [u, q, r, h] of [[12.35, 0.15, 1.2, 0.45], [11.5, -1.55, 1.25, 0.85]]) {
    const y = o.g(P.L - u) - 0.06, n = 12, k = 3, p = (i: number, j: number) => { const a = ((i % n) / n) * 6.2832, t = j / k, b = r * t * (0.85 + 0.3 * az((i % n) + u)); return P.en(P.L - u + Math.cos(a) * b, y + (j === k ? -0.04 : h * Math.cos((t * Math.PI) / 2) * (0.8 + 0.4 * az((j ? i % n : 0) * 3 + j + u))), q + Math.sin(a) * b); };
    d.con(MAT.enfoscado, () => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = ((i + 0.5) / n) * 6.2832, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5; d.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), C[(i + j) % 3], [P.ux * c + P.nx * s, 1, P.uz * c + P.nz * s]); } });
    d.con(MAT.piedra, () => { for (let i = 0; i < 26; i++) {
      const a = az(i + u) * 6.2832, t = 0.1 + 0.95 * az(i * 3 + u), b = r * t, g = az(i * 7) * 3.1, w = 0.13 + 0.2 * az(i * 5 + u), l = 0.09 + 0.13 * az(i * 11), z = 0.07 + 0.1 * az(i * 13), [x, , v] = P.en(P.L - u + Math.cos(a) * b, 0, q + Math.sin(a) * b), W = new Pared(x, v, Math.cos(g), Math.sin(g), w), f = y + h * Math.max(0, Math.cos((Math.min(1, t) * Math.PI) / 2)) * 0.9;
      W.caja(d, -w / 2, w / 2, f - 0.05, f + z, -l, l, C[i % 5]);
    } });
  }
}

/** San Pedro 55 (1330502), costado: ventana baja con hoja azul de chapa. */
function costado55(d: Malla, P: Pared, o: Obra) {
  if (Math.abs(P.L - 12.68) > 0.12) return;
  const s = P.L - 5.6, g = o.g(s); d.con(MAT.metal, () => { P.caja(d, s - 0.495, s + 0.495, g + 0.905, g + 1.795, -0.11, -0.08, '#7f9fc4'); P.caja(d, s - 0.02, s + 0.02, g + 0.92, g + 1.78, -0.08, -0.07, '#6b8ab0'); });
}

export function piezas6d(id: string, d: Malla, P: Pared, o: Obra) {
  if (id === '1330504WM7013S_part1') costado51(d, P, o); else if (id === '1330502WM7013S_part1') costado55(d, P, o);
}
