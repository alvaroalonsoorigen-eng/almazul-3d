/** Cotas y piezas hechas a mano de Almazul, vistas en Street View (abril de 2024) y fotos del Catastro. */
import { sueltos5 } from './zona5';
import { alturaTerreno, dentro, registrarSuelo, type Datos } from '../datos';
import type { Malla } from './malla';
import type { Segmento } from './edificios';
import { detalles } from './detalles';
import { cementerio } from './cementerio';
import { huertos } from './huertos';
import { escalinata } from './escalinata';
import { juntas } from './juntas';
import { zona6b } from './zona6b';
import { sueltos4 } from './zona4';
import { cabecera4 } from './zona4b';
import { sueltos1 } from './zona1';
import { macetas } from './macetas';
import { sueltosCS } from './critsur';
import { sueltos1c } from './zona1c';
import { sueltos3 } from './zona3';
import { sueltos3c } from './zona3c';
import { zona7Suelo } from './zona7';
import { campo } from './campo';
import { zona9 } from './zona9';
import { zona9p2 } from './zona9p2';
import { zona9b } from './zona9b';
import { ronda } from './ronda';
import { soledad, sueloSoledad } from './soledad';
import { remates, sueloRemates } from './remates';
import { ATRIO, cotaAtrio, peldanoAtrio, TABICA_ATRIO } from './monumentos';

/** Coronación de la plataforma con gradas del costado de Real 1. */
export const COTA_GRADA = -4.12;

/** Patio hundido de la fuente: baja desde la plaza por unos escalones en su lado norte (hondura estimada sobre foto). */
export const PATIO = { x0: -100.1, x1: -98.2, z0: -57.2, zp: -55.4, z1: -48.9, hondo: 0.95, n: 6 };

/** Atrio de la iglesia, su escalinata y la plataforma de la plaza: se registran antes que nada. */
export function suelosPropios(d: Datos) {
  const p = ATRIO.flat(); sueloSoledad(d); sueloRemates(d);
  registrarSuelo(d, { x0: -50, x1: -26, z0: -14, z1: 5, dentro: (x, z) => dentro(x, z, p), y: (x) => cotaAtrio(x) });
  registrarSuelo(d, { x0: -51.7, x1: -48.5, z0: -9.9, z1: -1.2, dentro: (x, z) => peldanoAtrio(x, z) >= 0, y: (x, z) => cotaAtrio(-49.6) - Math.max(0, peldanoAtrio(x, z)) * TABICA_ATRIO });
  { const G = alturaTerreno(d, -96.5, -52) + 0.17, P = PATIO; registrarSuelo(d, { x0: P.x0, x1: P.x1, z0: P.z0, z1: P.z1, dentro: () => true, y: (_x, z) => G - P.hondo * Math.min(1, Math.floor(((z - P.z0) / (P.zp - P.z0)) * P.n) / P.n) }); }
  const L = Math.hypot(4.2, 9.7), u = [4.2 / L, 9.7 / L], q = (x: number, z: number) => { const a = x + 78.7, b = z + 62.2; return [a * u[0] + b * u[1], -a * u[1] + b * u[0]]; };
  registrarSuelo(d, { encima: true, x0: -83, x1: -73, z0: -64, z1: -50, dentro: (x, z) => { const [s, v] = q(x, z); return s > 0 && s < L && v > 0 && v < 2.7 && COTA_GRADA - Math.max(0, Math.ceil((v - 1.7) / 0.5)) * 0.18 > alturaTerreno(d, x, z) + 0.15; }, y: (x, z) => COTA_GRADA - Math.max(0, Math.ceil((q(x, z)[1] - 1.7) / 0.5)) * 0.18 });
}

export function mallaPropia(d: Datos, suelo: (x: number, z: number) => number, m: Malla, segs: Segmento[]) { detalles(suelo, m, segs); cementerio(suelo, m, segs); campo(suelo, m, segs); zona6b(suelo, m); sueltos4(suelo, m, segs); cabecera4(suelo, m); sueltos1(suelo, m); macetas(suelo, m, segs); sueltosCS(suelo, m); sueltos1c(suelo, m); sueltos5(suelo, m, segs); sueltos3(suelo, m); sueltos3c(suelo, m, segs); zona9(d, suelo, m, segs); zona9p2(d, suelo, m, segs); zona9b(d, suelo, m, segs); escalinata(d, suelo, segs); huertos(d, m); zona7Suelo(suelo, m); juntas(d, suelo, m, segs); ronda(d, suelo, m, segs); soledad(d, suelo, m, segs); remates(d, m); }
