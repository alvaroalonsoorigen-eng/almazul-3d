/** Ayuntamiento de cerca, como en abril de 2024 (Street View). Posiciones estimadas cruzando dos cámaras con la planta del Catastro; tamaños de lo pequeño, a ojo.
 *  `P` es la fachada de la plaza, con `s` de izquierda a derecha; `C`, el costado de las gradas; `y`, la cota de la acera. */
import { bajante } from './carpinteria';
import { MAT, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { tubo } from './plaza';

const ZOCALO = '#7d6063', NEGRO = '#232224', GRIS = '#9aa0a4';

/** Farola de brazo con cabeza plana. */
export function brazo(d: Malla, P: Pared, s: number, y: number) {
  d.con(MAT.metal, () => { P.caja(d, s - 0.06, s + 0.06, y - 0.12, y + 0.1, 0, 0.05, '#8d9296'); tubo(d, P.en(s, y, 0.04), P.en(s, y + 0.1, 0.95), 0.022, GRIS); P.caja(d, s - 0.12, s + 0.12, y + 0.06, y + 0.15, 0.85, 1.4, '#c3c6c6'); P.caja(d, s - 0.09, s + 0.09, y + 0.045, y + 0.06, 0.9, 1.35, '#f1ecd6'); });
}

/** Cable fino que cuelga entre dos puntos. */
function flojo(d: Malla, a: V3, b: V3, cae: number, r: number, c: string) {
  const n = 12, p = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * cae * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  d.con(MAT.plastico, () => { for (let k = 0; k < n; k++) tubo(d, p(k / n), p((k + 1) / n), r, c, 5); });
}

export function detalleAyto(m: Malla, d: Malla, P: Pared, C: Pared, y: number, al: number) {
  const L = P.L;
  // Macizos del pie del arco: el zócalo engorda, sale hacia la plaza y se abre hacia el suelo.
  m.con(MAT.enfoscado, () => { for (const [s0, s1, s2, g] of [[8.72, 9.42, 9.62, 1], [13.32, 12.62, 12.42, -1]]) {
    const b = -0.5, h = 0.68, e = (s: number, h_: number, v: number) => P.en(s, y + h_, v), F: V3 = [P.nx, 0.12, P.nz], S: V3 = [P.ux * g, 0.25, P.uz * g];
    m.quad(e(s0, b, 0.3), e(s2, b, 0.3), e(s1, h, 0.15), e(s0, h, 0.15), ZOCALO, F);
    m.quad(e(s2, b, 0.3), e(s2, b, -0.42), e(s1, h, -0.42), e(s1, h, 0.15), ZOCALO, S);
    m.quad(e(s0, b, 0), e(s0, b, 0.3), e(s0, h, 0.15), e(s0, h, 0), ZOCALO, [-P.ux * g, 0, -P.uz * g]);
    m.quad(e(s0, h, 0.15), e(s1, h, 0.15), e(s1, h, -0.42), e(s0, h, -0.42), '#8d7073', [0, 1, 0]);
  } });
  // Bajantes negras: junta con Mayor 8, entre las dos ventanas de la izquierda y a la derecha del balcón. Codo hacia fuera al pie.
  for (const s of [0.07, 4.66, 14.95]) { bajante(d, P, s, y + 0.3, y + al - 0.12, '#26262a'); d.con(MAT.plastico, () => tubo(d, P.en(s, y + 0.33, 0.065), P.en(s, y + 0.1, 0.24), 0.047, '#26262a')); }
  brazo(d, P, 2.5, y + 6.6); brazo(d, P, 19.5, y + 6.6);
  // Cable claro y flojo, de la esquina derecha al extremo del balcón, por debajo de la losa
  flojo(d, P.en(L - 0.1, y + 4.35, 0.03), P.en(14.7, y + 3.85, 0.05), 0.22, 0.006, '#cfc8bb');
  // Papelera gris ahusada en su poste, con la pegatina blanca
  d.con(MAT.metal, () => { P.caja(d, 1.77, 1.83, y - 0.4, y + 1.02, 0.36, 0.42, '#3c3f42'); });
  d.con(MAT.plastico, () => { const N = 14, v = (k: number, r: number, h: number) => { const a = (k / N) * 6.2832; return P.en(1.8 + Math.cos(a) * r, y + h, 0.62 + Math.sin(a) * r); }, n = (k: number): V3 => { const a = ((k + 0.5) / N) * 6.2832; return [P.ux * Math.cos(a) + P.nx * Math.sin(a), 0, P.uz * Math.cos(a) + P.nz * Math.sin(a)]; };
    for (let k = 0; k < N; k++) { d.quad(v(k, 0.14, 0.42), v(k + 1, 0.14, 0.42), v(k + 1, 0.2, 0.95), v(k, 0.2, 0.95), '#4b4f53', n(k)); d.quad(v(k, 0.21, 0.95), v(k + 1, 0.21, 0.95), v(k + 1, 0.21, 0.99), v(k, 0.21, 0.99), '#34373a', n(k)); d.tri(v(k, 0.21, 0.99), v(k + 1, 0.21, 0.99), v(k, 0, 0.93), '#17181a', [0, 1, 0]); }
    P.caja(d, 1.72, 1.88, y + 0.62, y + 0.8, 0.79, 0.815, '#ecebe6'); });

  // ---- costado de las gradas ----
  // Cajón de obra que sobresale, con su puerta negra lisa
  m.con(MAT.enfoscado, () => { C.caja(m, 3.1, 4.4, y - 0.6, y + 2.78, 0, 0.42, '#cdb2a5'); C.caja(m, 3.06, 4.44, y + 2.78, y + 2.84, 0, 0.47, '#bfa397'); });
  d.con(MAT.metal, () => { C.caja(d, 3.33, 4.17, y + 1.28, y + 2.66, 0.42, 0.432, '#3a3a3e'); C.caja(d, 3.36, 4.14, y + 1.31, y + 2.63, 0.432, 0.442, '#1f1f22'); C.caja(d, 4.03, 4.07, y + 1.9, y + 2.02, 0.442, 0.46, GRIS); });
  // Zócalo: sube un escalón al llegar a las gradas
  m.con(MAT.enfoscado, () => { C.caja(m, 1.5, 3.1, y + 0.5, y + 1.0, 0, 0.035, ZOCALO); });
  // Mazo con empalme largo, cable fino con dos cajitas, y caja y tubo grises hasta el cajón
  d.con(MAT.plastico, () => { tubo(d, C.en(1.1, y + 3.46, 0.07), C.en(1.85, y + 3.45, 0.07), 0.045, NEGRO); C.caja(d, 2.75, 3.0, y + 3.28, y + 3.62, 0, 0.12, '#a9aba7'); tubo(d, C.en(2.88, y + 3.28, 0.06), C.en(3.4, y + 2.84, 0.12), 0.04, '#a9aba7');
    for (const s of [0.55, 2.05]) C.caja(d, s, s + 0.12, y + 2.93, y + 3.05, 0, 0.06, '#c4c5c0'); });
  flojo(d, C.en(0.02, y + 3.05, 0.02), C.en(3.1, y + 3.0, 0.02), 0.02, 0.008, '#3a3836');
}

/** Pared derecha del pasadizo, tras la vitrina: puerta acristalada con peldaño, cartel, buzón negro, segunda puerta y aplique. El orden es el visto; los sitios, estimados. `s` crece desde el fondo. */
export function paredPasadizo(d: Malla, P: Pared, y: number) {
  const puerta = (a: number, b: number) => { d.con(MAT.metal, () => { for (const [q, r, h0, h1] of [[a, a + 0.07, 0.12, 2.25], [b - 0.07, b, 0.12, 2.25], [a, b, 2.18, 2.25], [a, b, 0.12, 0.3], [a, b, 1.05, 1.12]]) P.caja(d, q, r, y + h0, y + h1, 0, 0.04, '#2c2b2d'); P.caja(d, b - 0.13, b - 0.1, y + 1.02, y + 1.2, 0.04, 0.075, GRIS); }); d.con(MAT.vidrio, () => P.plano(d, a + 0.07, b - 0.07, y + 0.3, y + 2.18, 0.016, '#2a3034')); };
  puerta(1.95, 2.95); puerta(0.12, 1.02); d.con(MAT.hormigon, () => P.caja(d, 1.85, 3.05, y - 0.4, y + 0.12, 0, 0.36, '#a59a8a'));
  d.con(MAT.plastico, () => { P.caja(d, 1.58, 1.79, y + 1.5, y + 1.8, 0, 0.012, '#b3262a'); P.caja(d, 1.61, 1.76, y + 1.6, y + 1.68, 0.012, 0.014, '#eceae4'); P.caja(d, 1.2, 1.48, y + 1.25, y + 1.6, 0, 0.13, NEGRO); P.caja(d, 1.24, 1.44, y + 1.5, y + 1.52, 0.13, 0.134, '#6a6a6c');
    const N = 16, s0 = 3.25, h = y + 3.0, v = (k: number, r: number, z: number) => P.en(s0 + Math.cos((k / N) * 6.2832) * r, h + Math.sin((k / N) * 6.2832) * r, z), n: V3 = [P.nx, 0, P.nz]; for (let k = 0; k < N; k++) { const a = ((k + 0.5) / N) * 6.2832; d.quad(v(k, 0.15, 0), v(k + 1, 0.15, 0), v(k + 1, 0.13, 0.09), v(k, 0.13, 0.09), '#d6d3c9', [P.ux * Math.cos(a), Math.sin(a), P.uz * Math.cos(a)]); d.tri(v(k, 0, 0.12), v(k, 0.13, 0.09), v(k + 1, 0.13, 0.09), '#efece0', n); } });
}
