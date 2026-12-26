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
  // (contorno de las aéreas de 2020 y 2023; el láser da 15 a 22 m en la franja oeste y 8 a 15 m dentro)
  [[[-233, -10], [-222, -16], [-212, -34], [-203, -34], [-201, -18], [-190, -14.6], [-190, 85], [-196, 70], [-203, 55], [-207, 40], [-213, 27], [-226, 14], [-232, 0]], 7.4, 4.3, 15, 22, [CHOPO, FRONDOSO, FRONDOSO]],
  [[[-190, -14.6], [-172, -19], [-155, -19], [-149, -10], [-149, 2], [-155, 16], [-160, 28], [-153, 40], [-150, 52], [-155, 68], [-168, 76], [-174, 88], [-189, 88], [-190, 85]], 7.4, 4.3, 8, 15, [CHOPO, FRONDOSO, FRONDOSO]],
  // arroyo al oeste de la nave roja, sin pisar el bancal de frutales
  [[[-203, -140], [-194, -140], [-196, -88], [-168, -78], [-166, -62], [-188, -52], [-197, -36], [-216, -36], [-218, -48], [-212, -70], [-211, -95], [-203.6, -104], [-202, -118]], 6.6, 3.6, 8, 15, [FRONDOSO]],
  // arroyo entre la chopera y el seto: banda seguida de copas
  [[[-189, 88], [-174, 88], [-164, 104], [-157, 120], [-153, 150], [-146, 170], [-136, 200], [-146, 196], [-158, 172], [-172, 160], [-170, 130], [-180, 115]], 7.2, 3.9, 10, 15, [FRONDOSO]],
  // arboleda del norte
  [[[-240, -500], [-225, -502], [-213, -492], [-205, -515], [-180, -520], [-178, -500], [-186, -464], [-205, -457], [-225, -461]], 8, 4.7, 16, 21, [FRONDOSO, CHOPO]],
  // huertos bajos del sur
  [[[-66, 213], [-50, 206], [-47, 219], [-45, 226], [-39, 233], [-36, 250], [-38, 268], [-55, 275], [-66, 262], [-80, 250], [-78, 240]], 7, 3, 5, 8, [FRONDOSO, FRUTAL]],
];

/** Sueltos y en hilera: [x, z, radio de copa, especie, altura]. */
const SUELTOS: number[][] = [
  // castaño de la huerta de la calle Real, 1331703 (Street View de abril de 2024 y foto aérea; altura estimada)
  [61.9, -149.9, 2.3, FRONDOSO, 6.6],
  // corral de Colmenas 54: la copa asoma sobre la tapia (foto aérea y Street View; altura estimada)
  [-16.3, -171.7, 2.1, FRONDOSO, 4.6],
  // parque de la plaza, junto a la carretera (los dos se ven como una sola copa)
  [-124.5, -53.5, 7.2, GRANDE, 15], [-123.6, -45, 6.6, GRANDE, 14],
  // jardín de la casa grande de la plaza, que da a la carretera
  [-106.5, -16.3, 3.8, FRONDOSO, 8],
  // atrio de la iglesia: castaño mediano, cedro azul y árbol de copa ancha y baja
  [-44, -1, 3.2, FRONDOSO, 8.6], [-39.2, -0.9, 2.7, CEDRO, 10], [-32.2, -1.7, 3.7, GRANDE, 6.2],
  // jardín de enfrente del atrio
  [-56.4, 6.4, 3.4, FRONDOSO, 11], [-51, 12, 3.6, FRONDOSO, 9], [-59, 13.5, 4, FRONDOSO, 12], [-66, 15.5, 3.6, FRONDOSO, 12], [-66.5, 9, 3.2, FRONDOSO, 12], [-47.5, 18.5, 3, FRONDOSO, 8], [-54, 20.5, 3.6, FRONDOSO, 7], [-61, 22.5, 3, FRONDOSO, 6], [-62, 46.5, 2.6, FRUTAL, 4], [-54, 52, 3, FRUTAL, 5],
  // pista deportiva: árbol amarillo (el otro que se veía era su sombra)
  [-157, -126, 6.8, GRANDE, 13],
  // huerto de la pista
  [-138, -130, 1.1, FRUTAL, 2], [-134.5, -129, 1, FRUTAL, 1.9], [-129.5, -129, 1, FRUTAL, 1.8], [-138.5, -110, 1.2, FRUTAL, 2], [-122.5, -124.8, 1.1, FRUTAL, 1.9],
  // hilera entre la carretera y el camino de la ermita
  [15.4, 242.5, 3.1, PINO, 7.6], [18, 249.5, 3, PINO, 7.5], [20.5, 256, 3.8, GRANDE, 9], [24.5, 263, 3.2, PINO, 8], [28, 270.5, 3.2, CIPRES, 8.5], [31.5, 277, 2.7, CIPRES, 7.5], [38.5, 294.5, 2.9, CIPRES, 9], [41, 299, 2.9, CIPRES, 8], [45.3, 304.5, 2.7, CIPRES, 7.5], [50.3, 309.5, 2.7, CIPRES, 8], [55, 313.6, 2.7, CIPRES, 7],
  // isleta de la explanada de la ermita: arizónica y pino
  [37.4, 264, 2, CIPRES, 7.5], [39.2, 268, 1.8, PINO, 6.5],
  // jardín del cruce del cementerio
  [57, 332, 1, CIPRES, 7], [58.5, 337, 2.8, CONIFERA, 5.5], [54.5, 341, 2, CONIFERA, 4.5], [62, 342, 3, CONIFERA, 6], [60.5, 348, 2.8, CONIFERA, 5.5],
  // cementerio: cipreses y coníferas, por dentro y por fuera de la tapia
  [73.2, 362.6, 2.8, PINO, 11], [71.5, 375.6, 0.8, CIPRES, 8], [85, 365.6, 3.8, CONIFERA, 14], [91.4, 376.4, 1.3, CIPRES, 14], [100.3, 385.3, 0.9, CIPRES, 13], [102.4, 386.7, 0.6, CIPRES, 11], [104, 367.6, 1, CIPRES, 15], [107.8, 369.7, 1.5, CIPRES, 11], [127.8, 368.9, 3.7, CONIFERA, 12], [125.3, 383.8, 4.3, CONIFERA, 14], [122.2, 397, 3.4, CONIFERA, 12],
  // cabecera del pueblo, por el norte
  [-7, -207.5, 4.5, PINO, 13], [-13, -206.6, 4, PINO, 12], [4.2, -213.6, 2.5, FRONDOSO, 6], [-1.3, -245.9, 2.8, FRONDOSO, 7], [-55.2, -226.5, 2, FRUTAL, 6],
  // huerto de frutales jóvenes de la cabecera (matas separables en la aérea de 2023)
  [0.6, -236.8, 1.2, FRUTAL, 2.8], [4.7, -235.6, 1.2, FRUTAL, 2.8], [8.3, -235.8, 1.2, FRUTAL, 2.7], [2.8, -230.6, 1.2, FRUTAL, 2.8],
  // jardín delante de Colmenas 1231510: el de la izquierda, ancho desde abajo; el de la derecha, de tronco claro (foto del Catastro)
  [-106, -186.2, 2, FRUTAL, 4.4], [-100.6, -187, 1.9, FRONDOSO, 4],
  ...[[-75, -197], [-70, -200], [-66, -196], [-60, -197], [-55, -198], [-46, -201], [-41, -205], [-46, -205], [-44, -211], [-49, -211]].map(([x, z]) => [x, z, 1.4, FRUTAL, 3]),
  // Real, San Pedro y corrales (de fotos de fachada)
  [68.6, -33.8, 3.2, FRONDOSO, 6], [9.2, -97.2, 3.2, FRUTAL, 5], [6.5, 153.5, 3.4, FRONDOSO, 8],
  // higuera del patio de Carralgarbe 14, tras la tapia de bloque (foto del Catastro), árbol del corral de 1330121 árbol rojizo de la entrada de la nave de Soledad y frutal del seto de la carretera
  [57.2, 13, 1.9, FRUTAL, 4.2], [19, -38.7, 3.4, FRONDOSO, 6], [-16.1, 83.3, 1.9, FRUTAL, 4.5],
  // corral de detrás de la nave de Castillo 42
  [93.2, -134.6, 1.8, FRONDOSO, 4], [88, -130, 2.2, FRONDOSO, 3.5], [94, -126.2, 1.8, FRONDOSO, 3.5],
  [-42, 104, 1.3, FRUTAL, 3.6],
  // orilla oeste de la carretera
  [-109.4, 13.6, 4.7, FRONDOSO, 15], [-105, 27, 3.6, FRONDOSO, 8], [-98.5, 33, 3.7, FRONDOSO, 9], [-103, 40, 3.6, FRONDOSO, 8], [-94, 40, 3.4, FRONDOSO, 8], [-97, 47, 3.2, FRONDOSO, 7], [-126, 9, 1.4, FRUTAL, 4], [-177, -96, 3.6, FRONDOSO, 7], [-180.5, -103, 2.6, FRONDOSO, 6], [-193, -103.5, 3, FRONDOSO, 8], [-186.8, -103.8, 2.7, FRONDOSO, 8], [-196.5, -136.5, 3.3, FRONDOSO, 11],
  // huertos de poniente
  [-94, 97, 2.4, FRUTAL, 4.5], [-94.4, 113, 2.7, FRUTAL, 5.5], [-121, 113, 1.8, FRUTAL, 4], [-145.5, 45.5, 4, FRONDOSO, 7],
  // frutales junto al arroyo, en tierra limpia (aérea de 2020)
  [-142.5, 102.5, 1.3, FRUTAL, 2.8], [-137.8, 102.5, 1.3, FRUTAL, 2.7], [-139, 107.5, 1.3, FRUTAL, 2.8], [-133, 112.8, 1.3, FRUTAL, 2.9], [-137, 121.8, 1.3, FRUTAL, 2.7], [-131.5, 122.6, 1.3, FRUTAL, 2.8],
  ...[[-219, -125], [-212, -125], [-220, -118], [-213, -117], [-222, -111], [-214.5, -110], [-224, -104], [-216, -104], [-225, -97], [-218, -96]].map(([x, z]) => [x, z, 1.9, FRUTAL, 3.6]),
  // línea del arroyo hacia el sur
  [-174, 98, 3, FRONDOSO, 9], [-168, 104, 3.6, FRONDOSO, 11], [-163, 112, 3.4, FRONDOSO, 10], [-162, 122, 3.6, FRONDOSO, 12], [-161.5, 133, 3.8, FRONDOSO, 13], [-160, 142, 4, FRONDOSO, 13], [-186, 83, 3.6, FRONDOSO, 14], [-180, 81, 3.4, FRONDOSO, 14], [-180.5, 101, 4, FRONDOSO, 15], [-177.5, 109, 3.8, FRONDOSO, 14],
  // claro que quedaba entre los dos bosquetes
  [-213, -29, 3.8, FRONDOSO, 14], [-211.5, -22, 3.8, FRONDOSO, 15], [-205.5, -23.5, 3.6, FRONDOSO, 15], [-164, 155, 4.4, FRONDOSO, 12], [-157, 160, 4.4, FRONDOSO, 12], [-148, 172, 3.8, FRONDOSO, 13], [-144, 180, 3.2, FRONDOSO, 11], [-139, 190, 3.8, FRONDOSO, 12], [-137, 199, 4.2, FRONDOSO, 12],
  [-141, 131, 3.4, CHOPO, 19], [-135, 134, 3.6, CHOPO, 18], [-128, 138, 4, CHOPO, 21], [-122.8, 140.5, 3.8, FRONDOSO, 18],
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
  [381, -258, 2.8, FRONDOSO, 5], [400.8, -243.4, 3, FRONDOSO, 7],
];
/** Plantación joven junto al arroyo: cuatro hileras. */
const HILERAS: [P2, P2, number][] = [[[-127, 191], [-114, 224], 9], [[-119, 188], [-108, 222], 9], [[-116, 183], [-103, 219], 9], [[-108, 183], [-98, 218], 8]];

const poli = (r: P2[]) => r.flat();
export function arboleda(d: Datos): number[][] {
  const casas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const libre = (x: number, z: number, m: number) => !casas.some(({ p, b }) => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m && [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m], [m / 2, 0], [-m / 2, 0], [0, m / 2], [0, -m / 2], [m / 2, m / 2], [-m / 2, m / 2], [m / 2, -m / 2], [-m / 2, -m / 2]].some(([a, c]) => dentro(x + a, z + c, p)));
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
  return [...SUELTOS.map((a) => aparta([...a])), ...out.map(aparta).filter(([x, z]) => libre(x, z, 2))].map((a) => a.map((v) => Math.round(v * 10) / 10));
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
  // solar de San Pedro, 1330517: hierba alta y zarzas junto a la hiedra (Street View, abril de 2024)
  [73.85, 375.8, 1.1], [74, 375, 1.05], [48.6, -67.2, 1.5], [49.6, -69, 1.6], [51.4, -70.4, 1.5], [53.6, -70.6, 1.3], [48.2, -64.6, 0.9], [49.4, -65.8, 0.9], [51, -66.6, 0.9], [52.4, -64.8, 0.9], [50.4, -63.4, 0.9], [53.6, -66.8, 0.9], [54.6, -64.4, 0.9], [51.6, -68.4, 0.9], [54.6, -61.6, 0.9], [49.2, -61.8, 0.9],
  [-107, 163, 2.6], [-104, 167, 2.4], [-109, 168, 2.5], [-106, 172, 2.2], [-101, 160, 2], [-78, 226, 2.4], [-74, 230, 2.4], [-80, 232, 2.2], [-72, 236, 2],
  [-115.6, -62.2, 0.9], [-114.4, -61.8, 0.9], [-113.2, -61.9, 0.9], [-112.3, -61.5, 0.9], [-111.6, -62, 0.9], // hierba seca al pie de la pared, junto al Centro Social (aérea de 2020)
  [-75.8, 0.6, 2.4], // mata grande del corral que antes salía como árbol
  [-108.6, -186, 1.1], [-104, -187.3, 1.05], [-98, -188, 1.1], // macizo del jardín de 1231510
  [-66.5, -231, 1.6], [-67, -223, 1.4], [-48, -235.5, 1.5], [-45.7, -225.5, 1.3], [-183, -186, 1.8], [-176, -191, 2], [-172, -183, 1.8], [-168, -194, 1.7],
];
/** Zarzal y maleza a rodales: contorno, separación, talla mínima y máxima. Orillas del arroyo y corros vistos en las aéreas de 2020 y 2023. */
const ZARZALES: [P2[], number, number, number][] = [
  [[[-138, -16], [-119, -17], [-112, -6], [-114, 1], [-136, 1]], 2.4, 1.1, 2], // junto a la carretera
  [[[-92, 62], [-85, 62], [-82, 80], [-82, 95], [-91, 97], [-90, 80]], 2.4, 2.4, 3.4], // entre los huertos y la carretera
  [[[-68, 45.5], [-58, 47.8], [-47, 47.8], [-45, 55], [-59, 60]], 4.2, 1.1, 1.7], // solar vallado
  [[[-0.6, -245.9], [11.2, -237.9], [10.4, -236.7], [-1.2, -243.9]], 1.1, 1.5, 2.1], // seto del camino de la cabecera
  [[[-111, 21], [-103, 21], [-92, 40], [-93, 52], [-110, 50]], 3.6, 1.1, 1.9], // orilla oeste de la carretera
  [[[-233, -10], [-222, -16], [-212, -34], [-203, -34], [-201, -18], [-172, -19], [-155, -19], [-149, -10], [-149, 2], [-155, 16], [-160, 28], [-153, 40], [-150, 52], [-155, 68], [-168, 76], [-174, 88], [-189, 88], [-196, 70], [-203, 55], [-207, 40], [-213, 27], [-226, 14]], 6, 1.1, 2.2], // chopera
  [[[-203, -138], [-195, -138], [-196, -88], [-168, -78], [-166, -62], [-188, -52], [-197, -36], [-216, -36], [-218, -48], [-212, -70], [-204, -104]], 5.5, 1.1, 2.1], // arroyo al norte
  [[[-189, 88], [-174, 88], [-164, 104], [-157, 120], [-153, 150], [-146, 170], [-136, 200], [-146, 196], [-158, 172], [-172, 160], [-170, 130], [-180, 115]], 5.5, 1.1, 2.1], // arroyo al sur
];
/** Matas puestas a mano, con el formato de `puestos`: [x, z, talla]. Talla mayor que 1, zarza; 0,9, hierba alta. */
export function matasFijas(): number[][] {
  const out = MATAS.map(([x, z, t]) => [x, z, t < 1 ? t : Math.max(1.05, t)]);
  for (const [a, b, sep, t] of SETOS) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / sep); for (let k = 0; k <= n; k++) { const f = k / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; out.push([x + (ruido(x, z) - 0.5) * 0.6, z + (ruido(z, x) - 0.5) * 0.6, Math.max(1.05, t * (0.85 + 0.3 * ruido(x, k)))]); } }
  for (const [r, sep, t0, t1] of ZARZALES) { const p = poli(r), b = caja(p); for (let z = b.z0; z < b.z1; z += sep) for (let x = b.x0; x < b.x1; x += sep) { const px = x + (ruido(x, z + 3) - 0.5) * sep, pz = z + (ruido(z + 5, x) - 0.5) * sep; if (dentro(px, pz, p) && ruido(px, pz) < 0.85) out.push([px, pz, t0 + (t1 - t0) * ruido(pz, px)]); } }
  for (const [r, sep] of RODALES) { const p = poli(r), b = caja(p); for (let z = b.z0; z < b.z1; z += sep) for (let x = b.x0; x < b.x1; x += sep) { const px = x + (ruido(x, z) - 0.5) * sep, pz = z + (ruido(z, x) - 0.5) * sep; if (dentro(px, pz, p)) out.push([px, pz, ruido(px, pz) < 0.06 ? 1.05 : 0.9]); } }
  return out;
}
