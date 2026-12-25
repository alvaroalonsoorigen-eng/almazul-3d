/** Rendijas entre casas pegadas: los contornos del Catastro no casan al centímetro y entre dos paredes quedaba una cuña abierta de 5 a 75 cm.
 *  En la foto aérea los tejados se tocan, así que la boca se cierra con un paño del color de la casa más baja. Lista en pueblo.json (`juntas`). */
import { type Datos } from '../datos';
import { alero, type Segmento } from './edificios';
import { MAT, type Malla } from './malla';

export function juntas(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) {
  const casa = new Map(d.edificios.map((e) => [e.id, e]));
  for (const [ax, az, bx, bz, i, j] of d.juntas ?? []) {
    const e = casa.get(i), f = casa.get(j); if (!e || !f) continue;
    const ye = e.h1 + alero(e), yf = f.h1 + alero(f), y1 = Math.min(ye, yf) - 0.03, y0 = Math.min(suelo(ax, az), suelo(bx, bz)) - 0.3, c = (ye < yf ? e : f).fachada?.c ?? '#a89a88', n = [az - bz, bx - ax];
    if (y1 < y0 + 0.5) continue;
    m.con(MAT.enfoscado, () => { for (const s of [1, -1]) m.quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], c, [n[0] * s, 0, n[1] * s]); });
    segs.push([ax, az, bx, bz]);
  }
}
