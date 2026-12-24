/** Calle las Colmenas 54, medida sobre Street View (abril de 2024): dos cuerpos revocados en rosa, con placas en resalte,
 *  zócalo de baldosa, recercados tostados, persianas blancas, contrafuerte junto a la puerta y bajantes.
 *  Los metros de cada hueco salen de proyectar la foto sobre la fachada: son aproximados. */
import { bajante, placa, recercado, ventanaR, type Hueco } from './carpinteria';
import { MAT, type Malla } from './malla';
import type { Pared } from './pared';

const RESALTE = '#eccdbd', TOSTADO = '#c99478', BALDOSA = '#c78a6c', JUNTA = '#ecd8ca', NEGRO = '#2e2a29', BLANCO = '#eceae6';

/** m: malla general. d: malla de detalle. g: rasante en el centro. */
export function casa54(m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[]) {
  const L = P.L, izquierda = L < 4.9;
  // Las medidas van de izquierda a derecha según se mira desde la calle.
  const H = (a: number, b: number, y0: number, y1: number): Hueco => ({ a: L - b, b: L - a, y0: g + y0, y1: g + y1 });
  const caja = (a: number, b: number, y0: number, y1: number, d0: number, d1: number, c: string) => P.caja(d, L - b, L - a, g + y0, g + y1, d0, d1, c);
  const ventana = (a: number, b: number, y0: number, y1: number, pers = 1) => {
    const h = H(a, b, y0, y1); cortes.push(h);
    recercado(d, P, h, 0.13, TOSTADO, false, 0.03);
    ventanaR(m, d, P, h, { carp: BLANCO, pared: TOSTADO, prof: 0.14, sem: 7 + a * 3 + y0, metal: true, persiana: pers, colorPersiana: '#f0f0ee', alfeizar: TOSTADO });
  };
  /** Zócalo de baldosa con sus juntas, salvando los tramos ocupados. */
  const zocalo = (a: number, b: number, alto: number) => {
    d.con(MAT.enfoscado, () => caja(a, b, -0.9, alto, 0, 0.03, BALDOSA));
    d.con(MAT.liso, () => {
      for (const y of [alto - 0.015, alto / 2]) caja(a, b, y, y + 0.014, 0.03, 0.034, JUNTA);
      for (let s = a + 0.55; s < b - 0.1; s += 0.62) caja(s, s + 0.014, 0, alto, 0.03, 0.034, JUNTA);
    });
  };
  const placas = (r: [number, number, number, number][]) => d.con(MAT.enfoscado, () => { for (const [a, b, y0, y1] of r) caja(a, b, y0, y1, 0, 0.022, RESALTE); });

  if (izquierda) {
    ventana(1.5, 2.17, 3.3, 4.1);
    // Hueco de la puerta: cortina de tiras negra, con la parte baja clara, y cerco blanco.
    const p = H(3.05, 3.99, 0.12, 2.2); cortes.push(p);
    d.con(MAT.enfoscado, () => {
      P.caja(d, p.a - 0.16, p.a, g, p.y1 + 0.16, 0, 0.035, TOSTADO); P.caja(d, p.b, p.b + 0.16, g, p.y1 + 0.16, 0, 0.035, TOSTADO); P.caja(d, p.a, p.b, p.y1, p.y1 + 0.16, 0, 0.035, TOSTADO);
      P.caja(d, p.a - 0.2, p.b + 0.2, g - 0.6, p.y0, 0, 0.1, TOSTADO);
      for (const s of [p.a, p.b]) P.lamina(d, s, p.y0, p.y1, -0.2, 0, BLANCO);
      d.quad(P.en(p.a, p.y1, -0.2), P.en(p.b, p.y1, -0.2), P.en(p.b, p.y1, 0), P.en(p.a, p.y1, 0), BLANCO, [0, -1, 0]);
      d.quad(P.en(p.a, p.y0, -0.2), P.en(p.b, p.y0, -0.2), P.en(p.b, p.y0, 0), P.en(p.a, p.y0, 0), TOSTADO, [0, 1, 0]);
    });
    P.plano(m, p.a, p.b, p.y0, p.y1, -0.2, NEGRO);
    d.con(MAT.tela, () => {
      const n = 22, w = (p.b - p.a) / n;
      for (let i = 0; i < n; i++) {
        const s = p.a + i * w, z = -0.12 + (i % 3) * 0.012;
        P.plano(d, s + 0.004, s + w - 0.004, p.y0 + 0.78, p.y1 - 0.04, z, i % 2 ? '#2b2625' : '#3a3331');
        P.plano(d, s + 0.004, s + w - 0.004, p.y0 + 0.04, p.y0 + 0.78, z, i % 3 === 1 ? '#4b5358' : '#b9cbd6');
      }
    });
    zocalo(0, 2.02, 0.95); zocalo(2.72, 2.88, 0.95); zocalo(4.16, L, 0.85);
    placas([[0.12, 1.2, 2.55, 4.9], [2.5, 4.2, 3.95, 4.9], [2.5, 4.2, 2.65, 3.88], [0.12, 1.95, 1.05, 2.45]]);
    // Contrafuerte: base de piedra, cuerpo tostado con remate y adorno redondo.
    d.con(MAT.piedra, () => caja(1.98, 2.86, -0.9, 0.62, 0, 0.62, '#b8a590'));
    d.con(MAT.enfoscado, () => { caja(1.95, 2.89, 0.62, 0.7, 0, 0.66, TOSTADO); caja(2.05, 2.72, 0.7, 2.35, 0, 0.42, '#cf9b7f'); caja(1.99, 2.78, 2.35, 2.44, 0, 0.5, TOSTADO); });
    d.con(MAT.metal, () => P.arco(d, L - 2.385, 0.3, g + 1.93, g + 2.08, 0.428, '#8d7a6c'));
    d.con(MAT.metal, () => { const c = P.en(L - 2.385, g + 2.05, 0.43); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, b = a + Math.PI / 6, q = (t: number) => P.en(L - 2.385 + Math.cos(t) * 0.15, g + 2.05 + Math.sin(t) * 0.15, 0.43); d.tri(c, q(a), q(b), k % 2 ? '#7f6e62' : '#94816f', [P.nx, 0, P.nz]); } });
    // Contador, caja de conexiones y su tubo; buzón junto a la puerta.
    d.con(MAT.plastico, () => {
      caja(0.86, 1.14, 1.15, 1.52, 0, 0.12, '#6b655c'); caja(0.92, 1.08, 1.26, 1.42, 0.12, 0.128, '#b8b5a8');
      caja(0.72, 0.96, 4.72, 5.02, 0, 0.1, '#c9b7a6'); caja(0.98, 1.02, 1.52, 4.85, 0, 0.04, '#4a4441');
      caja(4.18, 4.34, 1.55, 1.95, 0.0, 0.1, '#33302f');
    });
    placa(d, P, cortes, 54, g);
    bajante(d, P, 0.07, g + 0.05, ale - 0.12, '#3b302d');
  } else {
    ventana(1.36, 2.64, 0.95, 2.05); ventana(1.5, 2.42, 3.4, 4.42); ventana(1.86, 2.24, 5.25, 5.62, 0);
    zocalo(0.03, L, 0.75);
    placas([[0.12, 0.72, 2.5, 4.55], [0.78, 1.32, 2.5, 4.55], [2.6, 4.2, 3.45, 4.55], [0.78, 2.5, 2.5, 3.2], [2.56, 4.2, 2.5, 3.38], [0.12, 1.1, 0.85, 2.4], [2.85, 4.2, 0.85, 2.4]]);
    bajante(d, P, 0.1, g + 0.05, ale - 0.12, '#3b302d');
  }
  // Canalón oscuro a lo largo del alero.
  d.con(MAT.plastico, () => P.caja(d, -0.05, L + 0.05, ale - 0.12, ale - 0.03, 0.42, 0.53, '#3b302d'));
}

/** Cobertizo de Colmenas 48: puerta vieja de tablas rojizas, alzada sobre un poyo de piedra. */
export function cobertizo48(m: Malla, d: Malla, P: Pared, g: number, cortes: Hueco[]) {
  const s = P.L * 0.5, h: Hueco = { a: s - 0.42, b: s + 0.42, y0: g + 0.45, y1: g + 1.55 }; cortes.push(h);
  d.con(MAT.madera, () => {
    P.plano(m, h.a, h.b, h.y0, h.y1, -0.1, '#7a4634');
    for (const t of [h.a, h.b - 0.07, s - 0.035]) P.caja(d, t, t + 0.07, h.y0, h.y1, -0.1, -0.05, '#63382b');
    for (const y of [h.y0, h.y1 - 0.08, (h.y0 + h.y1) / 2]) P.caja(d, h.a, h.b, y, y + 0.08, -0.1, -0.06, '#63382b');
  });
  d.con(MAT.enfoscado, () => { for (const t of [h.a, h.b]) P.lamina(d, t, h.y0, h.y1, -0.1, 0, '#a98d74'); });
  d.con(MAT.piedra, () => P.caja(d, 0.05, P.L - 0.05, g - 0.5, g + 0.4, 0, 0.16, '#a89580'));
}
