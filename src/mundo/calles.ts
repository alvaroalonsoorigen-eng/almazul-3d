import { Color, ShapeUtils, Vector2 } from 'three';
import { alturaFirme as alturaSuelo, alturaTerreno, azar, caja, dentro, pares, type Calle, type Datos } from '../datos';
import { LUGARES } from '../entrada';
import { PUEBLO } from '../pueblo';
import { faldon } from './bordes';
import { enPlaza } from './mapaplaza';
import { enRejilla, Lamina, limpia, plano } from './lamina';
import { ATRIO, esMonumento } from './monumentos';
import { orillaEn } from './parcelas';
import { PATIO } from './propio';
import { enCabezal, fina } from './remates';
import { Malla, MAT, matiz, type V3 } from './malla';

function firme(c: Calle): { color: string; sobre: number; mat: number } {
  const n = c.nombre ?? '', f = PUEBLO.firmes.find(([r]) => r.test(n));
  if (c.id < 0 && c.firme === 'concrete') return { color: '#95846f', sobre: 0.13, mat: MAT.hormigon };
  if (f) return { ...f[1], mat: MAT[f[1].mat] };
  if (c.firme === 'asphalt' || c.tipo === 'primary' || c.tipo === 'tertiary') return { color: '#6f6760', sobre: 0.15, mat: MAT.asfalto };
  if (c.tipo === 'residential' || c.tipo === 'living_street' || c.tipo === 'pedestrian' || c.tipo === 'unclassified') return { color: '#a4917a', sobre: 0.13, mat: MAT.hormigon };
  if (c.tipo === 'service') return { color: '#95846f', sobre: 0.11, mat: MAT.hormigon };
  return { color: '#bfa780', sobre: 0.09, mat: MAT.tierra };
}

/** Suelo de las calles del casco: piezas que encajan sin solaparse, cortadas por las parcelas del Catastro (scripts/firmes.json). */
export type PiezaFirme = { mat: 'asfalto' | 'hormigon' | 'tierra' | 'adoquin'; color: string; p: number[]; h: number[][] };
export const COTA_FIRME = 0.17;
const FINO = 20;
type P2 = [number, number];
const CAJAS = new WeakMap<Datos, { f: PiezaFirme; b: ReturnType<typeof caja> }[]>();
/** Pieza de firme que hay en un punto, si la hay. */
export function firmeEn(d: Datos, x: number, z: number): PiezaFirme | null {
  let l = CAJAS.get(d); if (!l) CAJAS.set(d, l = (d.firmes ?? []).map((f) => ({ f, b: caja(f.p) })));
  return l.find(({ f, b }) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && dentro(x, z, f.p) && !f.h.some((h) => dentro(x, z, h)))?.f ?? null;
}
/** Recorta un polígono por el semiplano a·x + b·z <= c. */
export function corta(q: P2[], a: number, b: number, c: number): P2[] {
  const o: P2[] = [], f = (p: P2) => c - a * p[0] - b * p[1];
  q.forEach((p, k) => { const n = q[(k + 1) % q.length], fp = f(p), fn = f(n); if (fp >= 0) o.push(p); if (fp * fn < 0) { const t = fp / (fp - fn); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } });
  return o;
}
/** Cubre un contorno con triángulos cortados por los mismos planos que el terreno: apoya entero, sin hundirse ni flotar. */
export function manto(m: Malla, d: Datos, p: number[], huecos: number[][], sobre: number, color: Parameters<Malla['tri']>[3], paso = d.casco.paso, alto = (x: number, z: number) => alturaSuelo(d, x, z)) {
  const { x0, z0 } = d.casco, r = pares(p), hs = huecos.map(pares), todos = [...r, ...hs.flat()], V = (q: P2[]) => q.map((v) => new Vector2(...v));
  for (const t of ShapeUtils.triangulateShape(V(r), hs.map(V))) {
    const T = t.map((i) => todos[i]), b = caja(T.flat());
    // Donde el terreno lleva malla fina (la zanja del cabezal), el manto se parte igual de menudo.
    const cuadro = (X: number, Z: number, paso: number) => {
      if (paso === d.casco.paso && fina(X + 0.1, Z + 0.1)) { for (let i = 0; i < FINO; i++) for (let j = 0; j < FINO; j++) cuadro(X + (i * paso) / FINO, Z + (j * paso) / FINO, paso / FINO); return; }
      const D = X + Z + paso, c = corta(corta(corta(corta(T, -1, 0, -X), 1, 0, X + paso), 0, -1, -Z), 0, 1, Z + paso);
      if (c.length > 2) for (const g of [1, -1]) { const v = corta(c, g, g, g * D).map(([x, z]): V3 => [x, alto(x, z) + sobre, z]); for (let k = 1; k + 1 < v.length; k++) m.tri(v[0], v[k], v[k + 1], color, [0, 1, 0]); }
    };
    for (let i = Math.floor((b.x0 - x0) / paso); x0 + i * paso < b.x1; i++) for (let j = Math.floor((b.z0 - z0) / paso); z0 + j * paso < b.z1; j++) cuadro(x0 + i * paso, z0 + j * paso, paso);
  }
}

/** La plaza sigue hasta el murete del parque infantil (ortofoto); por el oeste acaba con él, sin pico. */
const MURETE: P2[] = [[-115.4, -58.2], [-100.25, -58.2], [-100.25, -56.1], [-115.4, -55.4]];
/** Casi todo el suelo va en una sola lámina (lamina.ts): aquí las piezas se apuntan y las juntas esperan a que esté pintada. */
function mallaFirmes(d: Datos, m: Malla, rayas: ((l: Lamina) => void)[]) {
  const casas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) })), enCasa = (x: number, z: number) => casas.some(({ p, b }) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && dentro(x, z, p));
  // La calle nunca sube al atrio: con su cota, el asfalto trepaba por el muro en el linde.
  const atrio = ATRIO.flat(), y = (x: number, z: number) => (dentro(x, z, atrio) || (x > -52 && x < -48.4 && z > -10.2 && z < -0.9) || (x > PATIO.x0 - 0.01 && x < PATIO.x1 + 0.01 && z > PATIO.z0 - 0.01 && z < PATIO.z1 + 0.01) ? alturaTerreno(d, x, z) : alturaSuelo(d, x, z)); // en el borde del patio de la fuente, la cota del patio torcía el pavimento en una tira clara; junto a la escalinata del atrio, el asfalto trepaba por los peldaños
  const apunta = (r: P2[], hs: P2[][], mat: number, color: string) => { const V = (q: P2[]) => q.map((v) => new Vector2(...v)), todos = [...r, ...hs.flat()]; for (const t of ShapeUtils.triangulateShape(V(r), hs.map(V))) plano('calles', todos[t[0]], todos[t[1]], todos[t[2]], COTA_FIRME, mat, color); };
  for (const f of d.firmes ?? []) apunta(pares(f.p), f.h.map(pares), MAT[f.mat], f.color);
  apunta(MURETE, [], MAT.hormigon, '#a4917a');
  // Entrada de hormigón de la calle Real (parcela clara): va en la lámina, para que no acabe en punta sobre el asfalto.
  for (const s of d.parcelas ?? []) if (s.t === 'claro' && dentro(-57.5, -65.5, s.p)) apunta(pares(s.p), [], MAT.hormigon, '#9e8b75');
  // Junta central de la carretera que rodea el casco (Street View, abril de 2024).
  for (const c of d.calles) if (c.plano && /Quiñoner/.test(c.nombre ?? '')) rayas.push((L) => { const dura = (q: P2) => { const k = L.clase(q[0], q[1]); return k >= 0 && L.clases[k].mat === MAT.hormigon; }; for (let k = 0; k + 3 < c.p.length; k += 3) { const a: P2 = [c.p[k], c.p[k + 2]], b: P2 = [c.p[k + 3], c.p[k + 5]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)), en = (t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) if (dura(en(i / n)) && dura(en((i + 1) / n))) m.con(MAT.liso, () => L.tira(m, en(i / n), en((i + 1) / n), 0.024, '#6d675d', 0.006)); } });
  // Juntas de retracción del hormigón, a escuadra con el eje de la calle.
  for (const c of d.calles) if (c.plano && !/Plaza/.test(c.nombre ?? '')) rayas.push((L0) => m.con(MAT.liso, () => {
    let t = 0;
    for (let k = 0; k + 3 < c.p.length; k += 3) {
      const ax = c.p[k], az = c.p[k + 2], L = Math.hypot(c.p[k + 3] - ax, c.p[k + 5] - az), ux = (c.p[k + 3] - ax) / L, uz = (c.p[k + 5] - az) / L, S = c.ancho / 2 + 2.5;
      for (let s = 5 - (t % 5); s < L; s += 5) for (let o = -S; o < S; o += 0.5) {
        const en = (v: number, w: number): V3 => { const X = ax + ux * (s + w) - uz * v, Z = az + uz * (s + w) + ux * v; return [X, y(X, Z) + COTA_FIRME + 0.006, Z]; };
        if ([en(o, 0), en(o + 0.25, 0), en(o + 0.5, 0)].some((q) => { const k = L0.clase(q[0], q[2]); return firmeEn(d, q[0], q[2])?.mat !== 'hormigon' || k < 0 || L0.clases[k].mat !== MAT.hormigon || enCasa(q[0], q[2]); })) continue;
        m.quad(en(o, -0.012), en(o + 0.5, -0.012), en(o + 0.5, 0.012), en(o, 0.012), '#6d675d', [0, 1, 0]);
      }
      t += L;
    }
  }));
  return y;
}

/** Lejos del casco y de los sitios con botón: ahí el terreno tiene un punto cada 25 m y las cintas no necesitan una fila cada 2,5 m. */
const alejado = ([x, z]: P2) => Math.hypot(x, z) > 450 && LUGARES.every((l) => Math.hypot(l.x - x, l.z - z) > 150);
const ENLOSADA = /^$x/;

/** Tierra clara junto al garaje de la calle Real, sin parcela apuntada: el arcén salía en una tira oscura. */
const ORILLA_GARAJE: [string, number, number] = ['#c4ae90', MAT.parcela, 0];
export function mallaCalles(d: Datos): Malla {
  const m = new Malla(); limpia('calles'); limpia('ejes');
  const carreteras = d.calles.filter((c) => c.tipo === 'primary' || c.tipo === 'tertiary');
  const cruces: [number, number][] = [];
  for (const c of carreteras) for (const k of [0, c.p.length - 3]) {
    const x = c.p[k], z = c.p[k + 2];
    if (carreteras.some((o) => o !== c && cercaDe(o, x, z, o.ancho / 2 + 3))) cruces.push([x, z]);
  }
  // Tramos en rejilla, para no rematar el borde que cae dentro de otra calle.
  const C = 12, tramos = new Map<string, [Calle, number][]>();
  for (const c of d.calles) for (let k = 0; k + 3 < c.p.length; k += 3) for (let i = Math.floor((Math.min(c.p[k], c.p[k + 3]) - 6) / C); i <= Math.floor((Math.max(c.p[k], c.p[k + 3]) + 6) / C); i++) for (let j = Math.floor((Math.min(c.p[k + 2], c.p[k + 5]) - 6) / C); j <= Math.floor((Math.max(c.p[k + 2], c.p[k + 5]) + 6) / C); j++) { const q = i + ',' + j; (tramos.get(q) ?? tramos.set(q, []).get(q)!).push([c, k]); }
  const enOtra = (yo: Calle, x: number, z: number, vale?: (o: Calle) => boolean) => (tramos.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? []).some(([o, k]) => { if (o === yo || (vale && !vale(o))) return false; const ax = o.p[k], az = o.p[k + 2], ex = o.p[k + 3] - ax, ez = o.p[k + 5] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(ax + ex * t - x, az + ez * t - z) < o.ancho / 2 - 0.3; });
  let orden = 0;
  const FIRMES = new Map(d.calles.map((c) => [c, firme(c).mat]));
  const rayas: ((l: Lamina) => void)[] = [], yFirme = mallaFirmes(d, m, rayas), dentroL = (v: V3) => enRejilla(d, v[0], v[2]), rangoDe = (q: number) => (q === MAT.asfalto ? 2 : q === MAT.tierra ? 0 : 1);
  for (const c of d.calles) {
    if (c.plano) continue;
    const losas = ENLOSADA.test(c.nombre ?? '');
    const ancho = losas ? [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1] : [-1, -0.5, 0, 0.5, 1];
    const pts: [number, number][] = [];
    for (let k = 0; k < c.p.length; k += 3) pts.push([c.p[k], c.p[k + 2]]);
    const muestras: [number, number][] = [];
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[k + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (losas ? 1.2 : 2.5)));
      for (let s = 0; s < n; s++) muestras.push([ax + ((bx - ax) * s) / n, az + ((bz - az) * s) / n]);
    }
    muestras.push(pts[pts.length - 1]);
    if (muestras.length < 2) continue;
    // La carretera viene con pocos puntos: se suaviza para que firme y rayas doblen en curva y no en ángulo (menos de 1 m de diferencia). Los extremos no se mueven.
    if ((c.tipo === 'primary' || c.tipo === 'tertiary') && !c.nombre) for (let v = 0; v < 14; v++) { const u = muestras.map((p) => [...p]); for (let k = 1; k + 1 < u.length; k++) muestras[k] = [(u[k - 1][0] + 2 * u[k][0] + u[k + 1][0]) / 4, (u[k - 1][1] + 2 * u[k][1] + u[k + 1][1]) / 4]; }
    const { color, sobre: base, mat } = firme(c);
    m.mat = losas ? MAT.adoquin : mat;
    // Unos milímetros por calle: donde se cruzan dos firmes no parpadean ni hacen escalón.
    // El asfalto y el hormigón de las cintas van a la misma cota que las piezas del casco: en el cruce no hay escalón.
    const punta = orden++, sobre = (mat === MAT.tierra ? base : COTA_FIRME - 0.012) + (losas ? 0.03 : 0) + (punta % 5) * 0.0025;
    const semi = c.ancho / 2;
    // Bajo una pieza de firme solo se hunde del todo a más de 2,7 m de su borde: así no queda una rendija de tierra en la junta.
    // Donde se cruzan dos firmes manda el mejor (asfalto, luego hormigón, luego tierra): el otro pasa por debajo y no asoma en picos.
    const rango = (q: number) => (q === MAT.asfalto ? 2 : q === MAT.tierra ? 0 : 1), hondo = (x: number, z: number) => [[0, 0], [2.7, 0], [-2.7, 0], [0, 2.7], [0, -2.7]].every(([i, j]) => firmeEn(d, x + i, z + j)), hunde = (x: number, z: number) => enOtra(c, x, z, (o) => !o.plano && rango(FIRMES.get(o)!) > rango(mat));
    const todas: V3[][] = muestras.map((p, k) => {
      const a = muestras[Math.max(0, k - 1)], b = muestras[Math.min(muestras.length - 1, k + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
      return ancho.map((f): V3 => {
        const x = p[0] + nx * semi * f, z = p[1] + nz * semi * f;
        return [x, alturaSuelo(d, x, z) + sobre - (hondo(x, z) || hunde(x, z) ? 0.14 : firmeEn(d, x, z) ? 0.03 : 0), z];
      });
    });
    const normales = muestras.map((_, k): P2 => { const a = muestras[Math.max(0, k - 1)], b = muestras[Math.min(muestras.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    // En lo alejado se quitan las filas que sobran: se unen mientras la recta no se aparte más de 1,5 cm del suelo (arcenes incluidos) y no haya otro firme cerca.
    const queda = [0]; {
      const anchas = todas.map((q, k): V3[] => [-1, 1].flatMap((g) => [0.5, 1].map((e): V3 => { const x = muestras[k][0] + normales[k][0] * g * (semi + e), z = muestras[k][1] + normales[k][1] * g * (semi + e); return [x, alturaSuelo(d, x, z) + sobre, z]; })).concat(q));
      const suelta = muestras.map((p, k) => alejado(p) && anchas[k].every(([x, , z]) => !enOtra(c, x, z) && !firmeEn(d, x, z)));
      const recta = (a: number, b: number) => { const L = Math.hypot(muestras[b][0] - muestras[a][0], muestras[b][1] - muestras[a][1]) || 1; for (let k = a + 1; k < b; k++) { const t = Math.hypot(muestras[k][0] - muestras[a][0], muestras[k][1] - muestras[a][1]) / L; if (anchas[k].some((v, i) => { const u = anchas[a][i], w = anchas[b][i]; return Math.abs(u[1] + (w[1] - u[1]) * t - v[1]) > 0.015 || Math.hypot(u[0] + (w[0] - u[0]) * t - v[0], u[2] + (w[2] - u[2]) * t - v[2]) > 0.05; })) return false; } return true; };
      for (let a = 0; a + 1 < muestras.length;) { let b = a + 1; while (b + 1 < muestras.length && b - a < 12 && suelta[a] && suelta[b] && suelta[b + 1] && recta(a, b + 1)) b++; queda.push(b); a = b; }
    }
    const filas = queda.map((k) => todas[k]), normalDe = queda.map((k) => normales[k]), lisa = filas.map((q, k) => alejado(muestras[queda[k]]) && q.every((v, f) => Math.abs(q[0][1] + (q[q.length - 1][1] - q[0][1]) * (ancho[f] + 1) / 2 - v[1]) < 0.006));
    muestras.splice(0, muestras.length, ...queda.map((k) => muestras[k]));
    for (let k = 0; k + 1 < filas.length; k++) {
      // Lo que queda entero bajo una pieza no se dibuja.
      if ([filas[k], filas[k + 1]].every((q) => q.every(([x, , z]) => hondo(x, z)))) continue;
      if (lisa[k] && lisa[k + 1] && !losas) { const u = ancho.length - 1; m.quad(filas[k][0], filas[k][u], filas[k + 1][u], filas[k + 1][0], matiz(color, azar(c.id * 131 + Math.floor(k / 2) * 5), 0.045), [0, 1, 0]); continue; }
      for (let f = 0; f + 1 < ancho.length; f++) {
        const col = losas ? (k % 9 === 4 ? matiz('#b27f6c', azar(k * 7 + f), 0.06) : matiz('#a29b92', azar(c.id * 131 + k * 17 + f * 3), 0.05))
          : matiz(color, azar(c.id * 131 + Math.floor(k / 2) * 5), 0.045);
        // Dentro de la rejilla fina va en la lámina común; fuera, en su cinta.
        if (!losas && dentroL(filas[k][2]) && dentroL(filas[k + 1][2])) { const e = (v: V3): P2 => [v[0], v[2]], a = e(filas[k][f]), b = e(filas[k][f + 1]), g = e(filas[k + 1][f + 1]), h = e(filas[k + 1][f]), t = '#' + col.getHexString(), p = 0.04 * rangoDe(mat) + 0.02 + (punta % 5) * 0.001; plano('ejes', a, b, g, p, mat, t); plano('ejes', a, g, h, p, mat, t); continue; }
        m.quad(filas[k][f], filas[k][f + 1], filas[k + 1][f + 1], filas[k + 1][f], col, [0, 1, 0]);
      }
    }
    // Bordes y testeros: el firme se deshace en un arcén que baja al terreno, sin canto de lámina.
    { const u = ancho.length - 1, dir = (k: number, g: number): [number, number] => { const a = filas[k][0], b = filas[k][u], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [((b[0] - a[0]) / l) * g, ((b[2] - a[2]) / l) * g]; };
      const y = (x: number, z: number) => alturaSuelo(d, x, z), no = (x: number, z: number) => (!losas && enRejilla(d, x, z)) || enOtra(c, x, z) || !!firmeEn(d, x, z), tr = mat === MAT.tierra ? matizado(color) : '#80766a';
      const ori = mat === MAT.tierra ? undefined : (x: number, z: number) => orillaEn(d, x, z);
      faldon(m, filas.map((q) => q[0]), (k) => dir(k, -1), y, color, m.mat, c.id % 997, no, tr, ori); faldon(m, filas.map((q) => q[u]), (k) => dir(k, 1), y, color, m.mat, (c.id % 997) + 1, no, tr, ori);
      for (const [k, h] of [[0, 1], [filas.length - 1, filas.length - 2]]) { const a = filas[k][Math.floor(u / 2)], b = filas[h][Math.floor(u / 2)], l = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1, e: [number, number] = [(a[0] - b[0]) / l, (a[2] - b[2]) / l]; faldon(m, filas[k], () => e, y, color, m.mat, c.id % 991, no, tr, ori); } }
    // Juntas de retracción del hormigón y su línea central, como en las calles reales del pueblo.
    if (mat === MAT.hormigon && !losas && c.tipo !== 'service') m.con(MAT.liso, () => {
      const J = '#6d675d', e = 0.012, sube = (v: V3): V3 => [v[0], v[1] + 0.006, v[2]];
      for (let k = 1; k + 1 < filas.length; k++) {
        const A = filas[k], B = filas[k + 1], l = Math.hypot(B[2][0] - A[2][0], B[2][2] - A[2][2]) || 1;
        if (dentroL(A[2]) && dentroL(B[2])) { const E = (v: V3): P2 => [v[0], v[2]]; rayas.push((L) => { const dura = (v: V3) => { const q = L.clase(v[0], v[2]); return q >= 0 && L.clases[q].mat === MAT.hormigon; }; const Y = A[ancho.length - 1], en = (t: number): V3 => [A[0][0] + (Y[0] - A[0][0]) * t, 0, A[0][2] + (Y[2] - A[0][2]) * t]; if (k % 2 === 0 && [0.05, 0.3, 0.5, 0.7, 0.95].every((t) => dura(en(t)))) L.tira(m, E(en(0.012)), E(en(0.988)), 0.024, J, 0.006); if (dura(A[2]) && dura(B[2])) L.tira(m, E(A[2]), E(B[2]), 0.024, J, 0.006); }); continue; }
        const w = (p: V3, q: V3, t: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
        if (k % 2 === 0) for (let f = 0; f + 1 < ancho.length; f++) m.quad(sube(A[f]), sube(A[f + 1]), sube(w(A[f + 1], B[f + 1], (e * 2) / l)), sube(w(A[f], B[f], (e * 2) / l)), J, [0, 1, 0]);
        const tr = (2 * e) / c.ancho;
        m.quad(sube(w(A[2], A[1], tr)), sube(w(A[2], A[3], tr)), sube(w(B[2], B[3], tr)), sube(w(B[2], B[1], tr)), J, [0, 1, 0]);
      }
    });
    // SO-350 (Street View, abril de 2024 y julio de 2018; trazos medidos en cinco vistas): sin eje pintado, trazos cortos y gastados a los dos lados, junta en el centro y carril de poniente más claro.
    if (c.id === 852638348) rayas.push((L) => {
      const T: number[] = [0]; for (let k = 1; k < muestras.length; k++) T.push(T[k - 1] + Math.hypot(muestras[k][0] - muestras[k - 1][0], muestras[k][1] - muestras[k - 1][1]));
      const cara = (t: number) => { let k = 0; while (k + 2 < T.length && T[k + 1] < t) k++; const e = Math.min(1, Math.max(0, (t - T[k]) / (T[k + 1] - T[k] || 1))), mz = (a: P2, b: P2): P2 => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; return { p: mz(muestras[k] as P2, muestras[k + 1] as P2), n: mz(normalDe[k], normalDe[k + 1]) }; };
      const va = (a: number, b: number, o: number, w: number, col: string, alto: number, mt: number) => { const A = cara(a), B = cara(b), q = (Q: typeof A): P2 => [Q.p[0] + Q.n[0] * o, Q.p[1] + Q.n[1] * o]; if (enRejilla(d, ...q(A)) && enRejilla(d, ...q(B))) L.tira(m, q(A), q(B), w, col, alto, mt, A.n, B.n); };
      const S0 = 18.4, fin = T[T.length - 1] - 1, corte = (t: number, l: [number, number][]) => l.some(([a, b]) => t - S0 > a && t - S0 < b); // S0: la calzada empieza 18,4 m antes del cero de scripts/so350.py
      for (let t = S0 + 54; t < fin; t += 2) { const f = Math.min(1, (t - S0 - 54) / 24), col = '#' + new Color(color).lerp(new Color('#7b7269'), f).getHexString(); for (const o of [0.475, 1.42, 2.365]) va(t, Math.min(fin, t + 2), o, 0.95, col, 0.012, MAT.asfalto); if (f > 0.4) va(t, Math.min(fin, t + 2), 0, 0.03, '#605a54', 0.022, MAT.liso); }
      for (let t = S0 + 84; t < S0 + 640; t += 2.1) for (const s of [-1, 1]) if (!corte(t + 0.55, s < 0 ? [[188, 203], [407, 416], [488, 500], [563, 579]] : [[486, 496], [570, 999]])) va(t, t + 1.1, s * 2.42, 0.1, '#' + matiz('#b0aca1', azar(Math.round(t * 7) + s), 0.12).getHexString(), 0.03, MAT.liso);
    });
    // En el resto del pueblo tampoco hay líneas pintadas.
    // El ramal de Zárabes tampoco (Street View, abril de 2024).
    if ((c.tipo === 'primary' || c.tipo === 'tertiary') && !c.nombre && c.id !== 46698674) {
      let acc = 0;
      // Normal compartida en cada vértice: las rayas doblan sin quiebros en las curvas.
      const normal = (k: number): [number, number] => normalDe[k];
      // Los trazos discontinuos van enteros: si un cruce corta uno, no se pinta el trozo que sobra.
      const cortados = new Set<number>();
      { let t = 0; for (let k = 0; k + 1 < muestras.length; k++) { const [ax, az] = muestras[k], [bx, bz] = muestras[k + 1], t0 = t; t += Math.hypot(bx - ax, bz - az); if (cruces.some(([x, z]) => Math.hypot(ax - x, az - z) <= c.ancho + 4 || Math.hypot(bx - x, bz - z) <= c.ancho + 4)) for (let n = Math.floor(t0 / 7.5); n * 7.5 < t; n++) if (n * 7.5 + 3.5 > t0) cortados.add(n); } cortados.add(Math.floor(t / 7.5)); }
      for (let k = 0; k + 1 < muestras.length; k++) {
        const [ax, az] = muestras[k], [bx, bz] = muestras[k + 1], l = Math.hypot(bx - ax, bz - az);
        const libre = cruces.every(([x, z]) => Math.hypot(ax - x, az - z) > c.ancho + 4 && Math.hypot(bx - x, bz - z) > c.ancho + 4);
        const antes = acc;
        acc += l;
        if (!libre || l < 0.05) continue;
        const na = normal(k), nb = normal(k + 1);
        const tira = (o: number, w: number) => {
          if (enRejilla(d, ax, az) && enRejilla(d, bx, bz)) { const mt = m.mat; rayas.push((L) => L.tira(m, [ax + na[0] * o, az + na[1] * o], [bx + nb[0] * o, bz + nb[1] * o], w, '#d5d2c8', 0.012, mt, na, nb)); return; }
          const p = (x: number, z: number, f: number, n: [number, number]): V3 => { const px = x + n[0] * (o + f * w), pz = z + n[1] * (o + f * w); return [px, alturaSuelo(d, px, pz) + sobre + 0.015, pz]; };
          m.quad(p(ax, az, -0.5, na), p(ax, az, 0.5, na), p(bx, bz, 0.5, nb), p(bx, bz, -0.5, nb), '#d5d2c8', [0, 1, 0]);
        };
        tira(semi - 0.35, 0.12); tira(-(semi - 0.35), 0.12);
        for (let n = Math.floor(antes / 7.5); n * 7.5 < acc; n++) {
          const a = Math.max(antes, n * 7.5), b = Math.min(acc, n * 7.5 + 3.5);
          if (b - a < 0.01 || cortados.has(n)) continue;
          const q = (t: number, f: number): V3 => { const e = (t - antes) / l, x = ax + (bx - ax) * e + (na[0] + (nb[0] - na[0]) * e) * f * 0.12, z = az + (bz - az) * e + (na[1] + (nb[1] - na[1]) * e) * f * 0.12; return [x, alturaSuelo(d, x, z) + sobre + 0.015, z]; };
          if (enRejilla(d, ax, az) && enRejilla(d, bx, bz)) { const mt = m.mat, u = (t: number): P2 => { const v = q(t, 0); return [v[0], v[2]]; }; rayas.push((L) => L.tira(m, u(a), u(b), 0.12, '#d5d2c8', 0.012, mt, na, nb)); continue; }
          m.quad(q(a, -0.5), q(a, 0.5), q(b, 0.5), q(b, -0.5), '#d5d2c8', [0, 1, 0]);
        }
      }
    }
  }
  // En una parcela la lámina no avanza por su cuenta: cierra la rendija que la separa de la calle, sin comerse su suelo.
  const L = new Lamina(d, { viste: (x, z, q) => (q === MAT.hormigon && enPlaza(x, z) ? MAT.plaza : q), duro: COTA_FIRME, tierra: 0.09, y: yFirme, veda: (x, z) => { const o = orillaEn(d, x, z); return !!o && o[1] !== MAT.hormigon; }, orilla: (x, z) => orillaEn(d, x, z) ?? (Math.hypot(x + 79.5, z + 78.5) < 4.5 ? ORILLA_GARAJE : null), abierta: esMonumento, sinArcen: (x, z) => enCabezal(x, z) || (x > PATIO.x0 - 0.3 && x < PATIO.x1 + 0.3 && z > PATIO.z0 - 0.3 && z < PATIO.z1 + 1.5) /* en el patio de la fuente, el arcén tapaba el murete con tierra */ });
  L.pinta(m); for (const f of rayas) f(L);
  return m;
}

const matizado = (c: string) => '#' + matiz(c, 0, 0.14).getHexString();

function cercaDe(c: Calle, x: number, z: number, r: number) {
  for (let k = 0; k + 3 < c.p.length; k += 3) {
    const ax = c.p[k], az = c.p[k + 2], bx = c.p[k + 3], bz = c.p[k + 5];
    const l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l2));
    if (Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z) < r) return true;
  }
  return false;
}
