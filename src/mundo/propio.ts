/** Cotas y piezas hechas a mano de Almazul, vistas en Street View (abril de 2024) y fotos del Catastro. */
import { alturaTerreno, dentro, registrarSuelo, type Datos } from '../datos';
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';
import { ATRIO, cotaAtrio } from './monumentos';

/** Coronación de la plataforma con gradas del costado de Real 1. */
export const COTA_GRADA = -4.25;

/** Atrio de la iglesia, su escalinata y la plataforma de la plaza: se registran antes que nada. */
export function suelosPropios(d: Datos) {
  const p = ATRIO.flat();
  registrarSuelo(d, { x0: -50, x1: -26, z0: -14, z1: 5, dentro: (x, z) => dentro(x, z, p), y: (x) => cotaAtrio(x) });
  registrarSuelo(d, { x0: -51.7, x1: -49.6, z0: -9.9, z1: -3.5, dentro: () => true, y: (x) => cotaAtrio(-49.6) - Math.min(4, Math.max(0, Math.floor((-49.6 - x) / 0.42))) * 0.16 });
  const L = Math.hypot(4.2, 9.7), u = [4.2 / L, 9.7 / L], q = (x: number, z: number) => { const a = x + 78.7, b = z + 62.2; return [a * u[0] + b * u[1], -a * u[1] + b * u[0]]; };
  registrarSuelo(d, { x0: -83, x1: -73, z0: -64, z1: -50, dentro: (x, z) => { const [s, v] = q(x, z); return s > -1 && s < L && v > 0 && v < 2.84 && COTA_GRADA - Math.max(0, Math.ceil((v - 1.7) / 0.38)) * 0.25 > alturaTerreno(d, x, z) + 0.15; }, y: (x, z) => COTA_GRADA - Math.max(0, Math.ceil((q(x, z)[1] - 1.7) / 0.38)) * 0.25 });
}

export function mallaPropia(_d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) { detalles(suelo, m, segs); }
