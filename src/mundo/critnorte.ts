/** Recorrido crítico, mitad norte: tejados de un agua que la foto del Catastro enseña y la aérea del IGN confirma. */
import type { Edificio } from '../datos';

type P2 = [number, number];
/** Hacia dónde suben, punto de la calle junto al lado bajo, alto de ese lado (estimado sobre foto) y lo que sube. */
const AGUASN: Record<string, [P2, P2, number, number] | undefined> = {
  '1231730WM7013S_part1': [[0.9676, -0.2524], [-84.9, -131.2], 3.1, 1.35],
  '1231731WM7013S_part1': [[0.1437, 0.9896], [-77, -132.9], 2.9, 1],
  '1331101WM7013S_part2': [[-0.912, 0.411], [0.8, -152.6], 2.9, 0.9],
  '1231719WM7013S_part1': [[-0.557, -0.83], [-71.8, -82], 3.35, 1.2],
  '1430901WM7013S_part1': [[0.853, 0.522], [105.9, -88.9], 2.6, 1.3],
  '1431901WM7013S_part1': [[0.855, -0.519], [121.4, -199.4], 2.5, 1.7],
};
/** Alto de la piedra bajo el adobe, sobre la planta (estimado sobre foto). */
export const PISON: Record<string, number | undefined> = { '42033A00205032_part1': 1.1, '42033A00205053_part1': 1.75, '1431901WM7013S_part1': 1.45, '1231727WM7013S_part1': 1.4 };
export function aguaN(e: Edificio) {
  const a = AGUASN[e.id]; if (!a) return;
  const [[tx, tz], en, bajo, sube] = a, v = e.p.flatMap((x, k) => (k % 2 ? [] : [x * tx + e.p[k + 1] * tz])), alto = Math.max(...v);
  return { tx, tz, centro: alto, semi: alto - Math.min(...v), en, bajo, sube };
}
