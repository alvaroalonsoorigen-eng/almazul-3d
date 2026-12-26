/** Almazul, manzana 12317, segunda parte: remates de costados y traseras vistos en Street View (abril de 2024), en las fotos del Catastro y en la foto aérea del IGN.
 *  Sitios medidos sobre las dos esquinas de cada pared; fondos y tamaños pequeños, estimados. */
import type { Datos } from '../datos';
import { placa } from './carpinteria';
import { alero, type Segmento } from './edificios';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;
/** Pared vista de frente: de la esquina izquierda a la derecha. `S` pasa de metros desde la izquierda a metros de la pared. */
const vista = (izq: P2, der: P2, d = 0) => { const L = Math.hypot(izq[0] - der[0], izq[1] - der[1]), u: P2 = [(izq[0] - der[0]) / L, (izq[1] - der[1]) / L], n: P2 = [u[1], -u[0]]; return { P: new Pared(der[0] + n[0] * d, der[1] + n[1] * d, u[0], u[1], L), S: (s: number) => L - s, L }; };

export function zona9p2(d: Datos, suelo: Suelo, m: Malla, segs: Segmento[]) {
  const pie = (P: Pared, s: number, f = 0.4) => { const [x, , z] = P.en(s, 0, f); return suelo(x, z); };
  const alto = (id: string) => { const e = d.edificios.find((q) => q.id === id); return e ? e.h1 + alero(e) : null; };

  // Castillo 5: placa del número sobre la puerta del portal verde.
  { const P = new Pared(-62.3, -91.9, -0.7232, 0.6906, 9.127), a = P.L - 3.4 + 0.48, b = P.L - 1.35 - 0.42, F = 0.5, g = Math.max(...[P.L - 3.4, P.L - 1.35].map((s) => pie(P, s, F + 0.3))) + 0.17, [x, , z] = P.en(0, 0, F), Q = new Pared(x, z, P.ux, P.uz, P.L);
    placa(m, Q, [{ a, b, y0: g, y1: g + 2.22 }], 5, g); }

  // Zócalo de losas azuladas con junta rosa: caras al norte de Colmenas 32.
  const losas = (izq: P2, der: P2, h: number, ancho: number) => { const { P, S, L } = vista(izq, der), n = Math.max(1, Math.round(L / ancho)); for (let k = 0; k < n; k++) { const a = S((L * (k + 1)) / n), b = S((L * k) / n), y = Math.min(pie(P, a), pie(P, b)), t = pie(P, (a + b) / 2) + h; m.con(MAT.enfoscado, () => P.caja(m, a + 0.018, b - 0.018, y - 0.2, t, 0, 0.022, matiz('#a3aec1', (k * 0.37) % 1, 0.07), false)); }
    // Llaga de mortero gris entre losa y losa, por detrás de ellas.
    for (let k = 0; k < n; k++) { const a = S((L * (k + 1)) / n), b = S((L * k) / n); m.con(MAT.enfoscado, () => P.caja(m, a, b, Math.min(pie(P, a), pie(P, b)) - 0.2, pie(P, (a + b) / 2) + h - 0.006, 0, 0.011, '#8f918f', false)); } };
  losas([-58.2, -174.6], [-62.8, -173.4], 0.85, 0.72); losas([-63.3, -174.9], [-68.6, -172.6], 0.95, 0.85); losas([-62.8, -173.4], [-63.3, -174.9], 0.85, 0.75);
  // Esquinas y faja blancas de la casa alta.
  { const { P, S, L } = vista([-58.2, -174.6], [-62.8, -173.4]), y = alto('1231737WM7013S_part2'); if (y !== null) m.con(MAT.enfoscado, () => { for (const [a, b] of [[0.02, 0.3], [L - 0.24, L - 0.02]]) P.caja(m, S(b), S(a), pie(P, S(a)) + 0.86, y - 0.25, 0, 0.02, '#eceef0', false); const q = pie(P, L / 2) + 3.72; P.caja(m, S(L - 0.24), S(0.3), q, q + 0.09, 0, 0.018, '#eceef0', false); }); }

  // Trasera de 1231702 a Colmenas: hueco cerrado con chapa verde acanalada, jambas de ladrillo hueco a los lados y umbral de cemento.
  { const { P, S } = vista([-52.8, -176], [-58.2, -174.6]), y = pie(P, S(2.9)) + 1.1; m.con(MAT.barro, () => { for (const [a, b] of [[2.17, 2.42], [3.38, 3.63]]) for (let k = 0; k < 9; k++) P.caja(m, S(b) + (k % 2) * 0.05, S(a) - ((k + 1) % 2) * 0.05, y + k * 0.195 + 0.012, y + k * 0.195 + 0.183, 0, 0.018, matiz('#a5705c', (k * 0.61 + a) % 1, 0.14)); });
    m.con(MAT.enfoscado, () => P.caja(m, S(3.55), S(2.25), y - 0.12, y - 0.01, 0, 0.05, '#9b9387'));
    m.con(MAT.metal, () => { P.caja(m, S(3.32), S(2.48), y, y + 1.78, 0, 0.014, '#5d5046'); P.caja(m, S(3.27), S(2.53), y + 0.02, y + 1.72, 0.014, 0.022, '#2a7a4e'); for (let k = 0; k < 10; k++) P.caja(m, S(2.6 + k * 0.074), S(2.565 + k * 0.074), y + 0.03, y + 1.71, 0.022, 0.034, '#2f8656'); }); }

  // Bajante de Colmenas 40, en la esquina del costado.
  { const { P, S } = vista([-36.1, -155.5], [-40.8, -153.8]), y = alto('1231704WM7013S_part3'); if (y !== null) m.con(MAT.plastico, () => P.caja(m, S(0.24), S(0.14), pie(P, S(0.2)) + 0.05, y - 0.15, 0.02, 0.12, '#8d9296')); }

  // Edificio público de la plaza: cuadro blanco de cuatro casillas bajo el ventanuco del costado de ladrillo.
  { const { P, S } = vista([-102.3, -101.3], [-102, -98]), y = pie(P, S(1.8)) + 1.2; m.con(MAT.plastico, () => { P.caja(m, S(2.1), S(1.5), y, y + 0.46, 0, 0.05, '#e9e9e4'); for (let k = 0; k < 4; k++) P.caja(m, S(1.62 + k * 0.12), S(1.56 + k * 0.12), y + 0.26, y + 0.36, 0.05, 0.056, '#3b3d3f'); }); }

  // Castillo 11, trasera: colgadizo bajo de teja pegado a la casa (foto aérea del IGN; el láser da de 2 a 3 m).
  { const { P, S, L } = vista([-55.3, -108.8], [-62.6, -101.2]), a = S(7.4), b = S(1.2), F = 2.1, y0 = Math.min(pie(P, a, F), pie(P, b, F)), g = Math.max(pie(P, a, F), pie(P, b, F)), hi = g + 3.0, lo = g + 2.15, c = '#a5795c';
    const v = (s: number, y: number, f: number): V3 => P.en(s, y, f), n: V3 = [P.nx, 0, P.nz], u: V3 = [P.ux, 0, P.uz], q = (hi - lo) / F, k = Math.hypot(1, q), t: V3 = [(P.nx * q) / k, 1 / k, (P.nz * q) / k], V = 0.18;
    // Frente de adobe visto, con sus hiladas, como las paredes viejas de al lado.
    m.marco = { ox: v(0, 0, F)[0], oz: v(0, 0, F)[2], ux: P.ux, uz: P.uz, tipo: 47, L, g: pie(P, 0, F) + 0.05, g1: pie(P, L, F) + 0.05 }; m.quad(v(a, y0 - 0.4, F), v(b, y0 - 0.4, F), v(b, lo, F), v(a, lo, F), c, n); m.marco = null;
    m.con(MAT.enfoscado, () => { m.quad(v(a, y0 - 0.4, 0), v(a, y0 - 0.4, F), v(a, lo, F), v(a, hi, 0), c, [-u[0], 0, -u[2]]); m.quad(v(b, y0 - 0.4, 0), v(b, y0 - 0.4, F), v(b, lo, F), v(b, hi, 0), c, u); });
    const e = (s: number, f: number, o: number): V3 => v(s, hi - q * f + o, f), A = a - 0.12, B = b + 0.12, G = F + V;
    m.con(MAT.teja, () => m.quad(e(A, 0.01, 0.1), e(B, 0.01, 0.1), e(B, G, 0.1), e(A, G, 0.1), '#a58474', t));
    m.con(MAT.barro, () => { m.quad(e(A, G, 0.01), e(B, G, 0.01), e(B, G, 0.1), e(A, G, 0.1), '#8d6552', n); m.quad(e(A, 0.01, 0.01), e(B, 0.01, 0.01), e(B, G, 0.01), e(A, G, 0.01), '#7a5a48', [-t[0], -t[1], -t[2]]); for (const [s, w] of [[A, -1], [B, 1]]) m.quad(e(s, 0.01, 0.01), e(s, G, 0.01), e(s, G, 0.1), e(s, 0.01, 0.1), '#8d6552', [u[0] * w, 0, u[2] * w]); });
    const l = [v(a, 0, 0), v(a, 0, F), v(b, 0, F), v(b, 0, 0)]; for (let i = 0; i < 3; i++) segs.push([l[i][0], l[i][2], l[i + 1][0], l[i + 1][2]]); }

  // Ventanucos altos sin carpintería del costado de Castillo 11, y marco blanco del ventanuco del edificio público.
  const boca = (P: Pared, a: number, b: number, y0: number, y1: number, borde: string) => { m.con(MAT.enfoscado, () => P.plano(m, a, b, y0, y1, 0.012, '#17130f')); m.con(MAT.enfoscado, () => { const w = 0.05; P.caja(m, a - w, b + w, y1, y1 + w, 0, 0.022, borde); P.caja(m, a - w, b + w, y0 - w, y0, 0, 0.03, borde); P.caja(m, a - w, a, y0, y1, 0, 0.022, borde); P.caja(m, b, b + w, y0, y1, 0, 0.022, borde); }); };
  { const { P, S } = vista([-62.6, -101.2], [-58, -96.1]); for (const [s, h] of [[1.7, 3.3], [3.4, 4.1]]) { const y = pie(P, S(s)) + h; boca(P, S(s + 0.12), S(s - 0.12), y, y + 0.55, '#8f8778'); } }
  { const { P, S } = vista([-102.3, -101.3], [-102, -98]), y = pie(P, S(2)) + 2.1; m.con(MAT.plastico, () => { for (const [a, b, c, e] of [[1.68, 1.76, -0.07, 0.57], [2.24, 2.32, -0.07, 0.57], [1.76, 2.24, -0.07, 0.02], [1.76, 2.24, 0.48, 0.57]]) P.caja(m, S(b), S(a), y + c, y + e, 0, 0.03, '#e6e7e6'); }); }

  // Castillo 17, trasera al solar: boca grande abierta y oscura, cruzada por un madero (Street View, de lejos).
  { const { P, S } = vista([-43.1, -119.7], [-47.4, -115.7]), y = pie(P, S(3.35)) + 1.0; boca(P, S(4.7), S(2.0), y, y + 2.3, '#7a5a45'); m.con(MAT.madera, () => { P.caja(m, S(4.8), S(1.9), y + 1.25, y + 1.4, 0.012, 0.06, '#6a5544'); P.caja(m, S(3.42), S(3.3), y, y + 1.25, 0.012, 0.05, '#5f4b3c'); }); }
}
