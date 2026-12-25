/** Centro Social de la Plaza Mayor (Mayor 2), como en abril de 2024: cara del parque con porche, terraza y luminoso, y cara de la plaza con la puerta.
 *  Posiciones: proporción sobre el ancho del Catastro, cruzando tres cámaras de Street View. Alturas: escala con el alero del modelo. */
import { ventanaR, type Hueco } from './carpinteria';
import { azar } from '../datos';
import { MAT, type Malla, type V3 } from './malla';
import type { Pared } from './pared';
import { tubo } from './plaza';
import { barandal, bancoTablas, cable, Cara, farola, GRANATE, HIERRO, letrero, mamposteria, numero, sillaTubo, sillon, type Rect } from './plazadetalle';

export const CREMA_CS = '#f0dfc1', PIEDRA_CS = '#b98f6c';
const PARDO = '#54483d', GRIS = '#aeaca6', LADRILLO = '#a65f45', OCRE = '#e2bd86', REJUNTE = '#bda588';
/** Tonos de la piedra, tomados de la foto. */
const PIEDRAS = ['#b68d6e', '#b48a6a', '#b89071', '#af876a', '#ba9374', '#b58b6d', '#bb9578', '#b18b6f', '#b5876a'];
const PALIDAS = ['#c69e7c', '#bf9471', '#cca785', '#bd8e6d', '#c7a180', '#b88a68'];

const hueco = (C: Cara, a: number, b: number, y0: number, y1: number): Hueco => ({ a: C.P.L - b, b: C.P.L - a, y0: C.g + y0, y1: C.g + y1 });
/** Piedra suelta con su mortero, pieza a pieza (malla cercana). De lejos se ve el paño de `lejos`. */
const muroPiedra = (d: Malla, C: Cara, r: Rect[], w: number, h: number, sem: number, t: string[], hil = false, salva?: [number, number, number]) => r.forEach(([a, b, y0, y1], k) => { mamposteria(d, C, [a, b, y0, y1], w, h, sem + k * 7, t, { hil, salva, junta: REJUNTE, sale: hil ? 0.028 : 0.031, j: hil ? 0.013 : 0.014 }); });

/** Ventana de aluminio pardo de dos hojas, con cajón de persiana gris y vierteaguas. */
function ventanaParda(m: Malla, d: Malla, C: Cara, a: number, b: number, y0: number, y1: number, cortes: Hueco[], sem: number, cajon = 0.24) {
  const h = hueco(C, a, b, y0, y1); cortes.push(h);
  ventanaR(m, d, C.P, h, { carp: PARDO, pared: CREMA_CS, prof: 0.2, sem, metal: true });
  d.con(MAT.plastico, () => { C.caja(d, a - 0.02, b + 0.02, y1 - cajon, y1 + 0.03, -0.12, 0.05, '#6f685d'); C.caja(d, a, b, y1 - cajon - 0.045, y1 - cajon, -0.1, -0.05, '#857d70'); });
  d.con(MAT.metal, () => { const yb = y1 - cajon, ym = y0 + (yb - y0) * 0.62; C.caja(d, a + 0.05, b - 0.05, ym - 0.02, ym + 0.02, -0.185, -0.14, PARDO); C.caja(d, a + (b - a) * 0.53, a + (b - a) * 0.53 + 0.02, y0 + (yb - y0) * 0.45, y0 + (yb - y0) * 0.45 + 0.13, -0.13, -0.1, '#2f2a26'); });
  d.con(MAT.enfoscado, () => { C.caja(d, a - 0.07, b + 0.07, y0 - 0.055, y0 + 0.004, -0.14, 0.06, '#e2bfa0'); });
}

/** Cara del parque: `s` de izquierda (esquina de la tapia) a derecha (esquina de la plaza). */
export function centroSocial(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[]) {
  const C = new Cara(P, g), L = P.L, alto = ale - g, SOF = alto - 0.38, F = 0.15, LOSA = 3.5, T = 3.2;
  const PO0 = 3.6, PO1 = 7.53, TE0 = 4.05, TE1 = 6.97, FO = 1.55, TF = 0.8;
  const cara = (a: V3, b: V3, c: V3, e: V3, col: string, n: V3, M = m) => M.quad(a, b, c, e, col, n), u = C.u, iz: V3 = [-u[0], 0, -u[2]], N = C.n, detras: V3 = [-N[0], 0, -N[2]];
  // ---- porche ----
  cortes.push(hueco(C, PO0, PO1, F, T));
  m.con(MAT.liso, () => {
    C.plano(m, 4.22, PO1, F, T, -FO, OCRE);                                                                             // fondo
    cara(C.p(PO1, F, -FO), C.p(PO1, F, 0), C.p(PO1, T, 0), C.p(PO1, T, -FO), '#d6b07c', iz);                             // costado derecho
    cara(C.p(PO0, F, -0.94), C.p(PO0, F, 0), C.p(PO0, T, 0), C.p(PO0, T, -0.94), '#ecd2a4', u);                          // jamba izquierda, hasta el arranque de la escalera
    cara(C.p(PO0, T, 0), C.p(PO1, T, 0), C.p(PO1, T, -FO), C.p(PO0, T, -FO), '#d9c7a6', [0, -1, 0]);
    // hueco de la escalera, por detrás de la fachada de piedra
    cara(C.p(1.5, F, -0.94), C.p(PO0, F, -0.94), C.p(PO0, T, -0.94), C.p(1.5, T, -0.94), '#cdb287', detras);
    cara(C.p(1.5, F, -2.5), C.p(1.5, F, -0.94), C.p(1.5, T, -0.94), C.p(1.5, T, -2.5), '#c4aa80', u);
    cara(C.p(4.22, F, -2.5), C.p(4.22, F, -FO), C.p(4.22, T, -FO), C.p(4.22, T, -2.5), '#c9a26e', iz);
    cara(C.p(1.5, T, -0.94), C.p(4.22, T, -0.94), C.p(4.22, T, -2.5), C.p(1.5, T, -2.5), '#bfa988', [0, -1, 0]);
  });
  m.con(MAT.hormigon, () => { cara(C.p(1.5, F, 0), C.p(PO1, F, 0), C.p(PO1, F, -2.5), C.p(1.5, F, -2.5), '#b79c86', [0, 1, 0]); C.caja(m, PO0 - 0.12, PO1 + 0.02, -0.6, F, -0.05, 0.2, '#b37d64'); C.caja(m, PO0 - 0.12, PO1 + 0.02, F - 0.012, F + 0.006, -0.05, 0.21, '#bd8a72'); });
  // al fondo se ven el zanquín crema, la piedra y el machón de ladrillo de debajo de la escalera
  { const f = -2.49, ra = (s: number) => 1.86 + ((s - 1.84) * 0.33) / 1.36; d.con(MAT.enfoscado, () => { C.poli(d, [[1.5, ra(1.5)], [4.22, ra(4.22)], [4.22, T], [1.5, T]], f, '#d8bd90'); C.plano(d, 1.5, 4.22, F, T, f - 0.005, '#7a624c'); });
    mamposteria(d, new Cara(Object.assign(Object.create(Object.getPrototypeOf(P)), P, { x: P.x + P.nx * f, z: P.z + P.nz * f }) as Pared, g), [1.5, 2.95, F, 1.84], 0.3, 0.2, 71, ['#8a6a50', '#7d5f49', '#96755a'], { junta: '#86705a' });
    d.con(MAT.enfoscado, () => { for (let k = 0; k < 27; k++) for (const q of k % 2 ? [[0, 0.24]] : [[0, 0.115], [0.125, 0.24]]) C.caja(d, 2.96 + q[0], 2.96 + q[1], F + k * 0.07, F + 0.058 + k * 0.07, f, f + 0.05 + 0.006 * azar(k), ['#8b4f3a', '#7c4431', '#955a43'][k % 3]); }); }
  // dos ventanucos al fondo, con su marco y su vierteaguas
  for (const s of [5.37, 6.47]) { d.con(MAT.vidrio, () => C.plano(d, s - 0.2, s + 0.2, 2.02, 2.5, -FO + 0.006, '#23282b')); d.con(MAT.metal, () => { for (const [a, b, y0, y1] of [[-0.21, -0.165, 2.02, 2.52], [0.165, 0.21, 2.02, 2.52], [-0.21, 0.21, 2.48, 2.52], [-0.21, 0.21, 2.0, 2.045]]) C.caja(d, s + a, s + b, y0, y1, -FO, -FO + 0.02, PARDO); }); d.con(MAT.enfoscado, () => C.caja(d, s - 0.25, s + 0.25, 1.955, 2.0, -FO, -FO + 0.07, '#d4a988')); }
  // cable y casquillo de la luz bajo la losa
  cable(d, new Cara(P, g), [[3.7, T - 0.05], [5.1, T - 0.06], [6.2, T - 0.04], [7.4, T - 0.07]], 3, 0.007, -0.12);
  // sillones rojos, uno suelto a cada lado del banco y seis apilados junto a la escalera; banco de tablas contra el fondo
  { const giro = Math.atan2(-N[0], N[2]), en = (s: number, v: number) => C.p(s, F + 0.006, v); sillon(d, en(4.05, -0.42), giro - 0.75); sillon(d, en(3.95, -1.13), giro - 0.5, 6); sillon(d, en(7.03, -0.62), giro + 0.55); bancoTablas(d, en(5.6, -1.12), giro, 1.9); }
  // ---- terraza ----
  cortes.push(hueco(C, TE0, TE1, LOSA, SOF + 0.02));
  m.con(MAT.enfoscado, () => {
    cara(C.p(TE0, LOSA, -TF), C.p(TE0, LOSA, 0), C.p(TE0, SOF, 0), C.p(TE0, SOF, -TF), CREMA_CS, u); cara(C.p(TE1, LOSA, -TF), C.p(TE1, LOSA, 0), C.p(TE1, SOF, 0), C.p(TE1, SOF, -TF), CREMA_CS, iz);
    cara(C.p(TE0, SOF + 0.02, 0), C.p(TE1, SOF + 0.02, 0), C.p(TE1, SOF + 0.02, -TF), C.p(TE0, SOF + 0.02, -TF), '#b9ab94', [0, -1, 0]);
    C.caja(m, 3.3, 7.66, T, LOSA, 0, 0.42, '#ead9bb');
  });
  m.con(MAT.hormigon, () => cara(C.p(TE0, LOSA + 0.004, 0.42), C.p(TE1, LOSA + 0.004, 0.42), C.p(TE1, LOSA + 0.004, -TF), C.p(TE0, LOSA + 0.004, -TF), '#b8a894', [0, 1, 0]));
  m.con(MAT.vidrio, () => C.plano(m, TE0, TE1, LOSA, SOF + 0.02, -TF + 0.002, '#262421'));
  // goterón, chorretones y desconchón del canto de la losa
  d.con(MAT.enfoscado, () => { C.caja(d, 3.3, 7.66, T - 0.012, T + 0.02, 0.4, 0.426, '#cdbb9c'); for (let k = 0; k < 17; k++) { const s = 3.36 + 4.2 * azar(k * 5 + 2), h = 0.05 + 0.17 * azar(k * 3 + 1); C.plano(d, s, s + 0.02 + 0.05 * azar(k), LOSA - h, LOSA, 0.4215, k % 3 ? '#d9c5a4' : '#c5ae8d'); } C.poli(d, [[7.3, T + 0.02], [7.5, T + 0.05], [7.55, T + 0.2], [7.42, T + 0.24], [7.36, T + 0.14]], 0.4225, '#bfae98'); });
  // cierre: tablero pardo con el extractor, montante de vidrio y tres hojas con cortina oscura
  { const y1 = SOF, ym = SOF - 0.62, z = -TF + 0.004, X = [TE0, 5.02, 6.0, TE1];
    d.con(MAT.metal, () => { for (const s of [TE0, 5.0, 6.42, TE1 - 0.06]) C.caja(d, s, s + 0.06, s === 6.42 ? ym : LOSA, y1, z, z + 0.05, PARDO); C.caja(d, TE0, TE1, ym - 0.04, ym + 0.04, z, z + 0.055, PARDO); C.caja(d, TE0, TE1, y1 - 0.06, y1, z, z + 0.05, PARDO); C.caja(d, TE0, TE1, LOSA, LOSA + 0.07, z, z + 0.05, PARDO); for (const s of [5.7, 6.32]) C.caja(d, s, s + 0.055, LOSA + 0.05, ym, z, z + 0.04, '#463b32'); C.caja(d, 5.63, 5.66, LOSA + 0.95, LOSA + 1.12, z + 0.04, z + 0.07, '#a99f92'); });
    d.con(MAT.madera, () => C.plano(d, TE0 + 0.06, 5.0, ym + 0.04, y1 - 0.06, z + 0.012, '#6d4332'));
    d.con(MAT.vidrio, () => { C.plano(d, 5.06, 6.42, ym + 0.04, y1 - 0.06, z + 0.012, '#8e9aa3'); C.plano(d, 6.48, TE1 - 0.06, ym + 0.04, y1 - 0.06, z + 0.012, '#5f6a72'); });
    const c = 4.53, r = 0.19, y = (ym + y1) / 2; d.con(MAT.plastico, () => { for (let k = 0; k < 20; k++) { const t = (k * Math.PI) / 10, q = t + Math.PI / 10, e = (a: number, R: number, D: number) => C.p(c + Math.cos(a) * R, y + Math.sin(a) * R, z + D); d.tri(e(0, 0, 0.02), e(t, r * 0.85, 0.02), e(q, r * 0.85, 0.02), '#1b1918', N); d.quad(e(t, r * 0.85, 0.045), e(q, r * 0.85, 0.045), e(q, r, 0.03), e(t, r, 0.03), '#3b2c25', N); } for (let k = -2; k <= 2; k++) C.caja(d, c - 0.15, c + 0.15, y + k * 0.055 - 0.006, y + k * 0.055 + 0.006, z + 0.022, z + 0.034, '#4a3b32'); });
    // cortinas: pliegues verticales, abiertas en el centro
    d.con(MAT.tela, () => { for (const [a, b] of [[TE0 + 0.07, 5.0], [5.07, 5.45], [6.02, 6.3], [6.4, TE1 - 0.08]]) { const n = Math.round((b - a) / 0.07); for (let k = 0; k < n; k++) { const w = (b - a) / n, s = a + k * w; d.quad(C.p(s, LOSA + 0.08, z + 0.006), C.p(s + w, LOSA + 0.08, z + 0.02 - 0.014 * (k % 2)), C.p(s + w, ym - 0.05, z + 0.02 - 0.014 * (k % 2)), C.p(s, ym - 0.05, z + 0.006 + 0.014 * (k % 2)), k % 2 ? '#3a332d' : '#4c443b', N); } } });
    void X; }
  // dos apliques redondos, uno en cada costado del entrante
  for (const [s, n, e] of [[TE0, u, 1], [TE1, iz, -1]] as [number, V3, number][]) { const q = (k: number, r: number, o: number): V3 => { const t = (k * Math.PI) / 9; return C.p(s + e * o, 5.55 + Math.sin(t) * r, -0.4 + Math.cos(t) * r); }; d.con(MAT.plastico, () => { for (let k = 0; k < 18; k++) { d.quad(q(k, 0.12, 0), q(k + 1, 0.12, 0), q(k + 1, 0.105, 0.05), q(k, 0.105, 0.05), '#3a3634', n); d.tri(C.p(s + e * 0.06, 5.55, -0.4), q(k, 0.105, 0.05), q(k + 1, 0.105, 0.05), k % 3 ? '#d5cfbf' : '#8c857a', n); } }); }
  { const giro = Math.atan2(-N[0], N[2]); for (const [s, v, r] of [[4.55, -0.42, 2.9], [5.0, -0.36, 3.3], [6.15, -0.4, 3.0], [6.6, -0.3, 2.5]]) sillaTubo(d, C.p(s, LOSA + 0.006, v), giro + r); }
  barandal(d, C, 3.34, 7.62, LOSA, 0.385, 1.04, 0.128);
  // ---- ventana alta y entrepaño crema ----
  ventanaParda(m, d, C, 1.25, 2.15, 3.9, 5.98, cortes, 11, 0.25);
  d.con(MAT.enfoscado, () => { C.caja(d, 1.16, 1.25, 1.72, SOF + 0.1, 0, 0.045, CREMA_CS); C.caja(d, 2.15, 2.24, 1.72, SOF + 0.1, 0, 0.045, CREMA_CS); C.caja(d, 1.25, 2.15, 1.72, 3.85, 0, 0.045, CREMA_CS); C.caja(d, 1.25, 2.15, 5.98, SOF + 0.1, 0, 0.045, CREMA_CS); });
  // ---- piedra ----
  const lejos = (a: number, b: number, y0: number, y1: number) => { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L }; C.plano(m, a, b, y0, y1, 0.008, PIEDRA_CS); m.marco = null; };
  m.con(MAT.piedra, () => { lejos(0, 1.18, -0.4, alto); lejos(2.22, PO0, -0.4, alto); lejos(1.18, 2.22, -0.4, 1.74); lejos(PO1, L, -0.4, T); });
  const OC = 1.68, OY = 1.3, RI_O = 0.34;
  // El óculo se monta por delante de la piedra: fondo, derrame, reja y rosca.
  muroPiedra(d, C, [[0.0, 1.18, 1.75, alto - 0.2], [2.22, PO0, 1.75, T], [2.22, 3.3, T, LOSA], [2.22, PO0, LOSA, alto - 0.2]], 0.255, 0.15, 3, PALIDAS, true);
  muroPiedra(d, C, [[0, PO0, -0.3, 1.75]], 0.265, 0.16, 29, PIEDRAS, true, [OC, OY, RI_O]);
  muroPiedra(d, C, [[PO1, L, -0.3, T]], 0.36, 0.2, 53, PIEDRAS, true);
  d.con(MAT.enfoscado, () => C.caja(d, L - 0.02, L + 0.03, -0.3, T - 0.05, -0.02, 0.03, '#a89c88'));
  // óculo: rosca de ladrillo a sardinel, derrame hondo y reja en cruz
  { const RI = 0.3, RE = 0.46, n = 30, q = (t: number, r: number, z: number) => C.p(OC + Math.cos(t) * r * 0.97, OY + Math.sin(t) * r, z);
    m.con(MAT.liso, () => { for (let k = 0; k < 20; k++) m.tri(C.p(OC, OY, 0.038), q((k * Math.PI) / 10, RI, 0.038), q(((k + 1) * Math.PI) / 10, RI, 0.038), '#33271f', N); });
    d.con(MAT.enfoscado, () => { for (let k = 0; k < n; k++) { const t0 = (k * 2 * Math.PI) / n, t1 = ((k + 1) * 2 * Math.PI) / n, e = 0.018, c = [LADRILLO, '#985338', '#b06a4e', '#9d5a42'][Math.floor(azar(k * 7) * 4)], z = 0.062 + 0.006 * azar(k);
      d.quad(q(t0 + e, RI, z), q(t1 - e, RI, z), q(t1 - e, RE, z), q(t0 + e, RE, z), c, N); d.quad(q(t0, RI, 0.05), q(t1, RI, 0.05), q(t1, RE + 0.01, 0.05), q(t0, RE + 0.01, 0.05), '#a2937e', N); d.quad(q(t0, RE, z), q(t1, RE, z), q(t1, RE + 0.012, 0.012), q(t0, RE + 0.012, 0.012), '#8f7c66', [N[0] + Math.cos(t0) * u[0], Math.sin(t0), N[2] + Math.cos(t0) * u[2]]);
      const mid = (t0 + t1) / 2; d.quad(q(t0, RI, z), q(t1, RI, z), q(t1, RI, 0.04), q(t0, RI, 0.04), '#7d4632', [-Math.cos(mid) * u[0], -Math.sin(mid), -Math.cos(mid) * u[2]]); } });
    d.con(MAT.liso, () => { for (let k = 0; k < 20; k++) d.tri(C.p(OC, OY, 0.042), q((k * Math.PI) / 10, RI, 0.042), q(((k + 1) * Math.PI) / 10, RI, 0.042), '#33271f', N); });
    // sombra del derrame: más clara abajo, donde da la luz
    d.con(MAT.enfoscado, () => { for (let k = 0; k < 20; k++) { const t0 = (k * Math.PI) / 10, t1 = ((k + 1) * Math.PI) / 10; d.quad(q(t0, RI, 0.049), q(t1, RI, 0.049), q(t1, RI - 0.09, 0.049), q(t0, RI - 0.09, 0.049), Math.sin((t0 + t1) / 2) < -0.2 ? '#b08b6c' : '#5d4535', N); } });
    d.con(MAT.metal, () => { for (const a of [-0.1, 0.1]) { const l = Math.sqrt(RI * RI - 0.01); tubo(d, C.p(OC + a, OY - l, 0.058), C.p(OC + a, OY + l, 0.058), 0.008, HIERRO, 6); tubo(d, C.p(OC - l, OY + a, 0.058), C.p(OC + l, OY + a, 0.058), 0.008, HIERRO, 6); } }); }
  // armario de contadores, azulejo PLAZA MAYOR y caja gris con su tubo
  d.con(MAT.plastico, () => { C.caja(d, 0.51, 1.2, 1.32, 2.04, 0, 0.075, '#c9cbc7'); for (const [a, b] of [[0.54, 0.852], [0.858, 1.17]]) { C.caja(d, a, b, 1.35, 2.01, 0.075, 0.084, '#d3d5d1'); for (let k = 0; k < 4; k++) C.plano(d, a + 0.06, b - 0.06, 1.9 + k * 0.022, 1.909 + k * 0.022, 0.0855, '#85888a'); } C.caja(d, 0.865, 0.885, 1.62, 1.7, 0.084, 0.1, '#6d7073');
    C.caja(d, 1.0, 1.24, 3.12, 3.5, 0.03, 0.15, '#cfd0cc'); C.caja(d, 1.02, 1.22, 3.15, 3.47, 0.15, 0.158, '#dadbd7'); tubo(d, C.p(1.12, 3.12, 0.075), C.p(1.12, 2.04, 0.075), 0.022, '#8d8f8d', 8); for (const y of [2.3, 2.85]) C.caja(d, 1.085, 1.155, y, y + 0.025, 0.03, 0.1, '#6f716f');
    C.caja(d, 1.46, 1.88, 2.98, 3.28, 0.045, 0.058, GRANATE); C.plano(d, 1.478, 1.862, 2.998, 3.262, 0.06, '#efece4'); C.caja(d, 1.488, 1.852, 3.008, 3.012, 0.058, 0.0615, '#3e4d8c'); C.caja(d, 1.488, 1.852, 3.248, 3.252, 0.058, 0.0615, '#3e4d8c'); });
  letrero(d, (a, b) => C.p(a, b, 0.0625), N, 'PLAZA', 1.67, 3.155, 0.052, 0.19, '#3b3f5c'); letrero(d, (a, b) => C.p(a, b, 0.0625), N, 'MAYOR', 1.67, 3.045, 0.075, 0.29, '#3b3f5c');
  // parabólica clara, separada de la pared por su brazo
  { const s0 = 3.42, y0 = 5.62, K = 26, v = (k: number, r: number, z: number): V3 => { const a = (k / K) * 6.2832; return C.p(s0 + Math.cos(a) * r * 0.92, y0 + Math.sin(a) * r, z + 0.13 * Math.sin(a) * r - 0.22 * Math.cos(a) * r); }, A: [number, number][] = [[0, 0.3], [0.14, 0.312], [0.27, 0.345], [0.385, 0.395]];
    d.con(MAT.plastico, () => { for (let k = 0; k < K; k++) for (let i = 0; i < 3; i++) { const [r0, z0] = A[i], [r1, z1] = A[i + 1]; for (const e of [1, -1]) d.quad(v(k, r0, z0 - (e < 0 ? 0.008 : 0)), v(k + 1, r0, z0 - (e < 0 ? 0.008 : 0)), v(k + 1, r1, z1), v(k, r1, z1), e > 0 ? '#e6dfcd' : '#b1ac9f', [N[0] * e, 0.15 * e, N[2] * e]); } });
    d.con(MAT.metal, () => { C.caja(d, s0 + 0.2, s0 + 0.34, y0 - 0.22, y0 - 0.02, 0, 0.03, '#8f9291'); tubo(d, C.p(s0 + 0.27, y0 - 0.12, 0.02), C.p(s0 + 0.12, y0 - 0.1, 0.3), 0.022, '#8f9291', 8); tubo(d, C.p(s0, y0 - 0.37, 0.33), C.p(s0 - 0.1, y0 - 0.2, 0.78), 0.011, '#8f9291', 6); }); d.con(MAT.plastico, () => tubo(d, C.p(s0 - 0.1, y0 - 0.2, 0.74), C.p(s0 - 0.12, y0 - 0.15, 0.86), 0.032, '#d8d6cf', 9)); }
  // luminoso en bandera: caja blanca, CENTRO SOCIAL arriba y un anuncio de refresco del que solo se ponen los colores
  { const s = 7.5, w = 0.075, d0 = 0.2, d1 = 1.06, y0 = 4.86, y1 = 6.0; m.con(MAT.plastico, () => C.caja(m, s - w, s + w, y0, y1, d0, d1, '#efeee9')); d.con(MAT.metal, () => { for (const y of [5.02, 5.78]) { C.caja(d, s - 0.02, s + 0.02, y, y + 0.045, 0, d0, '#8e9190'); C.caja(d, s - 0.07, s + 0.07, y - 0.05, y + 0.095, 0, 0.02, '#8e9190'); } for (const e of [1, -1]) for (const y of [y0, 5.7, y1 - 0.02]) C.caja(d, s + e * w - 0.006, s + e * w + 0.006, y, y + 0.02, d0, d1, '#b9bbb8'); });
    for (const e of [1, -1]) { const n: V3 = [u[0] * e, 0, u[2] * e], md = (d0 + d1) / 2, en = (a: number, y: number): V3 => C.p(s + e * (w + 0.008), y, md - e * a); letrero(d, en, n, 'CENTRO', -0.2, 5.81, 0.1, 0.3, '#2b2b2e'); letrero(d, en, n, 'SOCIAL', 0.2, 5.81, 0.1, 0.27, '#2b2b2e');
      d.con(MAT.plastico, () => { const o = (a: number, y: number): V3 => C.p(s + e * (w + 0.0075), y, md - e * a), gajo = (cx: number, cy: number, r: number, c: string, t0: number, t1: number) => { const K = 10; for (let k = 0; k < K; k++) { const a = t0 + ((t1 - t0) * k) / K, b = t0 + ((t1 - t0) * (k + 1)) / K; d.tri(o(cx, cy), o(cx + Math.cos(a) * r, cy + Math.sin(a) * r), o(cx + Math.cos(b) * r, cy + Math.sin(b) * r), c, n); } };
        gajo(0.4, y0 + 0.03, 0.42, '#e2643c', Math.PI / 2, Math.PI); gajo(-0.02, y0 + 0.03, 0.2, '#ea7c4c', 0, Math.PI); for (const [x, y, a, b] of [[-0.02, 5.45, 0.05, 0.13], [0.06, 5.49, 0.045, 0.1], [-0.09, 5.44, 0.04, 0.09]]) d.quad(o(x - a, y), o(x + a, y + 0.02), o(x + a * 0.3, y + b + 0.03), o(x - a * 0.2, y + b), '#ee6f3c', n);
        d.quad(o(-0.34, 5.12), o(0.3, 5.3), o(0.33, 5.46), o(-0.31, 5.28), '#3d55a4', n); }); } }
  farola(d, C, 0.62, 5.62, 1.15, 0.62, -0.35);
  // cables: mazo bajo el alero, bajadas por la piedra y por el entrepaño
  cable(d, C, [[0.1, SOF - 0.06], [1.1, SOF - 0.03], [3.6, SOF - 0.05], [4.0, SOF - 0.02]], 5, 0.012, 0.05); cable(d, C, [[0.1, SOF - 0.1], [2.4, SOF - 0.09], [4.0, SOF - 0.06]], 9, 0.008, 0.055);
  cable(d, C, [[1.08, SOF - 0.05], [1.06, 4.7], [1.1, 3.5]], 13, 0.01, 0.045); cable(d, C, [[1.24, 3.2], [1.3, 3.06], [1.26, 2.86], [1.14, 2.75]], 15, 0.01, 0.06); cable(d, C, [[7.02, SOF - 0.03], [7.6, SOF - 0.1], [L - 0.05, SOF - 0.02]], 19, 0.012, 0.03);
  // alero de hormigón, plano por debajo
  soffito(m, C, -0.62, L + 0.62, alto);
}

/** Bajo del alero: losa de hormigón sin tejas a la vista, con las manchas de la humedad. */
export function soffito(m: Malla, C: Cara, a: number, b: number, alto: number, sale = 0.6) {
  const y = alto - 0.396; m.con(MAT.hormigon, () => m.quad(C.p(a + sale, y, 0), C.p(b - sale, y, 0), C.p(b, y, sale), C.p(a, y, sale), '#a39783', [0, -1, 0])); m.con(MAT.hormigon, () => m.quad(C.p(a, y, sale + 0.012), C.p(b, y, sale + 0.012), C.p(b, y + 0.21, sale + 0.012), C.p(a, y + 0.21, sale + 0.012), '#ab9f8c', C.n));
}

/** Cara de la plaza: `s` de izquierda (esquina del porche) a derecha (Mayor 3). */
export function centroPlaza(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[]) {
  const C = new Cara(P, g), L = P.L, alto = ale - g, Y = 3.12, PU0 = 4.68, PU1 = 5.88, H0 = 0.14, H1 = 2.56, V0 = 6.88, V1 = 8.34, VY0 = 0.97, VY1 = 2.5, FO = 0.46;
  // piso alto: dos ventanas, rótulo y farola
  ventanaParda(m, d, C, 1.55, 2.93, 4.3, 5.62, cortes, 3); ventanaParda(m, d, C, 6.72, 7.92, 4.3, 5.58, cortes, 8);
  d.con(MAT.plastico, () => { C.caja(d, 4.05, 5.6, 4.74, 5.12, 0, 0.035, '#2b2c30'); C.caja(d, 4.068, 5.582, 4.758, 5.102, 0.035, 0.041, '#f1f0eb'); for (const s of [4.1, 5.55]) for (const y of [4.79, 5.07]) C.caja(d, s - 0.008, s + 0.008, y - 0.008, y + 0.008, 0.041, 0.045, '#8b8d8c'); });
  letrero(d, (a, b) => C.p(a, b, 0.0435), C.n, 'CENTRO SOCIAL', 4.825, 4.845, 0.17, 1.34, '#2b2c30');
  farola(d, C, 5.02, 5.36, 1.25, 0.72, 0.75); cable(d, C, [[4.98, alto - 0.42], [4.97, 5.5]], 41, 0.009);
  // puerta: hueco hondo con las jambas grises y la hoja parda acristalada
  cortes.push({ a: L - PU1, b: L - PU0, y0: g + H0, y1: g + H1 });
  const u = C.u, iz: V3 = [-u[0], 0, -u[2]];
  m.con(MAT.enfoscado, () => { m.quad(C.p(PU0, H0, 0), C.p(PU0, H0, -FO), C.p(PU0, H1, -FO), C.p(PU0, H1, 0), '#a3a19b', u); m.quad(C.p(PU1, H0, 0), C.p(PU1, H0, -FO), C.p(PU1, H1, -FO), C.p(PU1, H1, 0), '#a3a19b', iz); m.quad(C.p(PU0, H1, 0), C.p(PU1, H1, 0), C.p(PU1, H1, -FO), C.p(PU0, H1, -FO), '#8f8d87', [0, -1, 0]); });
  m.con(MAT.hormigon, () => { C.caja(m, PU0, PU1, -0.4, H0, -FO, 0.03, '#b4b1a8'); C.caja(m, PU0 + 0.02, PU1 - 0.04, -0.4, H0 - 0.07, 0.03, 0.1, '#a79c8c'); });
  m.con(MAT.vidrio, () => C.plano(m, PU0, PU1, H0, H1, -FO, '#2a2d2e'));
  d.con(MAT.metal, () => { const z = -FO + 0.003, q = '#4b3d32', a = PU0 + 0.004, b = PU1 - 0.004; for (const s of [a, b - 0.06]) C.caja(d, s, s + 0.06, H0, H1, z, z + 0.06, q); C.caja(d, a, b, H1 - 0.06, H1, z, z + 0.06, q); C.caja(d, a, b, H1 - 0.5, H1 - 0.42, z, z + 0.055, q);
    C.caja(d, a + 0.06, b - 0.06, H0 + 0.02, H0 + 0.42, z, z + 0.035, q); C.caja(d, a + 0.14, b - 0.14, H0 + 0.09, H0 + 0.35, z + 0.035, z + 0.042, '#5a4a3e'); for (const s of [a + 0.06, b - 0.15]) C.caja(d, s, s + 0.09, H0 + 0.4, H1 - 0.5, z, z + 0.045, q); C.caja(d, a + 0.06, b - 0.06, H1 - 0.58, H1 - 0.5, z, z + 0.045, q);
    for (let k = 1; k < 6; k++) { const s = a + 0.15 + ((b - a - 0.3) * k) / 6; C.caja(d, s - 0.012, s + 0.012, H0 + 0.42, H1 - 0.58, z + 0.012, z + 0.036, q); } C.caja(d, b - 0.125, b - 0.085, H0 + 0.95, H0 + 1.17, z + 0.045, z + 0.055, '#a39a8d'); tubo(d, C.p(b - 0.105, H0 + 1.1, z + 0.085), C.p(b - 0.25, H0 + 1.1, z + 0.085), 0.01, '#b5aca0', 8); });
  // carteles naranjas pegados por dentro del cristal (sin texto legible en la foto)
  d.con(MAT.plastico, () => { for (let k = 0; k < 3; k++) { const s = PU0 + 0.175 + k * 0.155; C.plano(d, s, s + 0.125, H0 + 1.12, H0 + 1.72, -FO + 0.009, '#d65a33'); C.plano(d, s + 0.02, s + 0.105, H0 + 1.64, H0 + 1.69, -FO + 0.0105, '#e9d9c8'); C.plano(d, s + 0.035, s + 0.06, H0 + 1.18, H0 + 1.6, -FO + 0.0105, '#e58a62'); } });
  // zócalo del zaguán en blanco y humedad de la jamba
  d.con(MAT.enfoscado, () => { d.quad(C.p(PU1 - 0.006, H0, -0.02), C.p(PU1 - 0.006, H0, -FO), C.p(PU1 - 0.006, H0 + 0.09, -FO), C.p(PU1 - 0.006, H0 + 0.09, -0.02), '#e3e0d8', iz); });
  // recercados grises de la puerta y de la ventana, unidos por arriba
  const rec = (a: number, b: number, y0: number, y1: number) => C.caja(d, a, b, y0, y1, 0, 0.042, GRIS);
  d.con(MAT.enfoscado, () => { rec(4.38, PU0, -0.3, H1); rec(PU1, 6.18, -0.3, H1); rec(4.38, 6.18, H1, 3.0); rec(6.2, 6.56, 2.55, 3.0); rec(6.56, V0, 0.79, 3.0); rec(V1, 8.66, 0.79, 3.0); rec(V0, V1, VY1, 3.0); rec(V0, V1, 0.79, VY0);
    C.caja(d, 4.39, 4.72, 2.62, 2.99, 0.042, 0.046, '#e8dfba'); for (const [s, y, w, h] of [[8.5, 2.2, 0.1, 0.16], [8.52, 1.35, 0.09, 0.13], [6.6, 1.9, 0.05, 0.1]]) C.poli(d, [[s, y], [s + w, y + 0.03], [s + w * 0.8, y + h], [s + w * 0.1, y + h * 0.8]], 0.0435, '#c9ab8c'); });
  numero(d, C, 5.27, 2.83, '2', 0.042);
  // ventana de abajo: enrollable de láminas a media altura, hojas pardas y reja de forja con nudos y cenefa
  { const h: Hueco = { a: L - V1, b: L - V0, y0: g + VY0, y1: g + VY1 }; cortes.push(h); ventanaR(m, d, P, h, { carp: PARDO, pared: '#a3a19b', prof: 0.26, sem: 21, metal: true });
    d.con(MAT.madera, () => { for (let k = 0; k < 9; k++) C.caja(d, V0 + 0.03, V1 - 0.03, VY1 - 0.045 * (k + 1), VY1 - 0.045 * k - 0.008, -0.17, -0.155, k % 2 ? '#7a4b33' : '#8a583d'); });
    d.con(MAT.metal, () => { const z = -0.05, n = 10, W = V1 - V0; for (const y of [VY0 + 0.03, VY0 + 0.27, VY1 - 0.05]) C.caja(d, V0, V1, y - 0.008, y + 0.008, z - 0.012, z + 0.012, HIERRO); for (const s of [V0 + 0.01, V1 - 0.025]) C.caja(d, s, s + 0.015, VY0, VY1, z - 0.01, z + 0.01, HIERRO);
      for (let k = 1; k < n; k++) { const s = V0 + (W * k) / n; C.caja(d, s - 0.007, s + 0.007, VY0 + 0.03, VY1, z - 0.007, z + 0.007, HIERRO); for (const y of [VY1 - 0.18, VY0 + 0.62, VY0 + 0.95]) C.caja(d, s - 0.017, s + 0.017, y - 0.022, y + 0.022, z - 0.017, z + 0.017, HIERRO); }
      for (let k = 0; k < n; k++) { const c = V0 + (W * (k + 0.5)) / n, K = 8, r = W / n / 2 - 0.006; for (const [y, e] of [[VY0 + 0.09, 1], [VY0 + 0.2, -1]]) for (let i = 0; i < K; i++) { const t = (i / K) * 6.283, v = ((i + 1) / K) * 6.283; tubo(d, C.p(c + Math.cos(t) * r * 0.9, y + Math.sin(t) * 0.05 * e, z), C.p(c + Math.cos(v) * r * 0.9, y + Math.sin(v) * 0.05 * e, z), 0.006, HIERRO, 4); } } });
    // cuerda clara atada a la reja
    d.con(MAT.tela, () => { tubo(d, C.p(7.08, 2.05, -0.035), C.p(7.55, 1.3, -0.035), 0.006, '#cbbfa6', 5); tubo(d, C.p(7.55, 1.32, -0.03), C.p(7.62, 1.1, -0.03), 0.014, '#ddd3bd', 6); tubo(d, C.p(7.57, 1.28, -0.03), C.p(7.95, 1.25, -0.035), 0.006, '#cbbfa6', 5); }); }
  // caja de registro gris
  d.con(MAT.plastico, () => { C.caja(d, 9.0, 9.32, 2.53, 2.74, 0, 0.05, '#aab0b3'); C.caja(d, 9.015, 9.305, 2.545, 2.725, 0.05, 0.056, '#b7bcbe'); });
  // ---- piedra ----
  const PI: Rect[] = [[0.62, 4.38, -0.3, Y], [6.18, 6.56, -0.3, 2.55], [6.56, 8.66, -0.3, 0.79], [8.66, L, -0.3, Y]];
  m.con(MAT.piedra, () => { m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L }; for (const [a, b, y0, y1] of [[0, 0.62, -0.3, Y] as Rect, ...PI]) C.plano(m, a, b, y0, y1, 0.008, PIEDRA_CS); m.marco = null; });
  muroPiedra(d, C, [[0, 0.62, -0.3, Y]], 0.36, 0.2, 61, PIEDRAS, true);
  muroPiedra(d, C, PI, 0.255, 0.165, 83, PIEDRAS);
  d.con(MAT.enfoscado, () => { C.caja(d, 0, L, Y, Y + 0.05, 0, 0.02, '#d8c5a4'); C.caja(d, 6.18, 8.66, 3.0, Y, 0, 0.03, '#d3c4a8'); C.caja(d, 4.38, 6.18, 3.0, Y, 0, 0.03, '#d3c4a8');
    // esquina rota junto al suelo, ennegrecida por el agua
    C.poli(d, [[0.02, 0], [0.62, 0], [0.55, 0.12], [0.4, 0.1], [0.36, 0.3], [0.24, 0.34], [0.2, 0.16], [0.05, 0.13]], 0.034, '#4a3a2e'); C.poli(d, [[0.22, 0.02], [0.42, 0.03], [0.34, 0.24], [0.25, 0.22]], 0.036, '#241c17');
    // manchas de humedad con óxido bajo el alero
    for (const [a, b, h] of [[1.2, 1.9, 0.07], [2.1, 3.3, 0.06], [6.3, 6.85, 0.13], [7.2, 7.75, 0.1], [8.3, 9.0, 0.12]]) { const q: [number, number][] = [[a, alto - 0.4]]; for (let k = 0; k <= 8; k++) q.push([a + ((b - a) * k) / 8, alto - 0.42 - h * (0.3 + 0.7 * azar(k * 7 + a * 3))]); q.push([b, alto - 0.4]); C.poli(d, q, 0.009, '#b98f6c'); } });
  // bajante crema con su codo, del canalón a la línea de la piedra, y cables
  { const c = '#dccbae', s = 0.12; d.con(MAT.plastico, () => { tubo(d, C.p(s, alto - 0.3, 0.62), C.p(s, alto - 0.5, 0.6), 0.055, '#c3bfb2', 12); tubo(d, C.p(s, alto - 0.5, 0.6), C.p(s, alto - 0.72, 0.075), 0.05, '#c3bfb2', 12); tubo(d, C.p(s, alto - 0.7, 0.075), C.p(s, 3.3, 0.075), 0.05, c, 12); tubo(d, C.p(s, 3.34, 0.075), C.p(s + 0.03, 3.2, 0.2), 0.055, '#9fa3a3', 12); for (const y of [3.55, 4.4, 5.3]) C.caja(d, s - 0.062, s + 0.062, y, y + 0.03, 0, 0.135, '#b7a88c'); }); }
  cable(d, C, [[0.24, alto - 0.42], [0.27, 4.6], [0.25, 3.45], [0.36, 3.24], [1.2, 3.2], [3, 3.17], [5.4, 3.13], [8.6, 3.07], [9.5, 3.02], [L - 0.02, 3.12]], 47, 0.014, 0.035); cable(d, C, [[0.42, alto - 0.42], [0.44, 4.2], [0.42, 3.36], [0.6, 3.25], [2, 3.21], [4.5, 3.18], [7, 3.12], [9.4, 3.07], [L - 0.02, 3.16]], 59, 0.011, 0.055);
  cable(d, C, [[6.15, 3.12], [6.19, 2.9], [6.18, 2.55]], 67, 0.006, 0.045); cable(d, C, [[7.96, 4.27], [8.02, 4.12], [8.8, 4.08], [L - 0.05, 4.05]], 71, 0.007, 0.02);
  d.con(MAT.plastico, () => C.caja(d, 0.36, 0.47, alto - 0.62, alto - 0.46, 0, 0.07, '#4d4a47'));
  soffito(m, C, -0.62, L + 0.62, alto);
}

/** Costado del parque: tapia revocada con albardilla de teja que une el Centro Social con el cobertizo, y junta de la esquina. */
export function tapiaCosta(m: Malla, d: Malla, a: [number, number], b: [number, number], g: number, alto: number, P0: Pared) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = Object.assign(Object.create(Object.getPrototypeOf(P0)), { x: b[0], z: b[1], ux: (a[0] - b[0]) / l, uz: (a[1] - b[1]) / l, L: l }) as Pared; P.nx = P.uz; P.nz = -P.ux; const C = new Cara(P, g);
  m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 3, L: l, g: g + 0.05 }; for (const [z, e] of [[0, 1], [-0.24, -1]]) m.quad(C.p(0, -0.6, z), C.p(l, -0.6, z), C.p(l, alto, z), C.p(0, alto, z), '#e3d6bd', [P.nx * e, 0, P.nz * e]); m.marco = null;
  m.con(MAT.enfoscado, () => C.caja(m, 0, l, alto, alto + 0.05, -0.27, 0.03, '#c9b698'));
  d.con(MAT.barro, () => { const n = Math.round(l / 0.42); for (let k = 0; k < n; k++) { const s0 = (l * k) / n, s1 = (l * (k + 1)) / n - 0.01, h = alto + 0.05 + 0.012 * azar(k * 3), c = ['#c08a68', '#b57d5e', '#caa07f', '#a97458'][Math.floor(azar(k * 7) * 4)]; C.caja(d, s0, s1, h, h + 0.035, -0.29, 0.06, c); } });
}
