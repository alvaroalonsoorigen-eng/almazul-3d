/** Centro Social, cara de la esquina: porche abierto con terraza encima, machones de piedra y luminoso.
 *  Medido sobre Street View (abril de 2024); posiciones aproximadas. */
import { bajante, ventanaR, type Hueco } from './carpinteria';
import { MAT, type Malla } from './malla';
import type { Pared } from './pared';

const PIEDRA = '#b08a68', CREMA = '#ece2bf', OCRE = '#dcc489', NEGRO = '#232326', LADRILLO = '#a35f45';

export function centroSocial(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[]) {
  const L = P.L, H = (a: number, b: number, y0: number, y1: number): Hueco => ({ a: L - b, b: L - a, y0: g + y0, y1: g + y1 });
  const alto = ale - g, caja = (a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) => P.caja(d, L - b, L - a, g + y0, g + y1, d0, d1, c);
  /** Hueco profundo: fondo, costados, techo y suelo. */
  const cueva = (h: Hueco, f: number, fondo: string, lado: string) => d.con(MAT.enfoscado, () => {
    P.plano(d, h.a, h.b, h.y0, h.y1, -f, fondo);
    for (const s of [h.a, h.b]) P.lamina(d, s, h.y0, h.y1, -f, 0, lado);
    d.quad(P.en(h.a, h.y1, -f), P.en(h.b, h.y1, -f), P.en(h.b, h.y1, 0), P.en(h.a, h.y1, 0), lado, [0, -1, 0]);
    d.quad(P.en(h.a, h.y0, -f), P.en(h.b, h.y0, -f), P.en(h.b, h.y0, 0), P.en(h.a, h.y0, 0), '#b9ab95', [0, 1, 0]);
  });
  const SUELO = 3.2, techo = Math.min(alto - 0.35, 6.2);
  // porche de la planta baja, con el arranque de la escalera y un ventanuco
  const bajo = H(3.75, 7.3, 0.16, 2.95); cortes.push(bajo); cueva(bajo, 2.2, OCRE, OCRE);
  d.con(MAT.enfoscado, () => { caja(3.75, 7.3, -0.6, 0.16, 0, 0.12, '#a98f7a'); });
  P.plano(d, L - 6.9, L - 6.45, g + 1.75, g + 2.3, -2.18, NEGRO);
  d.con(MAT.piedra, () => { for (let k = 0; k < 6; k++) caja(3.8 + k * 0.26, 5.4, 0.16 + k * 0.2, 0.36 + k * 0.2, -2.2, -1.25, LADRILLO); });
  // terraza de la planta alta, con la cristalera oscura al fondo
  const sube = H(3.3, 7.2, SUELO, techo); cortes.push(sube); cueva(sube, 1.5, CREMA, CREMA);
  P.plano(d, L - 6.8, L - 4.65, g + SUELO, g + techo - 0.12, -1.47, '#33363a');
  d.con(MAT.metal, () => { for (const s of [4.65, 5.35, 6.05, 6.72]) caja(s, s + 0.08, SUELO, techo - 0.12, -1.47, -1.42, NEGRO); caja(4.65, 6.8, SUELO + 2.05, SUELO + 2.12, -1.47, -1.42, NEGRO); });
  d.con(MAT.enfoscado, () => caja(3.0, 7.3, SUELO - 0.25, SUELO, 0, 0.5, CREMA));
  d.con(MAT.metal, () => {
    for (const y of [0.1, 0.98]) caja(3.03, 7.27, SUELO + y, SUELO + y + 0.035, 0.44, 0.475, NEGRO);
    for (let s = 3.05; s < 7.27; s += 0.13) caja(s, s + 0.016, SUELO, SUELO + 1, 0.45, 0.466, NEGRO);
    for (const s of [3.03, 7.25]) for (const y of [0.1, 0.98]) caja(s, s + 0.02, SUELO + y, SUELO + y + 0.035, 0, 0.46, NEGRO);
  });
  // ventana alta estrecha, entrepaño crema y machones de piedra
  const v = H(1.1, 1.98, 3.7, 5.35); cortes.push(v);
  ventanaR(m, d, P, v, { carp: NEGRO, pared: CREMA, prof: 0.16, sem: 11, metal: true, persiana: 0.12, colorPersiana: '#3a3a3c', alfeizar: CREMA });
  const paño = (a: number, b: number, y0: number, y1: number) => P.plano(d, L - b, L - a, g + y0, g + y1, 0.02, PIEDRA);
  d.con(MAT.piedra, () => { paño(0, 1.02, SUELO - 0.2, alto); paño(2.06, 3.0, SUELO, alto); });
  d.con(MAT.enfoscado, () => { caja(1.02, 2.06, 1.75, 3.7, 0, 0.025, CREMA); caja(1.02, 2.06, 5.35, alto - 0.05, 0, 0.022, CREMA); caja(7.3, L, 0.2, 2.95, 0, 0.02, OCRE); });
  // óculo de ladrillo, cuadro eléctrico, placa de la plaza y antena
  const disco = (s: number, y: number, r0: number, r: number, z: number, c: string) => { for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12, b = a + Math.PI / 12, q = (t: number, e: number) => P.en(L - s + Math.cos(t) * e, g + y + Math.sin(t) * e, z); if (r0) d.quad(q(a, r0), q(b, r0), q(b, r), q(a, r), k % 2 ? c : '#91523b', [P.nx, 0, P.nz]); else d.tri(q(a, 0), q(a, r), q(b, r), c, [P.nx, 0, P.nz]); } };
  d.con(MAT.enfoscado, () => { disco(1.5, 1.2, 0, 0.27, 0.03, '#5a4a40'); disco(1.5, 1.2, 0.27, 0.42, 0.04, LADRILLO); });
  d.con(MAT.plastico, () => {
    caja(0.42, 0.95, 1.3, 1.95, 0, 0.06, '#aab0b0'); caja(1.35, 1.72, 2.85, 3.1, 0.025, 0.04, '#33407a'); caja(1.38, 1.69, 2.88, 3.07, 0.04, 0.045, '#efeee8');
    disco(2.75, 5.45, 0, 0.36, 0.3, '#d9d8d2'); caja(2.7, 2.8, 5.4, 5.5, 0, 0.3, '#8d9296');
  });
  // luminoso de esquina, sin marca
  d.con(MAT.plastico, () => { caja(7.35, 7.5, SUELO + 1.75, SUELO + 2.95, 0.12, 0.95, '#f2f1ec'); });
  bajante(d, P, 0.12, g + 3, ale - 0.1, '#d8d2bd');
}
