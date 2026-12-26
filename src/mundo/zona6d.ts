/** Segunda parte de la zona 6: detalles de San Pedro 51 y 55 leídos en Street View (abril de 2024). Medidas estimadas. */
import { reja } from './carpinteria';
import { barra, type Obra } from './casas';
import { MAT, matiz, type Malla, type V3 } from './malla';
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
/** Cascote: un canto de adobe o piedra con las aristas rotas, distinto cada vez. */
const PHI = 1.618, VI: V3[] = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]];
const CI = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
function cascote(d: Malla, x: number, y: number, z: number, r: V3, giro: number, s: number, c: string) {
  const co = Math.cos(giro), si = Math.sin(giro), v = VI.map(([a, b, e], i): V3 => { const k = (0.62 + 0.5 * az(i * 3.7 + s)) / 1.75, X = a * r[0] * k, Y = b * r[1] * k + X * 0.35 * (az(s) - 0.5), Z = e * r[2] * k; return [x + X * co - Z * si, y + Y, z + X * si + Z * co]; });
  for (let i = 0; i < CI.length; i += 3) { const [p, q, t] = [v[CI[i]], v[CI[i + 1]], v[CI[i + 2]]]; if (p[1] + q[1] + t[1] < 3 * y - r[1] * 0.9) continue; d.tri(p, q, t, c, [(p[0] + q[0] + t[0]) / 3 - x, (p[1] + q[1] + t[1]) / 3 - y, (p[2] + q[2] + t[2]) / 3 - z]); }
}
/** Montón de adobe y piedra del cobertizo caído de San Pedro 53, junto a la esquina de San Pedro 51: [u, distancia al muro, radio, alto]. */
function escombro(d: Malla, P: Pared, o: Obra) {
  const T = '#a98062', C = ['#a47a5c', '#9c7053', '#b18b6b', '#a69078', '#94816d'];
  for (const [u, q, r, h] of [[12.35, 0.15, 1.2, 0.45], [11.5, -1.55, 1.25, 0.85]]) {
    const y = o.g(P.L - u) - 0.06, n = 18, k = 5;
    const alt = (a: number, t: number) => h * Math.pow(Math.max(0, 1 - t * t), 0.8) * (0.72 + 0.2 * Math.sin(a * 2 + u) + 0.13 * Math.sin(a * 5 + u * 3 + t * 6));
    const p = (i: number, j: number) => { const w = i % n, a = (w / n) * 6.2832, t = j / k, b = r * t * (0.88 + 0.16 * Math.sin(a * 3 + u) + 0.14 * az(w + u)); return P.en(P.L - u + Math.cos(a) * b, y + (j === k ? -0.05 : alt(a, t) + (j ? 0.09 * (az(w * 3 + j * 7 + u) - 0.5) : 0)), q + Math.sin(a) * b); };
    d.con(MAT.enfoscado, () => { for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const c = matiz(T, az(i * 5 + j + u), 0.12); d.tri(p(i, j), p(i + 1, j + 1), p(i, j + 1), c, [0, 1, 0]); if (j) d.tri(p(i, j), p(i + 1, j), p(i + 1, j + 1), c, [0, 1, 0]); } });
    for (let i = 0; i < 46; i++) {
      const a = az(i + u) * 6.2832, t = 0.08 + 1.02 * Math.sqrt(az(i * 3 + u)), b = r * t, g = i % 5 === 0 ? 0.17 : 0.05 + 0.09 * az(i * 5 + u), [x, , v] = P.en(P.L - u + Math.cos(a) * b, 0, q + Math.sin(a) * b);
      d.con(i % 5 > 2 ? MAT.piedra : MAT.enfoscado, () => cascote(d, x, y + alt(a, t) + 0.05 + g * 0.15, v, [g * (1 + 0.5 * az(i * 7)), g * 0.62, g * (0.75 + 0.4 * az(i * 11))], az(i * 7) * 6.28, i * 1.7 + u, C[i % 5]));
    }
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
