/** Zona 4 (manzanas 12307, 13313, 14304 y 14301): lo que se ve en Street View (abril de 2024) y en las fotos del Catastro y el motor general no dibuja.
 *  Planta del Catastro y de la foto aérea; altos estimados con una puerta o con la altura de la cámara. */
import { azar } from '../datos';
import { teja } from './carpinteria';
import { MAT, matiz, type Malla, type V3 } from './malla';
import { Pared } from './pared';

type P2 = [number, number];
type Suelo = (x: number, z: number) => number;

const onda = (x: number) => { const a = Math.floor(x), t = x - a, s = t * t * (3 - 2 * t); return azar(a * 7.31) * (1 - s) + azar((a + 1) * 7.31) * s - 0.5; };

/** Mampostería vista en la parte baja del adobe, con el borde de arriba irregular. `u` va de izquierda a derecha, vista la pared desde fuera. */
function pie(m: Malla, P: Pared, suelo: Suelo, u0: number, u1: number, alto: number, c: string) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 0.25)), antes = m.marco, en = (u: number, y: number): V3 => P.en(P.L - u, y, 0.014), g = (u: number) => { const [x, , z] = P.en(P.L - u, 0, 0.3); return suelo(x, z); };
  m.marco = { ox: P.x, oz: P.z, ux: P.ux, uz: P.uz, tipo: 2, L: P.L, g: g(P.L) + 0.05, g1: g(0) + 0.05 };
  for (let i = 0; i < n; i++) { const a = u0 + ((u1 - u0) * i) / n, b = u0 + ((u1 - u0) * (i + 1)) / n, h = (u: number) => g(u) + alto * (1 + 0.5 * onda(u * 1.7 + P.x) + 0.25 * onda(u * 5.3)); m.quad(en(a, g(a) - 0.3), en(b, g(b) - 0.3), en(b, h(b)), en(a, h(a)), c, [P.nx, 0, P.nz]); }
  m.marco = antes;
}

/** Pajar 1430101: piedra al pie del adobe, portón de tablas de dos hojas y su tejadillo de teja. */
export function zona4(id: string, m: Malla, d: Malla, P: Pared, suelo: Suelo) {
  if (id.startsWith('1430101') && P.L > 1.5) {
    if (id.endsWith('part3') && Math.abs(P.L - 11.5) < 0.2) { pie(d, P, suelo, 3.75, 7.95, 0.75, '#a5806a'); pie(d, P, suelo, 9.05, P.L - 0.02, 0.75, '#a5806a'); }
    else pie(d, P, suelo, 0.02, P.L - 0.02, id.endsWith('part3') ? 1.35 : 0.8, '#a5806a');
  }
  // Nave 1430404: el portón del costado es de chapa verde, distinto del gris de la fachada.
  if (id === '1430404WM7013S_part1' && Math.abs(P.L - 11.36) < 0.2) {
    const Q = new Pared(P.x + P.nx * 0.055, P.z + P.nz * 0.055, P.ux, P.uz, P.L), a = P.L - 10.68, b = P.L - 6.2, md = (a + b) / 2, y = [a, md, b].map((s) => { const [x, , z] = P.en(s, 0, 0.1); return suelo(x, z); }), g = Math.min(...y), t = Math.max(...y) + 3;
    chapa(m, Q, a, md - 0.005, g, t, '#4f8a4a', '#3f7440'); chapa(m, Q, md + 0.005, b, g, t, '#4f8a4a', '#3f7440');
    return;
  }
  if (id !== '1430101WM7013S_part3' || Math.abs(P.L - 11.5) > 0.2) return;
  const u0 = 0.35, u1 = 3.85, en = (u: number, y: number, o: number): V3 => P.en(P.L - u, y, o), en0 = en(2, 0, 0.6), y0 = suelo(en0[0], en0[2]) + 2.85, v = 0.8, c = '#6f5a47';
  // Portón: cerco y dos hojas de tablas grises de arriba abajo.
  m.con(MAT.madera, () => {
    const a = 0.65, b = 3.35, md = (a + b) / 2, g = Math.min(...[a, md, b].map((u) => { const [x, , z] = en(u, 0, 0.1); return suelo(x, z); })) - 0.05, t = y0 - 0.14, S = (u: number) => P.L - u;
    P.caja(m, S(b), S(a), g, t, 0, 0.03, '#4c443c');
    for (const [p, q] of [[a - 0.12, a], [b, b + 0.12]]) P.caja(m, S(q), S(p), g, t + 0.12, 0, 0.07, '#75665a');
    P.caja(m, S(b), S(a), t, t + 0.12, 0, 0.07, '#75665a');
    const n = 18, w = (b - a) / n; for (let i = 0; i < n; i++) { const u = a + i * w, k = i === 8 ? 0.012 : 0.004; P.caja(m, S(u + w - k), S(u + 0.004), g + 0.06 + 0.03 * azar(i * 5.1), t - 0.01, 0.03, 0.052 + 0.006 * azar(i * 3.3), matiz('#8d857b', azar(i * 9.7), 0.13)); }
  });
  m.con(MAT.madera, () => {
    P.caja(m, P.L - u1, P.L - u0, y0 - 0.12, y0 + 0.02, v - 0.2, v - 0.08, c);
    for (let i = 0; i < 6; i++) { const u = u0 + 0.12 + ((u1 - u0 - 0.24) * i) / 5; P.caja(d, P.L - u - 0.045, P.L - u + 0.045, y0 + 0.02, y0 + 0.11, 0, v - 0.02, matiz(c, azar(i * 3.1), 0.12)); }
    // Tablero, de la pared al borde, con caída hacia fuera.
    const a = (u: number, o: number, k = 0): V3 => en(u, y0 + 0.36 - (0.24 * o) / v + k, o);
    m.quad(a(u0, 0), a(u1, 0), a(u1, v), a(u0, v), '#5d4a3a', [0, -1, 0]);
    m.quad(a(u0, 0, 0.03), a(u1, 0, 0.03), a(u1, v, 0.03), a(u0, v, 0.03), '#6b4c3b', [0, 1, 0]);
    m.quad(a(u0, v), a(u1, v), a(u1, v, 0.03), a(u0, v, 0.03), '#5d4a3a', [P.nx, 0, P.nz]);
    for (const [u, g] of [[u0, 1], [u1, -1]]) m.quad(a(u, 0, -0.2), a(u, v, -0.05), a(u, v, 0.03), a(u, 0, 0.03), c, [P.ux * g, 0, P.uz * g]);
  });
  d.con(MAT.barro, () => { for (let u = u0 + 0.08, i = 0; u < u1; u += 0.19, i++) { const e = azar(i * 7.7), y = y0 + 0.4; teja(d, en(u, y - 0.25, v + 0.08 + 0.05 * e), en(u, y + 0.02, 0.01), 0.088, matiz(i % 3 ? '#b98a68' : '#a06a4c', e, 0.14)); } });
}

/** Hoja de chapa acanalada con marco. */
function chapa(m: Malla, P: Pared, a: number, b: number, y0: number, y1: number, c: string, marco: string) {
  m.con(MAT.metal, () => {
    P.caja(m, a, b, y0, y1, -0.02, 0.02, c);
    const n = Math.max(4, Math.round((b - a) / 0.14)), w = (b - a) / n;
    for (const l of [1, -1]) for (let i = 0; i < n; i++) { const s = a + i * w, d0 = l > 0 ? 0.02 : -0.045, d1 = l > 0 ? 0.045 : -0.02; P.caja(m, s + w * 0.3, s + w * 0.75, y0 + 0.05, y1 - 0.05, d0, d1, matiz(c, azar(i * 2.3 + a), 0.05), false); }
    for (const [p, q, u, v] of [[a, a + 0.05, y0, y1], [b - 0.05, b, y0, y1], [a + 0.05, b - 0.05, y0, y0 + 0.05], [a + 0.05, b - 0.05, y1 - 0.05, y1]]) P.caja(m, p, q, u, v, -0.05, 0.05, marco);
  });
}

/** Hoja de malla electrosoldada con marco de tubo y travesaño. */
function hojaMalla(m: Malla, P: Pared, a: number, b: number, y0: number, y1: number) {
  const c = '#8f9698', md = y0 + (y1 - y0) * 0.52, t = 0.022;
  m.con(MAT.metal, () => {
    for (const [p, q, u, v] of [[a, a + 0.05, y0, y1], [b - 0.05, b, y0, y1], [a + 0.05, b - 0.05, y0, y0 + 0.045], [a + 0.05, b - 0.05, md, md + 0.045], [a + 0.05, b - 0.05, y1 - 0.045, y1]]) P.caja(m, p, q, u, v, -t, t, c);
    const n = Math.round((b - a) / 0.14); for (let i = 1; i < n; i++) { const s = a + ((b - a) * i) / n; P.caja(m, s - 0.003, s + 0.003, y0 + 0.045, y1 - 0.045, -0.003, 0.003, '#a0a6a8', false); }
    const k = Math.round((y1 - y0) / 0.16); for (let i = 1; i < k; i++) { const y = y0 + ((y1 - y0) * i) / k; if (Math.abs(y - md - 0.02) > 0.05) P.caja(m, a + 0.05, b - 0.05, y - 0.003, y + 0.003, 0.004, 0.009, '#a0a6a8'); }
  });
}

/** Portones sueltos: el del solar de la calle Real y el del corral 1331304. */
export function sueltos4(suelo: Suelo, m: Malla, segs: number[][]) {
  const pared = (a: P2, b: P2) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([...a, ...b]); return new Pared(b[0], b[1], (a[0] - b[0]) / L, (a[1] - b[1]) / L, L); };
  const alto = (P: Pared) => Math.max(...[0, 0.25, 0.5, 0.75, 1].map((f) => { const [x, , z] = P.en(P.L * f, 0, 0); return suelo(x, z); }));
  const poste = (P: Pared, s: number, h: number, w: number, c: string) => { const [x, , z] = P.en(s, 0, 0), y = suelo(x, z); m.con(MAT.metal, () => P.caja(m, s - w / 2, s + w / 2, y - 0.3, h, -w / 2, w / 2, c)); };
  // Solar: dos hojas de malla de 2,5 m junto a la esquina de la iglesia, tres postes y un tornapunta (Street View).
  { const P = pared([-29.6, -31.5], [-24.6, -31.5]), g = alto(P) + 0.05, h = g + 1.55;
    for (const s of [0, P.L / 2, P.L]) poste(P, s, h + 0.08, 0.09, '#83898b');
    hojaMalla(m, P, 0.06, P.L / 2 - 0.06, g, h); hojaMalla(m, P, P.L / 2 + 0.06, P.L - 0.06, g, h);
    const x = -30.7, y = suelo(x, -31.5); m.con(MAT.metal, () => { for (const o of [0.02, -0.02]) m.quad([x, y - 0.05, -31.5 + o], [x + 0.05, y - 0.05, -31.5 + o], [-29.64, h - 0.2, -31.5 + o], [-29.64, h - 0.27, -31.5 + o], '#83898b', [0, 0, Math.sign(o)]); m.quad([x, y - 0.05, -31.48], [x, y - 0.05, -31.52], [-29.64, h - 0.2, -31.52], [-29.64, h - 0.2, -31.48], '#83898b', [-0.8, 0.6, 0]); }); }
  // Corral 1331304: tres hojas de chapa gris azulada con marco pardo, sin dintel (foto del Catastro).
  { const P = pared([-20.13, -207.1], [-20.42, -203.75]), g = alto(P) + 0.05, h = g + 2.15, w = (P.L - 0.16) / 3;
    for (const s of [0.04, P.L - 0.04]) poste(P, s, h + 0.05, 0.08, '#6b4a3e');
    for (let i = 0; i < 3; i++) chapa(m, P, 0.08 + i * w + 0.006, 0.08 + (i + 1) * w - 0.006, g, h, '#7f97a8', '#6b4a3e'); }
}
