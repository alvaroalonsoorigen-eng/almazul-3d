/** Arbolado y matas de Almazul, situados uno a uno sobre la foto aérea del IGN (otoño, copa iluminada, no su sombra).
 *  La altura sale del largo de la sombra (unos 1,25 m de sombra por metro de árbol): es una estimación. */
import { caja, dentro, type Datos } from '../datos';

/** 0 frutal, 1 frondoso, 2 chopo, 3 ciprés, 4 pino o conífera redonda, 5 árbol grande, 6 conífera frondosa desde el suelo (como la de la foto de la báscula), 7 cedro azul. */
export const FRUTAL = 0, FRONDOSO = 1, CHOPO = 2, CIPRES = 3, PINO = 4, GRANDE = 5, CONIFERA = 6, CEDRO = 7;
type P2 = [number, number];
const ruido = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Bosquetes: contorno, separación, radio de copa, altura mínima y máxima, y especies que se alternan. */
const MASAS: [P2[], number, number, number, number, number[]][] = [
  // chopera del arroyo, al oeste de la carretera
  [[[-233, -8], [-212, -16], [-200, -8], [-178, -9], [-158, -16], [-150, -10], [-152, 5], [-160, 20], [-155, 45], [-152, 62], [-170, 78], [-186, 78], [-200, 55], [-210, 30], [-222, 15]], 7.4, 4.3, 13, 18, [CHOPO, FRONDOSO, FRONDOSO]],
  [[[-211, -130], [-198, -130], [-196, -85], [-167, -76], [-170, -66], [-188, -55], [-197, -30], [-215, -35], [-218, -48], [-210, -70], [-212, -95]], 6.6, 3.6, 9, 13, [FRONDOSO]],
  // arboleda del norte
  [[[-240, -500], [-225, -502], [-213, -492], [-205, -515], [-180, -520], [-178, -500], [-186, -464], [-205, -457], [-225, -461]], 8, 4.7, 16, 21, [FRONDOSO, CHOPO]],
  // huertos bajos del sur
  [[[-66, 213], [-50, 206], [-38, 222], [-36, 250], [-38, 268], [-55, 275], [-66, 262], [-80, 250], [-78, 240]], 7, 3, 5, 8, [FRONDOSO, FRUTAL]],
];

/** Sueltos y en hilera: [x, z, radio de copa, especie, altura]. */
const SUELTOS: number[][] = [
  // corral de Colmenas 54: la copa asoma sobre la tapia (foto aérea y Street View; altura estimada)
  [-16.3, -171.7, 2.1, FRONDOSO, 4.6],
  // parque de la plaza, junto a la carretera (los dos se ven como una sola copa)
  [-119.6, -55, 6.2, GRANDE, 15], [-118.8, -45.4, 5.6, GRANDE, 13],
  // atrio de la iglesia: castaño mediano, cedro azul y árbol de copa ancha y baja
  [-44, -1, 3.2, FRONDOSO, 8.6], [-39.2, -0.9, 2.7, CEDRO, 10], [-32.2, -1.7, 3.7, GRANDE, 6.2],
  // jardín de enfrente del atrio
  [-57, 6, 3.4, FRONDOSO, 8], [-51, 12, 3.6, FRONDOSO, 9], [-59, 13.5, 3.8, FRONDOSO, 8], [-65, 16.5, 3, FRONDOSO, 6], [-47.5, 18.5, 3, FRONDOSO, 8], [-54, 20.5, 3.6, FRONDOSO, 7], [-61, 22.5, 3, FRONDOSO, 6], [-72, -3, 3.4, FRONDOSO, 7], [-84, 4, 1.8, FRUTAL, 4], [-62, 46.5, 2.6, FRUTAL, 4], [-54, 52, 3, FRUTAL, 5],
  // pista deportiva: árbol de ramas claras y árbol amarillo
  [-160, -143, 5.8, GRANDE, 9], [-157, -126, 7.4, GRANDE, 12],
  // huerto de la pista
  [-138, -130, 1.4, FRUTAL, 3], [-134.5, -129, 1.3, FRUTAL, 2.8], [-129.5, -129, 1.3, FRUTAL, 2.8], [-138.5, -110, 1.7, FRUTAL, 3.4], [-122.5, -124.8, 1.6, FRUTAL, 3],
  // hilera entre la carretera y el camino de la ermita
  [15.4, 242.5, 3.1, PINO, 7.6], [19, 249, 3.2, PINO, 7.5], [22.4, 256, 3.4, PINO, 8], [26.5, 263, 3.3, PINO, 7.5], [28.5, 270, 4.2, PINO, 8.5], [32.5, 275.5, 3, PINO, 7.5], [37.5, 291, 3, PINO, 9], [41, 299, 3.6, PINO, 8], [46, 298.5, 2.8, PINO, 7.5], [50, 306, 3, PINO, 8], [54, 312, 3.2, PINO, 7.5],
  // conífera de la explanada de la ermita
  [38, 267.5, 2.6, CONIFERA, 8.5],
  // jardín del cruce del cementerio
  [57, 332, 1, CIPRES, 7], [58.5, 337, 2.8, CONIFERA, 5.5], [54.5, 341, 2, CONIFERA, 4.5], [62, 342, 3, CONIFERA, 6], [60.5, 348, 2.8, CONIFERA, 5.5],
  // cementerio: cipreses y coníferas, por dentro y por fuera de la tapia
  [73, 364.5, 2.8, CONIFERA, 10], [71.5, 374.5, 0.6, CIPRES, 8], [84.5, 364.5, 4, CONIFERA, 14], [91, 375, 1.4, CIPRES, 14], [100, 386, 1, CIPRES, 13], [102.6, 386.5, 0.9, CIPRES, 11], [104.2, 368, 1, CIPRES, 15], [107, 366.8, 1.7, CIPRES, 13], [118, 381, 1, CIPRES, 13], [127, 367.5, 3.8, CONIFERA, 12], [125, 383.5, 4.3, CONIFERA, 14], [121.5, 397, 3.4, CONIFERA, 12],
  // cabecera del pueblo, por el norte
  [-9.5, -207.5, 5, GRANDE, 13], [-1, -211, 4.6, FRONDOSO, 9], [4.5, -212, 3, FRONDOSO, 7], [-1.2, -246, 2.4, FRONDOSO, 7], [-55.2, -226.5, 1.9, FRUTAL, 5],
  ...[[-75, -197], [-70, -200], [-66, -196], [-60, -197], [-55, -198], [-46, -201], [-41, -205], [-46, -205], [-44, -211], [-49, -211]].map(([x, z]) => [x, z, 1.4, FRUTAL, 3]),
  // Real, San Pedro y corrales (de fotos de fachada)
  [70.5, -30.7, 3, FRONDOSO, 5], [9.5, -102.7, 1.7, FRUTAL, 4], [11.6, -101.4, 1.5, FRUTAL, 3.6], [6.5, 153.5, 3.4, FRONDOSO, 8],
  // higuera del patio de Carralgarbe 14, tras la tapia de bloque (foto del Catastro), árbol del corral de 1330121 árbol rojizo de la entrada de la nave de Soledad y frutal del seto de la carretera
  [57.2, 13, 1.9, FRUTAL, 4.2], [18.6, -37.5, 3, FRONDOSO, 6], [-16.1, 81.8, 2.2, FRUTAL, 4.5], [-42, 104, 1.3, FRUTAL, 3.6],
  // orilla oeste de la carretera
  [-113, 8, 3, FRONDOSO, 8], [-108, 11, 3.2, FRONDOSO, 9], [-105, 27, 3.6, FRONDOSO, 8], [-98.5, 33, 3.7, FRONDOSO, 9], [-103, 40, 3.6, FRONDOSO, 8], [-94, 40, 3.4, FRONDOSO, 8], [-97, 47, 3.2, FRONDOSO, 7], [-126, 9, 1.4, FRUTAL, 4], [-177, -96, 3.6, FRONDOSO, 7], [-180.5, -103, 2.6, FRONDOSO, 6], [-184, -122, 2.4, FRONDOSO, 5],
  // huertos de poniente
  [-97, 95, 2.4, FRUTAL, 5], [-96, 111, 2.8, FRUTAL, 5], [-124, 102, 1.8, FRUTAL, 4], [-121, 113, 1.8, FRUTAL, 4], [-144, 39, 3.6, FRONDOSO, 6],
  ...[[-219, -125], [-212, -125], [-220, -118], [-213, -117], [-222, -111], [-214.5, -110], [-224, -104], [-216, -104], [-225, -97], [-218, -96]].map(([x, z]) => [x, z, 1.9, FRUTAL, 3.6]),
  // línea del arroyo hacia el sur
  [-174, 98, 3, FRONDOSO, 9], [-168, 104, 3.6, FRONDOSO, 11], [-163, 112, 3.4, FRONDOSO, 10], [-162, 122, 3.6, FRONDOSO, 12], [-155, 131, 4, FRONDOSO, 14], [-152, 139, 3.8, CHOPO, 15], [-164, 155, 4.4, FRONDOSO, 12], [-157, 160, 4.4, FRONDOSO, 12], [-148, 172, 3.8, FRONDOSO, 13], [-144, 180, 3.2, FRONDOSO, 11], [-139, 190, 3.8, FRONDOSO, 12], [-137, 199, 4.2, FRONDOSO, 12],
  [-141, 131, 3.4, CHOPO, 19], [-135, 134, 3.6, CHOPO, 18], [-128, 138, 4, CHOPO, 17],
  [-135, 237, 3.2, FRONDOSO, 12], [-130, 244, 3.4, FRONDOSO, 13], [-123, 251, 3.8, FRONDOSO, 13], [-116, 258, 4, FRONDOSO, 11], [-109, 263, 3.6, FRONDOSO, 9],
  [-95, 248, 5.8, GRANDE, 13], [-88, 263, 4.8, FRONDOSO, 11], [-80, 269, 3.6, FRONDOSO, 8], [-70, 263, 3.6, FRONDOSO, 9], [-73, 279, 3.6, FRONDOSO, 9], [-62, 285, 3.4, FRONDOSO, 8], [-85, 284, 3.8, FRONDOSO, 9], [-97, 290, 4, FRONDOSO, 11], [-105, 286, 3.6, FRONDOSO, 14], [-149, 280, 5, FRONDOSO, 9], [-131, 276, 3.4, FRONDOSO, 6], [-60, 306, 2.6, FRONDOSO, 6],
  [-119, 299, 4, FRONDOSO, 14], [-111, 311, 3.4, FRONDOSO, 9], [-109, 322, 3.8, FRONDOSO, 10], [-113, 333, 3, FRONDOSO, 8], [-96, 366, 2.8, FRONDOSO, 6], [-81, 395, 2.8, FRONDOSO, 10], [-79, 408, 3.6, FRONDOSO, 8], [-73, 425, 2.6, FRONDOSO, 5], [-57, 461, 3.8, FRONDOSO, 11], [-55, 471, 3.4, FRONDOSO, 7], [-20, 545, 4, FRONDOSO, 10], [-18, 558, 4.6, FRONDOSO, 10],
  [-34, 367, 4.6, FRONDOSO, 10], [-26, 379, 4.4, FRONDOSO, 10], [-17, 384, 4.4, FRONDOSO, 9], [-13, 372, 4.2, FRONDOSO, 10], [-4, 365, 4.8, FRONDOSO, 12], [-8, 388, 3.8, FRONDOSO, 8], [-1, 388, 4, FRONDOSO, 8], [-11, 401, 4.6, FRONDOSO, 10], [-19, 410, 4.6, FRONDOSO, 10], [-11, 417, 4, FRONDOSO, 9], [-8, 429, 4.8, FRONDOSO, 9], [-1, 439, 4.8, FRONDOSO, 10], [5, 448, 4.8, FRONDOSO, 10], [12, 441, 4.6, FRONDOSO, 12], [19, 436, 4.6, FRONDOSO, 13],
  [51.5, 463, 4, FRONDOSO, 12], [26, 507, 5.4, FRONDOSO, 10], [32, 524, 5.4, FRONDOSO, 10],
  // norte, línea del arroyo y carretera
  [-203, -298, 5.4, FRONDOSO, 17], [-203, -289, 2.6, FRONDOSO, 6], [-190, -229, 3.6, FRONDOSO, 10], [-203, -191, 3.6, FRONDOSO, 14], [-197, -181, 4, FRONDOSO, 13], [-196, -172, 3.6, FRONDOSO, 12], [-191, -162, 3.6, FRONDOSO, 9],
  [-158, -428, 4.8, FRONDOSO, 9], [-150.5, -422, 4, FRONDOSO, 7], [-127, -401, 4.6, FRONDOSO, 8], [-123, -388, 2.6, FRUTAL, 5], [-99.5, -385, 4, FRONDOSO, 9],
  [-137, -231, 3, FRONDOSO, 6], [-130, -229, 3, FRONDOSO, 6], [-136, -221, 3.2, FRONDOSO, 6], [-129, -218, 3.2, FRONDOSO, 6], [-134, -212, 3, FRONDOSO, 5],
  ...[[-232, -223], [-226, -221], [-220, -224], [-214, -219], [-207, -222], [-226, -214], [-219, -213]].map(([x, z]) => [x, z, 2, FRUTAL, 3.6]),
  // naves del este
  [378, -257, 3.2, FRONDOSO, 5], [399, -243, 3.6, FRONDOSO, 7],
];
/** Plantación joven junto al arroyo: cuatro hileras. */
const HILERAS: [P2, P2, number][] = [[[-127, 191], [-114, 224], 9], [[-119, 188], [-108, 222], 9], [[-116, 183], [-103, 219], 9], [[-108, 183], [-98, 218], 8]];

const poli = (r: P2[]) => r.flat();
export function arboleda(d: Datos): number[][] {
  const casas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const libre = (x: number, z: number, m: number) => !casas.some(({ p, b }) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m && [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].some(([a, c]) => dentro(x + a, z + c, p)));
  // Ningún tronco en la calzada: si el eje de la calle va corrido respecto a la foto, el árbol se aparta hasta la cuneta.
  const aparta = (a: number[]) => { for (let v = 0; v < 3; v++) for (const c of d.calles) { const w = c.ancho / 2 + 0.9; for (let k = 0; k + 3 < c.p.length; k += 3) { const ax = c.p[k], az = c.p[k + 2], ux = c.p[k + 3] - ax, uz = c.p[k + 5] - az, t = Math.max(0, Math.min(1, ((a[0] - ax) * ux + (a[1] - az) * uz) / (ux * ux + uz * uz || 1))), dx = a[0] - ax - ux * t, dz = a[1] - az - uz * t, l = Math.hypot(dx, dz); if (l < w && l > 0.05) { a[0] += (dx / l) * (w - l); a[1] += (dz / l) * (w - l); } } } return a; };
  const out: number[][] = [];
  for (const [a, b, n] of HILERAS) for (let k = 0; k < n; k++) { const t = k / (n - 1), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; out.push([x, z, 1 + 0.3 * ruido(x, z), FRUTAL, 2.2 + 0.7 * ruido(z, x)]); }
  for (const [r, sep, rad, h0, h1, esp] of MASAS) {
    const p = poli(r), b = caja(p); let f = 0;
    for (let z = b.z0 + sep / 2; z < b.z1; z += sep * 0.87, f++) for (let x = b.x0 + (f % 2 ? sep / 2 : 0); x < b.x1; x += sep) {
      const px = x + (ruido(x, z) - 0.5) * sep * 0.55, pz = z + (ruido(z, x) - 0.5) * sep * 0.55;
      if (!dentro(px, pz, p) || [...SUELTOS, ...out].some((q) => Math.hypot(q[0] - px, q[1] - pz) < sep * 0.6)) continue;
      const t = esp[Math.floor(ruido(px, pz) * esp.length)], e = 0.82 + 0.36 * ruido(pz, px);
      out.push([px, pz, rad * e * (t === CHOPO ? 0.62 : 1), t, h0 + (h1 - h0) * ruido(px * 3, pz)]);
    }
  }
  return [...SUELTOS.map((a) => aparta([...a])), ...out.map(aparta).filter(([x, z]) => libre(x, z, 0.8))].map((a) => a.map((v) => Math.round(v * 10) / 10));
}

const LADERA: P2[] = [[26, 242.2], [28.8, 243.5], [32, 245.6], [35.2, 248.1], [36.9, 250.2], [37.6, 252.6], [38.2, 256], [36.6, 257.4], [33.2, 255.8], [29.6, 254.4], [27.2, 251.2], [26, 247.4]];
const NORTE: P2[] = [[22, 226], [32, 225], [36.6, 230], [37.4, 233.2], [28.2, 236.2], [27.8, 240.6], [25.2, 241], [23.6, 236.4], [22.3, 232]];
/** Rodales de hierba alta: contorno y separación. */
const RODALES: [P2[], number][] = [
  [LADERA, 0.85], [NORTE, 0.95],
  [[[-107.2, 60], [-106.8, 68], [-106.1, 75], [-106.2, 79], [-106.5, 83], [-107.0, 87], [-107.5, 91], [-107.7, 95], [-107.5, 102], [-106.9, 106], [-106.5, 110], [-106.0, 114], [-105.5, 118], [-105.3, 122], [-104.2, 130], [-103.5, 136], [-103.1, 140], [-102.1, 143.2], [-101.3, 146.4], [-100.5, 151.2], [-99.2, 152.6], [-100.4, 146], [-101.9, 139], [-102.6, 133], [-103.6, 126], [-104.2, 118], [-105.3, 110], [-106.2, 102], [-106.9, 95], [-106.1, 91], [-105.2, 88], [-105.1, 84], [-104.8, 75], [-105.9, 62]], 1.3], // linde del paso entre los huertos de poniente
  [[[-20.5, -161], [-14, -160], [-4, -158], [-4, -153], [-19, -153]], 1.3], [[[-84, -165], [-74.3, -168], [-72, -168], [-72, -160], [-75.5, -160], [-80, -161], [-84, -161.5]], 1.2],
];
/** Setos y matorral en línea: de, a, separación y talla. */
const SETOS: [P2, P2, number, number][] = [
  [[-143, -123.5], [-124, -125], 1.5, 1.5], [[-141, -117], [-127, -118.5], 1.5, 1.4], // huerto de la pista
  [[-188, 184], [-160, 168], 2.4, 2.3], [[-186, 187], [-160, 172], 2.6, 2], // seto del campo del arroyo
  [[-38, 500], [10, 540], 3, 2.6], [[-40, 508], [-22, 530], 3, 2.3], [[12, 548], [36, 588], 3, 2.5], // arroyo, al sur
  [[-1, 188], [4, 204], 1.7, 1.2], [[4, 205], [10, 223], 1.8, 1.3], [[-7, 173], [-3, 182], 2, 1], [[-1, 173], [0, 180], 2.2, 0.95], // isleta de la carretera
  [[-150, -26], [-131, -30], 2, 1.7], [[-146, -20], [-130, -21], 2.6, 1.3], // huerto junto a la carretera
  [[-155, 57], [-113, 49], 4, 1.2],
  [[-43.4, 98.5], [-38.4, 118.5], 1, 1.55], // seto de la vivienda de la carretera, 42033A00305010 (Street View de 2024)
];
/** Matorral suelto, [x, z, talla]. */
const MATAS: number[][] = [
  [-107, 163, 2.6], [-104, 167, 2.4], [-109, 168, 2.5], [-106, 172, 2.2], [-101, 160, 2], [-78, 226, 2.4], [-74, 230, 2.4], [-80, 232, 2.2], [-72, 236, 2],
  [-66.5, -231, 1.6], [-67, -223, 1.4], [-48, -235.5, 1.5], [-45.7, -225.5, 1.3], [-183, -186, 1.8], [-176, -191, 2], [-172, -183, 1.8], [-168, -194, 1.7],
];
/** Matas puestas a mano, con el formato de `puestos`: [x, z, talla]. Talla mayor que 1, zarza; 0,9, hierba alta. */
export function matasFijas(): number[][] {
  const out = MATAS.map(([x, z, t]) => [x, z, Math.max(1.05, t)]);
  for (const [a, b, sep, t] of SETOS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / sep); for (let k = 0; k <= n; k++) { const f = k / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; out.push([x + (ruido(x, z) - 0.5) * 0.6, z + (ruido(z, x) - 0.5) * 0.6, Math.max(1.05, t * (0.85 + 0.3 * ruido(x, k)))]); } }
  for (const [r, sep] of RODALES) { const p = poli(r), b = caja(p); for (let z = b.z0; z < b.z1; z += sep) for (let x = b.x0; x < b.x1; x += sep) { const px = x + (ruido(x, z) - 0.5) * sep, pz = z + (ruido(z, x) - 0.5) * sep; if (dentro(px, pz, p)) out.push([px, pz, ruido(px, pz) < 0.06 ? 1.05 : 0.9]); } }
  return out;
}
