import { Color, ShapeUtils, Vector2, SRGBColorSpace } from 'three';
import { azar, caja, dentro, registrarSuelo, type Datos, type Edificio, type Fachada } from '../datos';
import { Malla, MAT, matiz, type V3 } from './malla';
import { Pared } from './pared';
import { casa54, cobertizo48, garaje48, lateral54, medianera54, nave46, trasera54, ventanuco46 } from './casa54';
import { centroSocial } from './centrosocial';
import { zona4 } from './zona4';
import { zona1 } from './zona1';
import { zona1c } from './zona1c';
import { zona1b } from './zona1b';
import { agua5, pared5, sinTecho5 } from './zona5';
import { zona3 } from './zona3';
import { zona3b } from './zona3b';
import { AGUAS2, zona2 } from './zona2';
import { PISON, aguaN } from './critnorte';
import { criticaN2 } from './critnorte2';
import { AGUAS6C, zona6c } from './zona6c';
import { AGUASCS, critsur } from './critsur';
import { zona7 } from './zona7';
import { zona7b } from './zona7b';
import { zona8 } from './zona8';
import { baranda, piezas, real19, SIN_BALCON, VUELOS } from './casas';
import { piezas6, real30 } from './zona6';
import { piezas6d } from './zona6d';
import { pilares } from './casas2';
import { esMonumento, mallaMonumentos } from './monumentos';
import { hospital } from './hospital';
import { antena, pintarForja, elegirCochera, balconR, cables, contador, placa, portonR, puertaR, recercado, teja, ventanaR, type Hueco } from './carpinteria';

/** Casas hechas a mano: levantan ellas mismas su fachada principal. */
type Casa = { id: string; fachada: (m: Malla, P: Pared, o: { g: (s: number) => number; ale: number }) => void; alero: (m: Malla, P: Pared, o: { ale: number; vuelo: number; pendiente: number }) => void };
import { frenteAbierto } from './escalinata';
import { SITIOS } from './numeros';
import { PLAZA, conTeja, mayor5, rematePlaza } from './plaza';
import { actual, retoca } from './revocos';
const DECORADA: Record<string, ((m: Malla, d: Malla, P: Pared, g: number, ale: number, cortes: Hueco[], pared: string, gs: (s: number) => number) => void) | undefined> = { '1130505WM7013S': mayor5, '1330407WM7013S': real19, '1330519WM7013S': real30, '1331204WM7013S': casa54, '1231601WM7013S': (m, d, P, g, _a, cortes) => { if (P.L < 2.5) cobertizo48(m, d, P, g, cortes, _a, 0.27); }, '1331103WM7013S': (m, d, P, g, _a, cortes) => { if (P.L > 8 && P.L < 8.6) hospital(m, d, P, g, cortes, 0); }, '1331102WM7013S': (m, d, P, g, _a, cortes) => { if (P.L > 4.8 && P.L < 5.4) hospital(m, d, P, g, cortes, 8.3); } };
const A_MEDIDA: Record<string, Omit<Casa, 'id'>> = {};

const PLANTA = 2.65, BAJA = 3.0;
const VUELO = 0.45, CANTO_ = 0.18;
const TEJA = '#a8664c';

const hsl = { h: 0, s: 0, l: 0 };
function tejado(foto: string | null, t: number, nave: boolean, out: Color) {
  out.set(foto ?? TEJA);
  out.getHSL(hsl);
  if (nave && hsl.s < 0.1) return matiz(foto!, t, 0.05, out);
  // La foto aérea del IGN sale lavada: dice qué tejado es más claro o más rojo. Los tonos de teja, tostados y rosados, son los de las fotos del pueblo de 2015. Nave leída en sombra: pardo medio del pueblo.
  out.getHSL(hsl, SRGBColorSpace);
  const frio = hsl.h > 70 / 360 && hsl.h < 330 / 360, en = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  if (nave && foto) return hsl.l < 0.42 ? out.setHSL(21 / 360, 0.16, 0.54 + t * 0.06, SRGBColorSpace) : frio ? matiz(foto, t, 0.05, out) : out.setHSL(hsl.h > 0.9 && hsl.s < 0.15 ? 22 / 360 : hsl.h, Math.min(0.4, hsl.s * 1.05), Math.max(0.46, hsl.l * (0.76 + t * 0.06)), SRGBColorSpace);
  const lejos = !foto || frio, rojo = lejos ? 0.2 : en(hsl.s, 0.15, 0.42), claro = lejos || hsl.l < 0.42 ? 0.5 : en(hsl.l, 0.48, 0.76);
  out.setHSL(((((24 - 8 * rojo + (t - 0.5) * 8) / 360) + 1) % 1), 0.17 + 0.17 * rojo * rojo + (t - 0.5) * 0.05, 0.36 + 0.16 * claro + (t - 0.5) * 0.05, SRGBColorSpace);
  return out;
}

export type Segmento = [number, number, number, number];
type P2 = [number, number];

/** Tejados de un agua que se ven en la foto del Catastro: hacia dónde suben, dónde está el lado alto, ancho, alto del lado bajo sobre la calle en `en`, y lo que sube. */
const UN_AGUA: Record<string, { tx: number; tz: number; centro: number; semi: number; en: P2; bajo: number; sube: number } | undefined> = {
  '1329305WM7012N_part1': { tx: 0.9734, tz: -0.229, centro: -0.7, semi: 8.45, en: [0, 18.2], bajo: 2.6, sube: 2.4 },
  '1230614WM7013S_part1': { tx: 0.725, tz: 0.689, centro: -98.9, semi: 3.75, en: [-62.9, -84], bajo: 1.95, sube: 1.9 },
  '1231508WM7013S_part1': { tx: 0.9162, tz: -0.4008, centro: -13.1, semi: 7, en: [-94, -167], bajo: 2.6, sube: 1.65 },
  '1230616WM7013S_n1': { tx: -0.2165, tz: -0.976, centro: 88.6, semi: 4.4, en: [-42, -76.4], bajo: 2.2, sube: 0.85 },
  '1230605WM7013S_n1': { tx: -0.1, tz: 0.995, centro: -82.6, semi: 4, en: [-24, -89.5], bajo: 2, sube: 0.6 },
  '1131101WM7013S_part2': { tx: 0.171, tz: 0.985, centro: -145.1, semi: 5.1, en: [-181, -119.5], bajo: 2.95, sube: 1.1 },
  '1431702WM7013S_part1': { tx: 0, tz: 1, centro: -131.2, semi: 8.7, en: [155, -141], bajo: 2.6, sube: 0.7 },
  '1231506WM7013S_part1': { tx: 0.9353, tz: -0.3539, centro: -3.7, semi: 5.3, en: [-73.7, -174.8], bajo: 2.05, sube: 1.15 },
  '1231506WM7013S_part2': { tx: -0.9285, tz: 0.3714, centro: 10.8, semi: 6.2, en: [-78.6, -172.7], bajo: 2.5, sube: 0.5 },
  '1330409WM7013S_part1': { tx: -0.9864, tz: 0.1644, centro: -10.32, semi: 2.62, en: [0.6, -71], bajo: 2.75, sube: 1.15 },
  '1430101WM7013S_part3': { tx: -0.6, tz: 0.8, centro: -82.4, semi: 11.5, en: [118.2, -28.7], bajo: 1.9, sube: 2.2 },
  '1331304WM7013S_part2': { tx: 0.9212, tz: 0.3891, centro: -94.7, semi: 6.2, en: [-19.8, -211], bajo: 2.1, sube: 1.3 },
  '1329304WM7012N_part1': { tx: 0.9542, tz: -0.2991, centro: 12.38, semi: 7.3, en: [13.6, 14.7], bajo: 3.7, sube: 3.1 },
};

export function alero(e: Edificio): number {
  const n = e.plantas ?? 1;
  if (e.fachada?.at) return e.fachada.at;
  if (e.at) return e.at;
  if (n <= 0) return 2.6;
  return BAJA + (n - 1) * PLANTA;
}

function area(r: P2[]) {
  let s = 0;
  for (let k = 0, l = r.length - 1; k < r.length; l = k++) s += r[l][0] * r[k][1] - r[k][0] * r[l][1];
  return s / 2;
}

function cumbrera(ext: P2[], frente?: [number, number]) {
  if (frente) {
    // En casas entre medianeras el caballete va paralelo a la calle y el agua cae a la fachada.
    const [ux, uz] = frente, vs = ext.map(([x, z]) => -x * uz + z * ux), v0 = Math.min(...vs), v1 = Math.max(...vs);
    return { tx: -uz, tz: ux, centro: (v0 + v1) / 2, semi: Math.max(0.5, (v1 - v0) / 2) };
  }
  let mejor = { area: Infinity, ux: 1, uz: 0, v0: 0, v1: 0, u0: 0, u1: 0 };
  for (let k = 0; k < ext.length; k++) {
    const [ax, az] = ext[k], [bx, bz] = ext[(k + 1) % ext.length];
    const l = Math.hypot(bx - ax, bz - az);
    if (l < 0.5) continue;
    const ux = (bx - ax) / l, uz = (bz - az) / l;
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of ext) {
      const u = x * ux + z * uz, v = -x * uz + z * ux;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const a = (u1 - u0) * (v1 - v0);
    if (a < mejor.area) mejor = { area: a, ux, uz, u0, u1, v0, v1 };
  }
  let tx = -mejor.uz, tz = mejor.ux, t0 = mejor.v0, t1 = mejor.v1;
  if (mejor.u1 - mejor.u0 < mejor.v1 - mejor.v0) { tx = mejor.ux; tz = mejor.uz; t0 = mejor.u0; t1 = mejor.u1; }
  return { tx, tz, centro: (t0 + t1) / 2, semi: Math.max(0.5, (t1 - t0) / 2) };
}

/** Lados con vecinos: si un lado entero está pegado, en qué puntos se parte y si algo tapa el alero. */
function medianeras(eds: Edificio[]) {
  const celdas = new Map<string, { b: number; s: Segmento }[]>();
  const todos: { b: number; s: Segmento }[] = [];
  eds.forEach((e, b) => {
    const r = pares(e.p);
    r.forEach((p, k) => {
      const q = r[(k + 1) % r.length];
      const it = { b, s: [p[0], p[1], q[0], q[1]] as Segmento };
      todos.push(it);
      const i0 = Math.floor(Math.min(p[0], q[0]) / 4), i1 = Math.floor(Math.max(p[0], q[0]) / 4);
      const j0 = Math.floor(Math.min(p[1], q[1]) / 4), j1 = Math.floor(Math.max(p[1], q[1]) / 4);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const kk = i + ',' + j;
        (celdas.get(kk) ?? celdas.set(kk, []).get(kk)!).push(it);
      }
    });
  });
  const altos = eds.map((e) => (esMonumento(e.id) ? -1e9 : e.h1 + alero(e)));
  const pegado = (b: number, p: P2, q: P2, desde = -Infinity) => {
    const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l;
    for (const o of celdas.get(Math.floor(mx / 4) + ',' + Math.floor(mz / 4)) ?? []) {
      if (o.b === b || altos[o.b] < desde) continue;
      const [ax, az, bx, bz] = o.s;
      const ol = Math.hypot(bx - ax, bz - az) || 1, ox = (bx - ax) / ol, oz = (bz - az) / ol;
      if (Math.abs(ux * oz - uz * ox) > 0.18) continue;
      const t = Math.max(0, Math.min(1, ((mx - ax) * ox + (mz - az) * oz) / ol));
      if (Math.hypot(mx - ax - ox * ol * t, mz - az - oz * ol * t) < 0.45) return true;
    }
    return false;
  };
  /** Vecinos cuyas paredes pasan a menos de un metro del lado. */
  const cercanos = (b: number, p: P2, q: P2) => {
    const r = new Set<number>();
    for (let i = Math.floor((Math.min(p[0], q[0]) - 1) / 4); i <= Math.floor((Math.max(p[0], q[0]) + 1) / 4); i++)
      for (let j = Math.floor((Math.min(p[1], q[1]) - 1) / 4); j <= Math.floor((Math.max(p[1], q[1]) + 1) / 4); j++)
        for (const o of celdas.get(i + ',' + j) ?? []) if (o.b !== b) r.add(o.b);
    return r;
  };
  /** Parte el lado p-q donde empieza o acaba un vecino: cada tramo dice si lleva alero (`libre`) o si ahí hay otra casa. */
  const tramos = (b: number, p: P2, q: P2, vuelo: number, ale: number): { u: P2; w: P2; libre: boolean }[] => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, cs = [...cercanos(b, p, q)], ss = [0, l];
    if (l < 0.6) return [{ u: p, w: q, libre: !pegado(b, p, q) }];
    for (const c of cs) for (let k = 0, v = eds[c].p; k < v.length; k += 2) {
      const s = (v[k] - p[0]) * ux + (v[k + 1] - p[1]) * uz, t = (v[k] - p[0]) * uz - (v[k + 1] - p[1]) * ux;
      if (s > 0.3 && s < l - 0.3 && t > -0.45 && t < vuelo + 0.1 && ss.every((x) => Math.abs(x - s) > 0.3)) ss.push(s);
    }
    ss.sort((x, y) => x - y);
    const en = (s: number, t = 0): P2 => [p[0] + ux * s + uz * t, p[1] + uz * s - ux * t], r: { u: P2; w: P2; libre: boolean }[] = [];
    for (let i = 0; i + 1 < ss.length; i++) {
      const u = i ? en(ss[i]) : p, w = i + 2 < ss.length ? en(ss[i + 1]) : q, m = en((ss[i] + ss[i + 1]) / 2, Math.max(0.12, vuelo * 0.8));
      const libre = !pegado(b, u, w) && !cs.some((c) => altos[c] > ale - 0.4 && dentro(m[0], m[1], eds[c].p)), a = r[r.length - 1];
      if (a && a.libre === libre) a.w = w; else r.push({ u, w, libre });
    }
    return r;
  };
  return { pegado, tramos };
}

const SILLAR = '#bfa172', SILLAR_CLARO = '#cdb791', CRISTAL = '#2a2724';
const MADERA = '#5a3d2b', LOSA = '#cfc8ba', ENCALADO = '#f1ede6';
export const TROZO = 64;
export type Detalle = { x: number; z: number; malla: Malla };

const esNave = (e: Edificio) => e.uso === 'industrial' || e.uso === 'agricola';
const centro = (r: P2[]) => r.reduce((a, p) => [a[0] + p[0] / r.length, a[1] + p[1] / r.length], [0, 0]);

function fichas(eds: Edificio[]): Fachada[] {
  const cs = eds.map((e) => centro(pares(e.p)));
  const con = eds.map((e, i) => (e.fachada ? i : -1)).filter((i) => i >= 0);
  return eds.map((e, i) => {
    if (e.fachada) return e.fachada;
    let mejor = -1, md = Infinity;
    for (const j of con) {
      if (esNave(eds[j]) !== esNave(e)) continue;
      const d = Math.hypot(cs[j][0] - cs[i][0], cs[j][1] - cs[i][1]);
      if (d < md) { md = d; mejor = j; }
    }
    if (mejor < 0) return esNave(e) ? { m: 'b', c: '#e4e0d6', k: '#9aa0a6' } : { m: 'r', c: '#efe4cc', k: '#6e4a32' };
    const f: Fachada = { ...eds[mejor].fachada! };
    delete f.frente; delete f.h; delete f.b; delete f.arco; delete f.mi; delete f.bc; delete f.te; delete f.e;
    // Lo que se vio en una casa concreta no se copia a la de al lado: ni la planta alta de otro color ni la cubierta de placa.
    delete f.c2; delete f.m2; delete f.cu; delete f.cf; delete f.sol; delete f.otras; delete f.bu; delete f.jb; delete f.no; delete f.cb; delete f.ac; delete f.at;
    return f;
  });
}

const TIPO: Record<string, number> = { a: 47, s: 1, m: 2, r: 3, l: 8, L: 4, b: 5, x: 3 };

type Ctx = {
  e: Edificio; f: Fachada; ale: number; vuelo: number; rnd: (k: string) => number;
  suelo: (x: number, z: number) => number; carp: Color; puerta: Color; piedra: boolean; alfeizar: string;
  hueco: { s0: number; s1: number; y: number; y0?: number } | null;
  mm: Malla; cortes: Hueco[]; cont: [number, number][]; pared: Color; paredAlta: Color; yAlta: number;
  /** Altura del tejado sobre un punto de la pared: tope de los huecos medidos en foto. */
  techo: (x: number, z: number) => number;
};

export type Sala = { p: number[]; y: number; puerta?: [number, number, number, number] };
export const SALAS: Sala[] = [];
export function abrirSala(d: Datos | undefined, segs: Segmento[], sala: [number, number][], y0: number,
  puerta: { u: [number, number]; w: [number, number]; g: number } | null, suelo: (x: number, z: number) => number) {
  const p = sala.flat();
  const nueva = !SALAS.some((q) => q.p.length === p.length && q.p.every((v, i) => Math.abs(v - p[i]) < 1e-6));
  if (nueva) SALAS.push({ p, y: y0, puerta: puerta ? [...puerta.u, ...puerta.w] : undefined });
  let ux = 0, uz = 0, nx = 0, nz = 0, W = 0;
  if (puerta) {
    W = Math.hypot(puerta.w[0] - puerta.u[0], puerta.w[1] - puerta.u[1]);
    ux = (puerta.w[0] - puerta.u[0]) / W; uz = (puerta.w[1] - puerta.u[1]) / W;
    const cx = sala.reduce((t, q) => t + q[0], 0) / sala.length, cz = sala.reduce((t, q) => t + q[1], 0) / sala.length;
    nx = -uz; nz = ux;
    if ((cx - puerta.u[0]) * nx + (cz - puerta.u[1]) * nz < 0) { nx = -nx; nz = -nz; }
  }
  for (let k = 0; k < sala.length; k++) {
    const a = sala[k], b = sala[(k + 1) % sala.length];
    if (puerta) {
      const da = (a[0] - puerta.u[0]) * nx + (a[1] - puerta.u[1]) * nz, db = (b[0] - puerta.u[0]) * nx + (b[1] - puerta.u[1]) * nz;
      if (Math.abs(da) < 0.7 && Math.abs(db) < 0.7) {
        const sa = (a[0] - puerta.u[0]) * ux + (a[1] - puerta.u[1]) * uz, sb = (b[0] - puerta.u[0]) * ux + (b[1] - puerta.u[1]) * uz;
        const at = (sv: number): [number, number] => [a[0] + ((b[0] - a[0]) * (sv - sa)) / (sb - sa || 1), a[1] + ((b[1] - a[1]) * (sv - sa)) / (sb - sa || 1)];
        const lo = Math.min(sa, sb), hi = Math.max(sa, sb);
        if (lo < -0.02) segs.push([...at(lo), ...at(Math.min(hi, 0))] as Segmento);
        if (hi > W + 0.02) segs.push([...at(Math.max(lo, W)), ...at(hi)] as Segmento);
        continue;
      }
    }
    const cp = cortePaso(a, b);
    if (cp) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (sv: number): [number, number] => [a[0] + ((b[0] - a[0]) * sv) / L, a[1] + ((b[1] - a[1]) * sv) / L];
      if (cp.s0 > 0.02) segs.push([a[0], a[1], ...at(cp.s0)] as Segmento);
      if (cp.s1 < L - 0.02) segs.push([...at(cp.s1), b[0], b[1]] as Segmento);
      continue;
    }
    segs.push([a[0], a[1], b[0], b[1]]);
  }
  if (!d || !nueva) return;
  if (puerta) {
    const T0 = -0.5, T1 = 0.4, gOut = suelo(puerta.u[0] + ux * W / 2 - nx * 0.5, puerta.u[1] + uz * W / 2 - nz * 0.5);
    const st = (x: number, z: number) => [(x - puerta.u[0]) * ux + (z - puerta.u[1]) * uz, (x - puerta.u[0]) * nx + (z - puerta.u[1]) * nz];
    const cs = [[0, T0], [W, T0], [W, T1], [0, T1]].map(([sv, t]) => [puerta.u[0] + ux * sv + nx * t, puerta.u[1] + uz * sv + nz * t]);
    const bb = caja(cs.flat());
    if (y0 > gOut + 0.03) registrarSuelo(d, {
      ...bb,
      dentro: (x, z) => { const [sv, t] = st(x, z); return sv >= -0.05 && sv <= W + 0.05 && t >= T0 && t <= T1; },
      y: (x, z) => { const [, t] = st(x, z); return gOut + (y0 - gOut) * Math.max(0, Math.min(1, (t - T0) / (0.15 - T0))); },
    });
  }
  const bb = caja(p);
  registrarSuelo(d, { ...bb, dentro: (x, z) => dentro(x, z, p), y: () => y0 });
}

export function mallaEdificios(eds: Edificio[], suelo: (x: number, z: number) => number, datos?: Datos) {
  const m = new Malla();
  const segmentos: Segmento[] = [];
  // Donde no hay medida del láser y la foto enseña más de lo que cabe bajo el alero supuesto, el alero sube lo justo (1,3 m como mucho).
  for (const e of eds) {
    const f = e.fachada; if (!f?.frente || !f.h || e.at || f.at || esMonumento(e.id)) continue;
    const [ax, az, bx, bz] = f.frente, l = Math.hypot(bx - ax, bz - az) || 1, filas = f.h.split('/').map((q) => q.trim().split(/\s+/)).filter((q) => q.some((t) => t !== '_'));
    if (!filas.length) continue;
    let nx = (bz - az) / l * 0.6, nz = -(bx - ax) / l * 0.6; if (dentro((ax + bx) / 2 + nx, (az + bz) / 2 + nz, e.p)) { nx = -nx; nz = -nz; }
    const gs = [0.2, 0.5, 0.8].map((t) => suelo(ax + (bx - ax) * t + nx, az + (bz - az) * t + nz)), altas = filas.slice(1);
    const bajo = filas[0].some((t) => t[0] === 'G') ? (f.gh ?? 2.5) + 0.45 : filas[0].some((t) => 'PA'.includes(t[0])) ? 2.55 : 2.2;
    const falta = Math.max(...gs) + bajo + altas.reduce((s, q) => s + (q.every((t) => t[0] === 'v' || t === '_') ? 0.9 : 1.75), 0) - (e.h1 + alero(e));
    if (falta > 0.05) e.at = alero(e) + Math.min(1.3, falta);
  }
  const { pegado: esMedianera, tramos: tramosDe } = medianeras(eds);
  const fs = fichas(eds);
  const trozos = new Map<string, Detalle>();
  const detalle = (x: number, z: number) => {
    const i = Math.floor(x / TROZO), j = Math.floor(z / TROZO), k = i + ',' + j;
    if (!trozos.has(k)) trozos.set(k, { x: (i + 0.5) * TROZO, z: (j + 0.5) * TROZO, malla: new Malla() });
    return trozos.get(k)!.malla;
  };
  const cTeja = new Color(), cFach = new Color(), cZoc = new Color(), cCanto = new Color(), cPied = new Color(), cAlta = new Color();
  const pasos = [...pasosDeSalas(eds, suelo), ...puertasEntre(suelo)];
  PASOS.length = 0;
  PASOS.push(...pasos);
  const paso = cortePaso;
  eds.forEach((e, idx) => {
    if (esMonumento(e.id)) return;
    const ext = pares(e.p);
    if (ext.length < 3) return;
    const huecos = (e.huecos ?? []).map(pares).filter((h) => h.length >= 3);
    if (area(ext) < 0) ext.reverse();
    for (const h of huecos) if (area(h) > 0) h.reverse();

    const cp = centro(ext), plaza = PLAZA[e.id] ?? (Math.hypot(cp[0] + 95, cp[1] + 72) < 75 ? {} : undefined), f: Fachada = plaza?.f ? { ...fs[idx], ...plaza.f } : e.id === '1231603WM7013S_part1' ? { ...fs[idx], otras: fs[idx].otras?.map((o) => ({ ...o, c: '#c29a72' })) } : fs[idx];
    pintarForja(f.fj); elegirCochera(f.po);
    const t = azar(e.id);
    const rnd = (k: string) => azar(e.id + k);
    const nave = esNave(e) && !PLAZA[e.id] && !e.fachada?.tn, anchoTeja = plaza?.mixta ? 0.3 : 0.2;
    const ruina = (e.estado === 'ruina' && f.e !== '') || f.e === 'ruina'; // e: '' en la ficha = la foto la muestra entera
    const [cx, cz] = centro(ext);
    const dm = detalle(cx, cz);
    const base = e.h0 - 1.5;
    // Garaje de Colmenas 48: alero a 3,05 m de la calle (la parcela sube hacia atrás) y un solo faldón.
    const garaje = e.id === '1231601WM7013S_part2';
    const cobert = e.id === '1231601WM7013S_part1', nave46_ = e.id === '1231603WM7013S_part1', agua = (UN_AGUA[e.id] ?? agua5(e)) ?? aguaN(e) ?? AGUAS2[e.id] ?? AGUAS6C[e.id] ?? AGUASCS[e.id];
    const ale = garaje ? suelo(-26.9, -174.9) + 3.05 : cobert ? suelo(-29.9, -174.1) + 1.95 : nave46_ ? suelo(-34.6, -173) + 4.65 : agua ? suelo(...agua.en) + agua.bajo : e.h1 + alero(e);
    const al = plaza?.al === 'no' || f.al === 'no' || f.az ? '' : f.al ?? (f.m === 'b' || nave ? '' : rnd('al') < (f.m === 'r' ? 0.45 : 0.25) ? 'ladrillo' : rnd('al') > 0.65 ? 'madera' : '');
    const vuelo = f.az ? 0.06 : plaza?.vuelo ?? f.vu ?? VUELOS[e.id] ?? (nave ? 0.25 : al === 'madera' ? 0.62 : al === 'ladrillo' ? 0.32 : VUELO);
    let principal = -1;
    if (f.frente) {
      const [fx0, fz0, fx1, fz1] = f.frente;
      principal = ext.findIndex((p, a) => {
        const q = ext[(a + 1) % ext.length];
        return (Math.hypot(p[0] - fx0, p[1] - fz0) < 0.3 && Math.hypot(q[0] - fx1, q[1] - fz1) < 0.3)
          || (Math.hypot(p[0] - fx1, p[1] - fz1) < 0.3 && Math.hypot(q[0] - fx0, q[1] - fz0) < 0.3);
      });
    }
    if (principal < 0) {
      let lm = 0;
      ext.forEach((p, a) => {
        const q = ext[(a + 1) % ext.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (l > lm && !esMedianera(idx, p, q)) { lm = l; principal = a; }
      });
    }

    const libreP = principal >= 0 && !esMedianera(idx, ext[principal], ext[(principal + 1) % ext.length]);
    let dirP: [number, number] | undefined;
    if (!nave && libreP) { const p = ext[principal], q = ext[(principal + 1) % ext.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 1.5) dirP = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }
    const k = garaje ? { tx: 0.152, tz: 0.988, centro: -167.8, semi: 8.49 } : cobert ? { tx: 0.2425, tz: 0.97, centro: -172.8, semi: 2.95 } : agua ? agua : cumbrera(ext, nave ? (f.ej ? e.eje : undefined) : f.gi ? undefined : e.eje ?? dirP);
    const pendienteTejado = garaje ? 0.1 : cobert ? 0.27 : nave46_ ? 0.33 : f.pd ?? (nave ? 0.2 : 0.32);
    const sube = agua ? agua.sube : f.az ? 0.02 : Math.min(k.semi * pendienteTejado, nave ? 2.5 : 3.2);
    const dist = (x: number, z: number) => x * k.tx + z * k.tz - k.centro;
    // Ficha `cu`: tejado a cuatro aguas, con un faldón en cada testero.
    const largos = ext.map(([x, z]) => -x * k.tz + z * k.tx), l0 = Math.min(...largos), l1 = Math.max(...largos), cu = !!f.cu, lm = (l0 + l1) / 2, hf0 = f.cf?.[0] ?? k.semi, hf1 = f.cf?.[1] ?? k.semi;
    const testero = (x: number, z: number) => { const l = -x * k.tz + z * k.tx; return Math.min((l - l0) / hf0, (l1 - l) / hf1); };
    const alto = (x: number, z: number) => ale + sube * (cu ? Math.min(1 - Math.abs(dist(x, z)) / k.semi, testero(x, z)) : 1 - Math.abs(dist(x, z)) / k.semi);

    // Cubierta de placa ondulada: ni tejas en el borde ni caballete.
    const placa_ = !!f.pl, liso = nave || placa_ || !!f.az;
    if (garaje) cTeja.set('#a9b1b6'); else if (cobert) cTeja.set('#454e5a'); else if (nave46_) cTeja.set('#a39d92'); else if (f.az) cTeja.set('#a79c8e'); else if (placa_) matiz('#8f8d86', t, 0.04, cTeja); else if (plaza?.teja) matiz(plaza.teja, t, 0.03, cTeja); else tejado(e.color, t, nave, cTeja);
    matiz(f.c, rnd('f'), 0.03, cFach);
    if (ruina) cFach.lerp(new Color('#7a6a56'), 0.35);
    else if (f.e === 'mal') cFach.multiplyScalar(0.95);
    if (f.c2) matiz(f.c2, rnd('f2'), 0.03, cAlta); else cAlta.copy(cFach);
    matiz(f.sp ?? SILLAR, t, 0.06, cPied);
    const hz = f.z || f.zc || f.zh ? (f.zh ? f.zh : f.zc === 'piedra' ? 1.2 : 0.8 + rnd('z') * 0.35) : 0;
    if (hz) { if (f.zc === 'piedra') cZoc.copy(cPied); else matiz(f.zc ?? '#b0553c', t, 0.04, cZoc); }
    const viejo = ruina || f.e === 'mal'; // el desconchado solo sale si la foto lo enseña
    const VIEJO = ruina ? 7 : { adobe: 47, cal: 57, cemento: 67, piedra: 37 }[f.rv ?? 'cal'];
    const tipo = viejo && (TIPO[f.m] ?? 3) === 3 ? VIEJO : TIPO[f.m] ?? 3, tipo2 = f.m2 ? (viejo && f.m2 === 'r' ? VIEJO : TIPO[f.m2] ?? 3) : tipo;
    const yPiso = e.h1 + (PISON[e.id] ?? BAJA - 0.1);
    const tipoPiedra = f.pb === 2 ? 2 : 1;
    // Sillar en las esquinas, solo si la ficha lo pide (q: 1). Repasadas las fotos: las demás casas de piedra son de mampostería hasta el canto.
    const esquinas = !ruina && f.q === 1;
    const esq = (r: P2[], a: number) => {
      const o = r[(a + r.length - 1) % r.length], p = r[a], q = r[(a + 1) % r.length];
      const u1 = Math.atan2(p[1] - o[1], p[0] - o[0]), u2 = Math.atan2(q[1] - p[1], q[0] - p[0]);
      return Math.abs(Math.sin(u2 - u1)) > 0.42 || Math.cos(u2 - u1) < 0;
    };

    const medida = f.frente && !e.id.endsWith('_part4') ? A_MEDIDA[e.id.split('_')[0]] : undefined;
    const decorada = DECORADA[e.id.split('_')[0]];
    const ctx: Ctx = {
      e, f, ale, vuelo, rnd, suelo, carp: new Color(f.kw ?? f.k), puerta: new Color(f.k),
      piedra: f.m === 's' || f.m === 'm' || (f.m === 'x' && f.pb !== 2), alfeizar: '', hueco: null,
      mm: m, cortes: [], cont: [], pared: f.m === 'l' ? cFach : cFach, paredAlta: cAlta, yAlta: f.c2 || f.m2 ? yPiso : 1e9, techo: alto,
    };
    let abierta: { a: number; s0: number; s1: number; y: number; y0?: number } | null = null;
    ctx.alfeizar = ctx.piedra || f.rc === 'piedra' ? SILLAR_CLARO : '#e6e0d4';

    // Vuelo de cada lado: en el piñón la teja apenas asoma; el alero solo vuela donde cae el agua.
    const cae = (p: P2, q: P2) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return Math.abs(((q[0] - p[0]) * k.tx + (q[1] - p[1]) * k.tz) / l) < 0.45; };
    const bordes = ext.map((p, a) => { const q = ext[(a + 1) % ext.length], v = nave46_ && !cae(p, q) ? 0.03 : nave || cu || cae(p, q) ? vuelo : Math.min(vuelo, 0.18); return { v, t: tramosDe(idx, p, q, v, ale) }; });

    // Paredes que comparten plano con las del vecino: cada casa mete la suya 5 mm hacia dentro. En el mismo plano, las dos se pisaban y parpadeaban donde asoman sobre el tejado de al lado.
    const meteDe = (i: number, r: P2[], k: number) => { const p = r[k], q = r[(k + 1) % r.length], en = (t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return [0, 0.2, 0.4, 0.6, 0.8].some((t) => esMedianera(i, en(t), en(t + 0.2))) ? 0.005 : 0; };
    const metes = ext.map((_, k) => meteDe(idx, ext, k));
    for (const anillo of [ext, ...huecos]) {
      for (let a = 0; a < anillo.length; a++) {
        const p = anillo[a], q = anillo[(a + 1) % anillo.length];
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (L < 1e-3) { segmentos.push([p[0], p[1], q[0], q[1]]); continue; }
        const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L;
        // Una pared con huecos leídos solo es medianera si la tapa de punta a punta una casa casi tan alta: con el centro tapado, o con un anejo bajo delante, se quedaba ciega entera.
        const leida = anillo === ext && [{ frente: f.frente, h: f.h }, ...(f.otras ?? [])].some(({ frente: l, h }) => l && h && /[^_/ ]/.test(h) && Math.min(Math.hypot(l[0] - p[0], l[1] - p[1]) + Math.hypot(l[2] - q[0], l[3] - q[1]), Math.hypot(l[2] - p[0], l[3] - p[1]) + Math.hypot(l[0] - q[0], l[1] - q[1])) < 0.6);
        const en = (t: number): P2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        const medianera = anillo === ext && esMedianera(idx, p, q) && (!leida || (esMedianera(idx, p, en(0.3), ale - 1.5) && esMedianera(idx, en(0.7), q, ale - 1.5)));
        ctx.hueco = null; ctx.cortes = []; ctx.cont = [];
        const lado = f.otras?.find((o) => o.c && ((Math.hypot(p[0] - o.frente[0], p[1] - o.frente[1]) < 0.3 && Math.hypot(q[0] - o.frente[2], q[1] - o.frente[3]) < 0.3) || (Math.hypot(q[0] - o.frente[0], q[1] - o.frente[1]) < 0.3 && Math.hypot(p[0] - o.frente[2], p[1] - o.frente[3]) < 0.3)));
        const cF = lado ? new Color(lado.c) : cFach, cA = lado ? cF : cAlta; ctx.pared = cF; ctx.paredAlta = cA;
        const aMedida = anillo === ext && a === principal ? medida : undefined;
        const conFachada = anillo === ext && (!ruina || !!f.h) && !medianera;
        const P = new Pared(p[0], p[1], ux, uz, L);
        if (aMedida) aMedida.fachada(m, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale });
        else if (nave46_ && conFachada && a === principal) { const g = suelo(p[0] + ux * L / 2 + uz * 0.4, p[1] + uz * L / 2 - ux * 0.4); nave46(m, dm, P, g, ctx.cortes, suelo, ale); }
        else if (garaje && conFachada && a === principal) { const g = suelo(p[0] + ux * L / 2 + uz * 0.4, p[1] + uz * L / 2 - ux * 0.4); garaje48(m, dm, P, g, ale, ctx.cortes, 0.1); }
        else if (conFachada && a === principal && decorada && !(e.id === '1231601WM7013S_part2')) decorada(m, dm, P, suelo(p[0] + ux * L / 2 + uz * 0.6, p[1] + uz * L / 2 - ux * 0.6), ale, ctx.cortes, f.c, (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6));
        else if (conFachada && e.id === '1130508WM7013S_part1' && Math.hypot(p[0] + 105.3, p[1] + 67.2) + Math.hypot(q[0] + 112, q[1] + 62.5) < 0.6 || conFachada && e.id === '1130508WM7013S_part1' && Math.hypot(q[0] + 105.3, q[1] + 67.2) + Math.hypot(p[0] + 112, p[1] + 62.5) < 0.6) centroSocial(m, dm, P, suelo(p[0] + ux * L / 2 + uz * 0.6, p[1] + uz * L / 2 - ux * 0.6), ale, ctx.cortes);
        else if (nave46_ && conFachada && Math.min(Math.hypot(p[0] + 38.3, p[1] + 171.7) + Math.hypot(q[0] + 36, q[1] + 163.3), Math.hypot(q[0] + 38.3, q[1] + 171.7) + Math.hypot(p[0] + 36, p[1] + 163.3)) < 0.6) { const s = Math.hypot(p[0] + 38.3, p[1] + 171.7) < 0.4 ? 5.75 : L - 5.75; ventanuco46(m, dm, P, s, suelo(p[0] + ux * s + uz * 0.6, p[1] + uz * s - ux * 0.6) + 2.1, ctx.cortes); }
        else if (e.id === '1331204WM7013S_part1' && anillo === ext && Math.abs(uz) < 0.4 && Math.max(p[1], q[1]) > -174.5) trasera54(m, dm, P, ale, e.h0 - 0.2, ctx.cortes, lado?.c ?? f.c);
        else if (e.id === '1331204WM7013S_part1' && anillo === ext && Math.abs(uz) < 0.4) medianera54(dm, P, ale - 1.3, ale);
        else if (conFachada && e.id === '1331204WM7013S_part2' && Math.abs(uz) < 0.4) lateral54(m, dm, P, (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ctx.cortes, f.c, lado?.c ?? f.c);
        else if (conFachada && e.id === '1231726WM7013S_part1' && P.nx < -0.8 && L > 4) pilares(m, dm, P, ctx.cortes, ale, (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6));
        else if (conFachada && pared5(e.id, m, dm, P, suelo, ale, ctx.cortes, lado?.c ?? f.c)) anota(P, ctx, (s) => { const w = P.en(s, 0, 0.6); return suelo(w[0], w[2]); }); // dibujada en zona5.ts
        else if (conFachada) fachada(dm, P, ctx, a === principal);
        // Terraza transitable sobre la planta baja: barandilla en los lados sin casa más alta al lado.
        if (f.az && anillo === ext && L > 0.6 && !esMedianera(idx, p, q) && !(e.id === '1130507WM8013S_part1' && a === principal)) baranda(dm, P, [[0.03, -0.06, ale + 0.02], [L - 0.03, -0.06, ale + 0.02]], 0.95, f.az);
        if (plaza && anillo === ext) rematePlaza(e.id, m, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos, cortes: ctx.cortes, c: f.rc ?? f.c });
        if (f.fe && f.frente && conFachada) {
          const [w, cf] = f.fe, [x0, z0] = f.frente, ini = Math.hypot(p[0] - x0, p[1] - z0) < 0.4, fin = Math.hypot(q[0] - x0, q[1] - z0) < 0.4, s0 = ini ? 0 : L - w;
          if (ini || fin) dm.con(MAT.enfoscado, () => P.caja(dm, s0, s0 + w, suelo(p[0] + ux * (s0 + w / 2) + uz * 0.5, p[1] + uz * (s0 + w / 2) - ux * 0.5) - 0.2, ale - 0.02, -0.01, 0.02, cf));
        }
        actual.c.copy(cF); actual.alta.copy(cA); actual.zoc.copy(cZoc); actual.tipo = tipo; actual.tipoAlta = tipo2; actual.yAlta = f.c2 || f.m2 ? yPiso : 1e9;
        if (anillo === ext) criticaN2(e.id, dm, P, (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6));
        if (anillo === ext) zona8(e.id, dm, m, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale }, ctx.cortes, suelo);
        if (anillo === ext) retoca(e.id, { d: dm, P, g: (u) => { const w = P.en(L - u, 0, 0.6); return suelo(w[0], w[2]); }, ale, cortes: ctx.cortes });
        if (anillo === ext) zona7b(e.id, dm, P, (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6));
        if (anillo === ext) zona7(e.id, dm, P, (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale);
        if (anillo === ext) zona3(e.id, m, dm, P, suelo, ale, vuelo, ctx.cortes);
        if (anillo === ext) zona3b(e.id, dm, P, suelo, ctx.cortes);
        if (anillo === ext) zona1b(e.id, dm, P, suelo, ale, alto);
        if (anillo === ext) zona1(e.id, m, dm, P, suelo, ale, alto, ctx.cortes);
        if (anillo === ext) zona1c(e.id, dm, P, suelo, ale, ctx.cortes);
        if (anillo === ext) zona4(e.id, m, dm, P, suelo);
        if (anillo === ext) piezas(e.id, m, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos });
        if (anillo === ext) piezas6d(e.id, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos });
        if (anillo === ext) piezas6(e.id, m, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos });
        if (anillo === ext) zona2(e.id, m, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos, cortes: ctx.cortes, alto });
        if (anillo === ext) zona6c(e.id, m, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos, cortes: ctx.cortes, alto });
        if (anillo === ext) critsur(e.id, m, dm, P, { g: (sv) => suelo(p[0] + ux * sv + uz * 0.6, p[1] + uz * sv - ux * 0.6), ale, vuelo, segs: segmentos, cortes: ctx.cortes, alto, suelo });
        if (conFachada && !aMedida && !(decorada && a === principal && e.id !== '1231601WM7013S_part2') && L > 2.2 && !esNave(e)) {
          // Placas solares vistas en la foto aérea, apoyadas en el faldón.
    for (const [x0, z0, x1, z1] of f.sol ?? []) dm.con(MAT.placa, () => {
      const nx = Math.max(1, Math.round((x1 - x0) / 1.02)), nz = Math.max(1, Math.round((z1 - z0) / 1.7)), ax = (x1 - x0) / nx, az = (z1 - z0) / nz;
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        const q = [[0.03, 0.03], [ax - 0.03, 0.03], [ax - 0.03, az - 0.03], [0.03, az - 0.03]].map(([a, b]): P2 => [x0 + i * ax + a, z0 + k * az + b]);
        if (!q.every(([x, z]) => dentro(x, z, e.p))) continue;
        const v = q.map(([x, z]): V3 => [x, alto(x, z) + 0.16, z]);
        dm.quad(v[0], v[1], v[2], v[3], '#1d2a44', [0, 1, 0]);
      }
    });
    const gm = suelo(p[0] + ux * L / 2 + uz * 0.6, p[1] + uz * L / 2 - ux * 0.6);
          // El mazo de cables solo va donde se ve en Street View (ficha `cb`).
          if (f.cb && a === principal) {
            const yc = Math.min(gm + f.cb, ale - 0.38);
            if (!ctx.cortes.some((h) => h.y0 < yc + 0.1 && h.y1 > yc - 0.1)) cables(dm, P, yc, rnd('cb') * 99);
          }
          for (const [s0, y] of ctx.cont) for (const sv of [s0, s0 + 0.5, s0 - 0.5, s0 + 0.9, s0 - 0.9]) {
            if (sv < 0.25 || sv > L - 0.25 || ctx.cortes.some((h) => h.a < sv + 0.22 && h.b > sv - 0.22 && h.y0 < y + 0.5 && h.y1 > y - 0.05)) continue;
            contador(dm, P, sv, y, rnd('ct')); break;
          }
          if (a === principal && f.ac) aire(dm, P, gm + (f.ac === 2 ? ale - gm - 1.95 : (f.cb ?? 3.05) + 0.45));
          if (a === principal && f.no && SITIOS[e.id] === undefined) placa(dm, P, ctx.cortes, f.no, gm, f.cb ? gm + f.cb : undefined);
        }
        // Número de portal leído en la foto de fachada.
        if (anillo === ext && a === principal && SITIOS[e.id]) placa(dm, P, ctx.cortes, SITIOS[e.id]![0], suelo(p[0] + ux * L / 2 + uz * 0.6, p[1] + uz * L / 2 - ux * 0.6), undefined, SITIOS[e.id]!);
        const hq = (ctx.hueco ?? (anillo === ext ? paso(p, q) : null)) as { s0: number; s1: number; y: number; y0?: number } | null;
        if (hq) {
          if (ctx.hueco) abierta = { a, ...hq };
          segmentos.push([p[0], p[1], p[0] + ux * hq.s0, p[1] + uz * hq.s0], [p[0] + ux * hq.s1, p[1] + uz * hq.s1, q[0], q[1]]);
        } else if (!frenteAbierto(e.id, p, q)) segmentos.push([p[0], p[1], q[0], q[1]]);
        const dp = dist(p[0], p[1]), dq = dist(q[0], q[1]);
        let trozos: P2[][] = [[p, q]];
        if (dp * dq < 0) {
          const s = dp / (dp - dq);
          const c: P2 = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
          trozos.splice(0, 1, [p, c], [c, q]);
        }
        const enHueco = (u: P2, w: P2) => !!hq && ((u[0] + w[0]) / 2 - p[0]) * ux + ((u[1] + w[1]) / 2 - p[1]) * uz > hq.s0
          && ((u[0] + w[0]) / 2 - p[0]) * ux + ((u[1] + w[1]) / 2 - p[1]) * uz < hq.s1;
        if (hq) {
          const corte = (t: P2[][], sc: number) => t.flatMap(([u, w]) => {
            const su = (u[0] - p[0]) * ux + (u[1] - p[1]) * uz, sw = (w[0] - p[0]) * ux + (w[1] - p[1]) * uz;
            if ((sc - su) * (sc - sw) >= 0) return [[u, w]];
            const c: P2 = [p[0] + ux * sc, p[1] + uz * sc];
            return [[u, c], [c, w]];
          });
          trozos = corte(corte(trozos, hq.s0), hq.s1);
        }
        const fuera: V3 = [uz, 0, -ux];
        const qq = anillo === ext && esquinas ? (esq(anillo, a) ? 10 : 0) + (esq(anillo, (a + 1) % anillo.length) ? 20 : 0) : 0;
        // Cota de la calle en cada extremo: la suciedad del pie sigue la cuesta y no deja una franja oscura suelta.
        const gPie = suelo(p[0] + ux * 0.2 + uz * 0.6, p[1] + uz * 0.2 - ux * 0.6) + 0.1, gPie1 = suelo(q[0] - ux * 0.2 + uz * 0.6, q[1] - uz * 0.2 - ux * 0.6) + 0.1;
        let cima = (_: number) => ale;
        const mete = anillo === ext ? metes[a] : 0, ex = -uz * mete, ez = ux * mete;
        // Cada extremo llega a la línea ya metida de la pared contigua: así no queda rendija en las esquinas ni en los rincones.
        const hasta = (k: number) => { if (anillo !== ext) return 0; const v0 = ext[k], v1 = ext[(k + 1) % ext.length], l = Math.hypot(v1[0] - v0[0], v1[1] - v0[1]) || 1, ix = -(v1[1] - v0[1]) / l, iz = (v1[0] - v0[0]) / l, den = ux * ix + uz * iz; return Math.abs(den) < 0.3 ? (mete > metes[k] ? 0.05 * (k === (a + 1) % ext.length ? 1 : -1) : 0) : (metes[k] - (ex * ix + ez * iz)) / den; };
        // Donde la pared muere contra otra casa entra 2 cm en ella, para que el retranqueo del vecino no deje una rendija en el rincón.
        // Casa vecina que sigue en línea y no está metida: la pared pasa 5 cm por detrás de la suya y tapa el escalón.
        const sigue = (x: number, z: number, s: number) => mete > 0 && eds.some((o, i) => {
          if (i === idx || esMonumento(o.id) || Math.abs(o.p[0] - x) > 90 || Math.abs(o.p[1] - z) > 90) return false;
          const r = pares(o.p), px = x + ux * s * 0.06, pz = z + uz * s * 0.06;
          return r.some((v, k) => { const w = r[(k + 1) % r.length], l = Math.hypot(w[0] - v[0], w[1] - v[1]) || 1, vx = (w[0] - v[0]) / l, vz = (w[1] - v[1]) / l, g = (px - v[0]) * vx + (pz - v[1]) * vz; return g > 0 && g < l && Math.abs(vx * uz - vz * ux) < 0.3 && vx * ux + vz * uz > 0 && Math.abs((px - v[0]) * vz - (pz - v[1]) * vx) < 0.03 && !meteDe(i, r, k); });
        });
        const entra = (x: number, z: number, s: number) => anillo === ext && !mete && eds.some((o, i) => i !== idx && !esMonumento(o.id) && Math.abs(o.p[0] - x) < 90 && Math.abs(o.p[1] - z) < 90 && dentro(x + ux * s * 0.06 + uz * 0.03, z + uz * s * 0.06 - ux * 0.03, o.p)) ? 0.02 : 0, en0 = entra(p[0], p[1], -1) ? -0.02 : sigue(p[0], p[1], -1) ? -0.05 : hasta((a - 1 + ext.length) % ext.length), en1 = entra(q[0], q[1], 1) ? 0.02 : sigue(q[0], q[1], 1) ? 0.05 : hasta((a + 1) % ext.length);
        const banda = (u: P2, w: P2, yu0: number, yw0: number, yu1: number, yw1: number, c: Color, tp: number) => {
          if (yu1 <= yu0 + 1e-3 && yw1 <= yw0 + 1e-3) return;
          m.marco = tp ? { ox: p[0], oz: p[1], ux, uz, tipo: tp, L, g: medianera ? undefined : gPie, g1: gPie1, alto: tp > 40 ? cima : undefined } : null;
          const su = (u[0] - p[0]) * ux + (u[1] - p[1]) * uz, sw = (w[0] - p[0]) * ux + (w[1] - p[1]) * uz;
          const cortes = ctx.cortes.filter((h) => h.b > su + 1e-3 && h.a < sw - 1e-3);
          const xs = [su, ...cortes.flatMap((h) => [h.a, h.b]).filter((v) => v > su + 1e-3 && v < sw - 1e-3).sort((x, y) => x - y), sw];
          for (let i = 0; i + 1 < xs.length; i++) {
            const sa = xs[i], sb = xs[i + 1];
            if (sb - sa < 1e-4) continue;
            const ta = (sa - su) / (sw - su || 1), tb = (sb - su) / (sw - su || 1), mix = (x: number, y: number, t: number) => x + (y - x) * t;
            const s0 = sa < 1e-3 ? sa + en0 : sa, s1 = sb > L - 1e-3 ? sb + en1 : sb;
            const A = (y: number): V3 => [p[0] + ux * s0 + ex, y, p[1] + uz * s0 + ez], B = (y: number): V3 => [p[0] + ux * s1 + ex, y, p[1] + uz * s1 + ez];
            let ya = mix(yu0, yw0, ta), yb = mix(yu0, yw0, tb);
            const ta1 = mix(yu1, yw1, ta), tb1 = mix(yu1, yw1, tb), medio = (sa + sb) / 2;
            const tapa = (na: number, nb: number) => { if (na > ya + 1e-3 || nb > yb + 1e-3) m.quad(A(ya), B(yb), B(Math.max(yb, nb)), A(Math.max(ya, na)), c, fuera); };
            for (const h of cortes.filter((q) => medio > q.a && medio < q.b).sort((x, y) => x.y0 - y.y0)) {
              tapa(Math.min(h.y0, ta1), Math.min(h.y0, tb1));
              ya = Math.max(ya, Math.min(h.y1, ta1)); yb = Math.max(yb, Math.min(h.y1, tb1));
            }
            tapa(ta1, tb1);
          }
        };
        const gz = (x: number, z: number) => suelo(x + uz * 0.6, z - ux * 0.6);
        if (!aMedida) for (const [u, w] of trozos) {
          const au = alto(u[0], u[1]), aw = alto(w[0], w[1]);
          let lu = base, lw = base;
          const s0_ = (u[0] - p[0]) * ux + (u[1] - p[1]) * uz, s1_ = (w[0] - p[0]) * ux + (w[1] - p[1]) * uz;
          cima = (s) => au + ((aw - au) * (s - s0_)) / (s1_ - s0_ || 1);
          if (hq && enHueco(u, w)) {
            if (hq.y0 !== undefined && hq.y0 > base + 0.05) banda(u, w, base, base, hq.y0, hq.y0, cF, tipo === 1 || tipo === 4 || tipo === 5 ? tipo : tipo);
            banda(u, w, hq.y, hq.y, au, aw, cF, tipo === 1 || tipo === 4 || tipo === 5 ? tipo : tipo);
            continue;
          }
          if (hz && !lado?.sz) { // también en la pared pegada solo en parte a otra: antes el zócalo se cortaba en la esquina
            const zu = Math.min(gz(u[0], u[1]) + hz, au - 0.3), zw = Math.min(gz(w[0], w[1]) + hz, aw - 0.3);
            banda(u, w, lu, lw, zu, zw, cZoc, f.zc === 'piedra' ? 6 : 3);
            lu = zu; lw = zw;
          }
          if (f.m === 'x') {
            const pu = Math.min(Math.max(yPiso, lu), au), pw = Math.min(Math.max(yPiso, lw), aw);
            if (f.pb === 2) {
              banda(u, w, lu, lw, pu, pw, cF, (f.pj ? 6 : 3) + qq);
              banda(u, w, pu, pw, au, aw, cPied, tipoPiedra);
            } else {
              banda(u, w, lu, lw, pu, pw, cPied, tipoPiedra);
              banda(u, w, pu, pw, au, aw, cF, 3 + qq);
            }
          } else if (f.c2 || f.m2) {
            const pu = Math.min(Math.max(yPiso, lu), au), pw = Math.min(Math.max(yPiso, lw), aw);
            banda(u, w, lu, lw, pu, pw, cF, tipo);
            banda(u, w, pu, pw, au, aw, cA, lado?.m ? TIPO[lado.m] ?? tipo2 : tipo2);
          } else { const tl = lado?.m ? TIPO[lado.m] ?? tipo : tipo; banda(u, w, lu, lw, au, aw, cF, tl === 1 || tl === 4 || tl === 5 || tl >= 7 ? tl : tl + qq); }
        }
        m.marco = null;
        if (!conFachada) continue;
        if (aMedida) { aMedida.alero(dm, P, { ale, vuelo, pendiente: sube / k.semi }); continue; }
        // La cornisa va solo en el tramo sin casa delante: nunca se mete en la pared del vecino.
        if (anillo === ext && !ruina && al && !garaje && !cobert && (cu || Math.abs(ux * k.tx + uz * k.tz) < 0.4)) for (const { u, w, libre } of bordes[a].t) {
          const l = Math.hypot(w[0] - u[0], w[1] - u[1]);
          if (libre && l > (L > 1.5 ? 0.4 : 1.5) && Math.abs(alto((u[0] + w[0]) / 2, (u[1] + w[1]) / 2) - ale) < 0.3) cornisa(dm, new Pared(u[0], u[1], ux, uz, l), ale, al, vuelo, sube / k.semi, rnd('c' + a));
        }
      }
    }

    if (abierta) interior(m, ext, abierta, e, suelo, undefined, datos, segmentos);

    if (!nave && !ruina && f.ch && (e.plantas ?? 0) >= 1) {
      const rx = -k.tz, rz = k.tx, sh = (rnd('chs') - 0.5) * 3;
      const px = cx - k.tx * dist(cx, cz) + rx * sh, pz = cz - k.tz * dist(cx, cz) + rz * sh;
      const s = dentro(px, pz, e.p) && enTejado(e.p, px, pz, k.tx, k.tz, 0.6, 0.45); if (s) chimenea(dm, s[0], s[1], alto(s[0], s[1]), rnd('chc') < 0.6 ? ENCALADO : SILLAR_CLARO);
    }

    if (sinTecho5(e.id)) return;
    const { ancho, dentroDe, clase, lado: ladoDe } = contornoTejado(bordes);
    const contorno = ancho.map(([x, z]) => new Vector2(x, z));
    const agujeros = huecos.map((h) => h.map(([x, z]) => new Vector2(x, z)));
    const todos = [...contorno, ...agujeros.flat()];
    for (const [i0, i1, i2] of ShapeUtils.triangulateShape(contorno, agujeros)) {
      const tri = [todos[i0], todos[i1], todos[i2]];
      for (const lado of [1, -1]) {
        const medio = cortar(tri, (v) => lado * dist(v.x, v.y));
        const trozo = (poli: Vector2[]) => { for (let n = 1; n + 1 < poli.length; n++) {
          const [a, b, c] = [poli[0], poli[n], poli[n + 1]].map((v): V3 => [v.x, alto(v.x, v.y), v.y]);
          const cara = () => m.tri(a, b, c, cTeja, [0, 1, 0]); if (plaza && !liso) conTeja(m, anchoTeja, cara); else m.con(f.az ? MAT.hormigon : liso ? MAT.metal : MAT.teja, cara);
        } };
        if (!cu) { trozo(medio); continue; }
        const largo = (v: Vector2) => -v.x * k.tz + v.y * k.tx, agua = (v: Vector2) => 1 - (lado * dist(v.x, v.y)) / k.semi;
        const f0 = (v: Vector2) => (largo(v) - l0) / hf0 - agua(v), f1 = (v: Vector2) => (l1 - largo(v)) / hf1 - agua(v);
        trozo(cortar(cortar(medio, (v) => -f0(v)), (v) => lm - largo(v))); trozo(cortar(cortar(medio, (v) => -f1(v)), (v) => largo(v) - lm)); trozo(cortar(cortar(medio, f0), f1));
      }
    }
    if (f.kt) cCanto.set(f.kt); else cCanto.copy(cTeja).multiplyScalar(0.72); const CANTO = f.ct ?? CANTO_;
    for (let a = 0; a < ancho.length; a++) {
      const p = ancho[a], q = ancho[(a + 1) % ancho.length];
      const dp = dist(p[0], p[1]), dq = dist(q[0], q[1]);
      const trozos: P2[][] = [[p, q]];
      if (dp * dq < 0) {
        const s = dp / (dp - dq);
        const c: P2 = [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
        trozos.splice(0, 1, [p, c], [c, q]);
      }
      const fuera: V3 = [q[1] - p[1], 0, -(q[0] - p[0])];
      // El bajo del alero también se parte en la cumbrera: si no, tapa el piñón con un triángulo pardo.
      const i0 = dentroDe[a], i1 = dentroDe[(a + 1) % ancho.length], e0 = dist(i0[0], i0[1]), e1 = dist(i1[0], i1[1]), si = e0 * e1 < 0 ? e0 / (e0 - e1) : Math.abs(e0) < Math.abs(e1) ? 0 : 1;
      const cima: P2 = [i0[0] + (i1[0] - i0[0]) * si, i0[1] + (i1[1] - i0[1]) * si];
      for (const [u, w] of trozos) {
        const hu = alto(u[0], u[1]), hw = alto(w[0], w[1]);
        if (!(medida && (ladoDe[a] === principal || clase[a] !== 1))) m.quad([u[0], hu - CANTO, u[1]], [w[0], hw - CANTO, w[1]], [w[0], hw, w[1]], [u[0], hu, u[1]], cCanto, fuera);
        // Bajo del alero.
        if (!nave && clase[a] !== 2 && !(medida && ladoDe[a] === principal)) m.quad([u[0], hu - CANTO, u[1]], [w[0], hw - CANTO, w[1]], ...(([x, z]) => [[x[0], alto(x[0], x[1]) - CANTO, x[1]], [z[0], alto(z[0], z[1]) - CANTO, z[1]]] as [V3, V3])([w === q ? i1 : cima, u === p ? i0 : cima] as [P2, P2]), '#8a7a66', [0, -1, 0]);
      }
      if (liso) continue;
      const lon = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (lon < 0.6 || clase[a] !== 1 || (medida && ladoDe[a] === principal) || (agua && f.kt && alto((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) > ale + 0.1)) continue; // con `kt`, los cantos altos de un tejado a un agua van recibidos con mortero
      const vx = (q[0] - p[0]) / lon, vz = (q[1] - p[1]) / lon, nx = vz, nz = -vx, cae = cu || Math.abs(vx * k.tx + vz * k.tz) < 0.45;
      const tj = new Color();
      dm.con(MAT.barro, () => {
        // Canal entre cobijas: cierra el hueco por el que se veía el cielo en picos.
        if (cae) { const o = 0.02, h0 = alto(p[0], p[1]), h1 = alto(q[0], q[1]); dm.quad([p[0] - nx * o, h0 - 0.01, p[1] - nz * o], [q[0] - nx * o, h1 - 0.01, q[1] - nz * o], [q[0] - nx * o, h1 + 0.062, q[1] - nz * o], [p[0] - nx * o, h0 + 0.062, p[1] - nz * o], tj.copy(cTeja).multiplyScalar(0.5), [nx, 0, nz]); }
        // Lado alto de un tejado de una sola agua: la fila de tejas va tumbada a lo largo del borde, como un caballete; de través quedaban de pie, en peine.
        const xm = (p[0] + q[0]) / 2, zm = (p[1] + q[1]) / 2, cima = cae && alto(xm - nx * 0.5, zm - nz * 0.5) < alto(xm, zm) - 0.03;
        if (cima) for (let sv = 0; sv < lon - 0.05; sv += 0.36) {
          const e = (s: number, h: number): V3 => { const t = Math.min(lon, s), x = p[0] + vx * t - nx * 0.07, z = p[1] + vz * t - nz * 0.07; return [x, alto(x, z) + h, z]; };
          teja(dm, e(sv, 0.045), e(sv + 0.42, 0.025), 0.13, tj.copy(cTeja).multiplyScalar(0.8 + azar(a * 3 + sv) * 0.4), 5);
        } else if (cae) for (let sv = 0.1; sv < lon; sv += anchoTeja) {
          const x = p[0] + vx * sv, z = p[1] + vz * sv, r = azar(e.id + a + sv), y = alto(x, z), dn = -(alto(x + nx, z + nz) - alto(x, z));
          teja(dm, [x + nx * (0.05 + r * 0.03), y - dn * 0.05 + 0.015, z + nz * (0.05 + r * 0.03)], [x - nx * 0.5, y + dn * 0.5 + 0.03, z - nz * 0.5], anchoTeja * 0.4, tj.copy(cTeja).multiplyScalar(0.8 + r * 0.45));
        } else for (let sv = 0.2; sv < lon; sv += 0.38) {
          const x = p[0] + vx * sv, z = p[1] + vz * sv, r = azar(e.id + a + sv), sube_ = alto(x + vx * 0.1, z + vz * 0.1) > alto(x, z) ? 1 : -1;
          const u: P2 = [x - vx * 0.22 * sube_ - nx * 0.06, z - vz * 0.22 * sube_ - nz * 0.06], w: P2 = [x + vx * 0.22 * sube_ - nx * 0.06, z + vz * 0.22 * sube_ - nz * 0.06];
          teja(dm, [u[0], alto(u[0], u[1]) + 0.03, u[1]], [w[0], alto(w[0], w[1]) + 0.02, w[1]], 0.1, tj.copy(cTeja).multiplyScalar(0.8 + r * 0.45));
        }
      });
    }
    if (f.bu && f.frente) {
      // Buhardillas sobre la fachada: cuerpo encalado, ventana con marco de piedra y tejadillo a tres aguas.
      const [ax, az, bx, bz] = f.frente, lf = Math.hypot(bx - ax, bz - az), P = new Pared(ax, az, (bx - ax) / lf, (bz - az) / lf, lf);
      if (dentro(ax + P.ux * lf * 0.5 + P.nx, az + P.uz * lf * 0.5 + P.nz, e.p)) { P.nx = -P.nx; P.nz = -P.nz; }
      for (const s of f.bu) {
        const w = 0.72, v = 0.24, d0 = -1.5, d1 = -4.6, y0 = ale + 0.2, y1 = ale + 1.72, y2 = ale + 2.15;
        dm.con(MAT.enfoscado, () => P.caja(dm, s - w, s + w, y0, y1, d1, d0, '#ece9e4'));
        dm.con(MAT.piedra, () => P.caja(dm, s - 0.5, s + 0.5, ale + 0.72, y1 - 0.06, d0, d0 + 0.03, '#cbb592')); dm.con(MAT.persiana, () => P.plano(dm, s - 0.36, s + 0.36, ale + 0.86, y1 - 0.22, d0 + 0.045, '#8a5a34'));
        dm.con(MAT.teja, () => { const A = P.en(s - w - v, y1, d0 + v), B = P.en(s + w + v, y1, d0 + v), C = P.en(s + w + v, y1, d1), D = P.en(s - w - v, y1, d1), Q = P.en(s, y2, d0 - w + 0.1), R = P.en(s, y2, d1); dm.tri(A, B, Q, cTeja, [P.nx, 1, P.nz]); dm.quad(B, C, R, Q, cTeja, [P.ux, 1, P.uz]); dm.quad(D, A, Q, R, cTeja, [-P.ux, 1, -P.uz]); dm.tri(C, D, R, cTeja, [-P.nx, 0, -P.nz]); });
        dm.con(MAT.madera, () => P.caja(dm, s - w - v, s + w + v, y1 - 0.09, y1, d1, d0 + v, '#6a4a35'));
      }
    }
    if (!liso) {
      // Caballete: una fila de tejas a lo largo de la cumbre.
      const rx = -k.tz, rz = k.tx, px = cx - k.tx * dist(cx, cz), pz = cz - k.tz * dist(cx, cz), anc = ancho.flat(), tj = new Color();
      dm.con(MAT.barro, () => { for (let sv = -16; sv < 16; sv += 0.38) {
        const x0 = px + rx * sv, z0 = pz + rz * sv, x1 = x0 + rx * 0.44, z1 = z0 + rz * 0.44;
        if (!dentro(x0, z0, anc) || !dentro(x1, z1, anc) || (cu && Math.min(testero(x0, z0), testero(x1, z1)) < 0.97)) continue;
        teja(dm, [x0, ale + sube + 0.0, z0], [x1, ale + sube - 0.01, z1], 0.13, tj.copy(cTeja).multiplyScalar(0.85 + azar(e.id + sv) * 0.35), 5);
      } });
      // Limas: tejas de caballete en las cuatro esquinas del tejado a cuatro aguas.
      if (cu && (plaza?.limas || f.cf)) dm.con(MAT.barro, () => { for (const ini of [1, -1]) for (const ld of [1, -1]) {
        const en = (q: number): V3 => { const l = (ini > 0 ? l0 : l1) + ini * q * (ini > 0 ? hf0 : hf1), h = k.centro + ld * (1 - q) * k.semi; return [k.tx * h - k.tz * l, ale + sube * q + 0.015, k.tz * h + k.tx * l]; }, n = Math.ceil((k.semi * 1.45) / 0.36);
        for (let i = -2; i < n; i++) { const a = en(i / n), b = en((i + 1.18) / n); if (dentro(a[0], a[2], anc)) teja(dm, a, b, 0.12, tj.copy(cTeja).multiplyScalar(0.85 + azar(i * 7 + ini + ld * 3) * 0.3), 5); }
      } });
      if (!ruina && !f.tn && rnd('ant') < 0.4) { const s = enTejado(e.p, px, pz, k.tx, k.tz, 0.5, 0.05); if (s) { const y = alto(s[0], s[1]); antena(dm, s[0], y < ale + sube - 0.35 ? y : ale + sube, s[1], rnd('an')); } }
    }
  });
  // Los detalles de los monumentos van en la malla general para que la torre se vea desde lejos.
  segmentos.push(...mallaMonumentos(m, m, suelo));
  return { malla: m, segmentos, detalles: [...trozos.values()] };
}

/** Contorno del tejado con el alero de cada tramo. clase: 0 pegado a otra casa, 1 libre, 2 escalón donde el alero se corta contra el vecino. */
function contornoTejado(bordes: { v: number; t: { u: P2; w: P2; libre: boolean }[] }[]) {
  const ts = bordes.flatMap(({ v, t }, a) => t.map(({ u, libre }) => ({ u, a, libre, d: libre ? v : 0.02 }))), n = ts.length;
  const r = ts.map((t) => t.u), ds = ts.map((t) => t.d), fuera = ensancharPor(r, ds);
  const ancho: P2[] = [], dentroDe: P2[] = [], clase: number[] = [], lado: number[] = [];
  ts.forEach((t, k) => {
    const j = (k + n - 1) % n, d0 = ds[j], n1 = normal(r[j], t.u), n2 = normal(t.u, r[(k + 1) % n]);
    if (n1[0] * n2[0] + n1[1] * n2[1] > 0.96 && Math.abs(d0 - t.d) > 0.05) {
      ancho.push([t.u[0] + n1[0] * d0, t.u[1] + n1[1] * d0]); dentroDe.push(t.u); clase.push(2); lado.push(t.a);
      ancho.push([t.u[0] + n2[0] * t.d, t.u[1] + n2[1] * t.d]);
    } else ancho.push(fuera[k]);
    dentroDe.push(t.u); clase.push(t.libre ? 1 : 0); lado.push(t.a);
  });
  return { ancho, dentroDe, clase, lado };
}

function fachada(m: Malla, P: Pared, c: Ctx, principal: boolean) {
  const { f } = c, L = P.L;
  if (L < 1.4) return;
  const g = (s: number) => c.suelo(...(P.en(s, 0, 0.6).filter((_, i) => i !== 1) as [number, number]));

  if (f.pu === 'ciega') return;
  if (principal && f.h) { compuesta(m, P, c, f.h, g); anota(P, c, g); return; }
  for (const o of f.otras ?? []) {
    const [x0, z0, x1, z1] = o.frente, [ex, , ez] = P.en(L, 0, 0);
    const cerca = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz) < 0.3;
    if ((cerca(P.x, P.z, x0, z0) && cerca(ex, ez, x1, z1)) || (cerca(P.x, P.z, x1, z1) && cerca(ex, ez, x0, z0))) {
      compuesta(m, P, c, o.h, g); anota(P, c, g);
      return;
    }
  }

  // Sin foto ni Street View que lo confirme, el muro se queda liso: aquí no se inventan huecos.
}

/** Huecos dibujados, para que scripts/revisar.mjs compruebe umbrales y que nada los tape. */
export const HUECOS: { x: number; z: number; nx: number; nz: number; y0: number; y1: number; puerta: boolean; id: string; w: number }[] = [];
function anota(P: Pared, c: Ctx, g: (s: number) => number) {
  for (const q of c.cortes) { const m = (q.a + q.b) / 2, s = q.b - q.a > 2.5 ? [q.a, m, q.b].reduce((a, b) => (g(b) < g(a) ? b : a)) : m, [x, , z] = P.en(s, 0, 0); HUECOS.push({ x, z, nx: P.nx, nz: P.nz, y0: q.y0, y1: q.y1, puerta: q.y0 - g(s) < 0.4 && q.y1 - q.y0 > 1.6, id: c.e.id, w: q.b - q.a }); }
}

function compuesta(m: Malla, P: Pared, c: Ctx, h: string, g: (s: number) => number) {
  const { e, f, ale } = c, L = P.L, balcon_: typeof balcon = SIN_BALCON.has(e.id) ? () => {} : balcon;
  const filas = h.split('/').map((fila) => fila.trim().split(/\s+/));
  // «P@8.1:1.1:2» = puerta con el centro a 8,1 m del extremo izquierdo, 1,1 m de ancho y, si es balcón, 2 m de vuelo.
  const fijo = (t: string) => { const v = t.split('@')[1]?.split(':').map(Number); return v && { s: L - v[0], w: v[1], b: v[2], y: v.length > 4 ? [v[3], v[4]] : undefined }; };
  // Con «:abajo:arriba» detrás («V@1.8:0.9::1.2:2.4») el hueco va a esa altura sobre la acera, sin reparto por plantas.
  const medido = (t: string, q: { s: number; w: number; b: number; y?: number[] }) => {
    const [a, b] = q.y!, gs = g(q.s), y0 = gs + a, y1 = gs + b;
    if (t === 'P') puertaCasa(m, P, q.s, y0, c, false, false, q.w, true, b - a);
    else if (t !== '_') {
      const v = ventana(m, P, q.s, y0, y1, q.w, c, { reja: t === 'R', persiana: t !== 'v', alfeizar: t !== 'B' && t !== 'v', medida: true });
      if (v && t === 'B') { const h = q.b ? q.b / 2 - 0.28 : 0.5; balcon_(m, P, q.s - h, q.s + h, v.y0, c.mm); }
    }
  };
  const margen = Math.min(0.6, L * 0.12);
  const yB = e.h1 + BAJA;
  const libre = ale - 0.25 - yB;
  const hp = filas.length > 1 ? Math.min(PLANTA, libre / (filas.length - 1)) : PLANTA;
  const caben = hp >= 1.5 ? filas.length : 1 + Math.max(0, Math.floor(libre / 1.5));
  const hq = filas.length > 1 && caben > 1 ? Math.min(PLANTA, libre / (caben - 1)) : PLANTA, fk = hq / PLANTA;
  const corrido = !!f.bc;
  filas.forEach((fila, k) => {
    for (const t of fila) { const q = fijo(t); if (q?.y) medido(t[0], q); }
    const n = fila.length, ancho = (L - 2 * margen) / n;
    const sx = (i: number) => L - margen - (i + 0.5) * ancho;
    if (k >= caben) {
      const ultima = k === filas.length - 1 && fila.every((t) => t[0] === 'v' || t === '_');
      // La foto enseña esta planta y el alero la deja justa: los huecos van pegados al alero, o bajo el pico si es un hastial. Antes se perdían sin avisar.
      if (ultima || k === caben) fila.forEach((tt, i) => {
        const q = fijo(tt), t = tt[0], s = q?.s ?? sx(i); if (q?.y || t === '_') return;
        const mw = (q?.w ?? 0.8) / 2, pico = Math.min(...[s - mw, s + mw].map((v) => { const [x, , z] = P.en(v, 0, 0); return c.techo(x, z); }));
        if (t === 'v' && ale - 0.9 > g(s) + 2.6) { ventana(m, P, s, ale - 1.0, ale - 0.45, q?.w ?? 0.55, c, { persiana: false, alfeizar: false }); return; }
        if (pico > ale + 0.35) {
          const al = t === 'v' ? 0.6 : t === 'B' ? 2.05 : 1.15, y1 = Math.min(pico - 0.3, yB + (k - 1) * PLANTA + 2.05), h = ventana(m, P, s, y1 - al, y1, q?.w ?? (t === 'v' ? 0.55 : 0.85), c, { reja: t === 'R', persiana: t !== 'v', alfeizar: t !== 'B' && t !== 'v', medida: true });
          if (h && t === 'B') balcon_(m, P, h.a - 0.05, h.b + 0.05, h.y0, c.mm); return;
        }
        if (t === 'v' || ale - 0.9 < g(s) + 2.6) return;
        const h = ventana(m, P, s, t === 'B' ? ale - 2.15 : ale - 1.5, ale - 0.3, q?.w ?? 0.85, c, { reja: t === 'R', persiana: true, alfeizar: t !== 'B' });
        if (h && t === 'B') balcon_(m, P, h.a - 0.05, h.b + 0.05, h.y0, c.mm);
      });
      return;
    }
    const balcones: number[] = [];
    fila.forEach((tt, i) => {
      const q = fijo(tt); if (q?.y) return;
      const t = tt[0], s = q?.s ?? sx(i), hueco = q ? 9 : ancho, w = q?.w ?? Math.max(0.5, hueco - 0.3);
      if (k === 0) {
        const gs = g(s);
        // El umbral manda desde el punto más alto de la acera o del firme (15 cm sobre el terreno), para que la calle no se coma la puerta.
        const mw = Math.min(w, 3.2) / 2, gp = Object.keys(DECORADA).some((r) => e.id.startsWith(r)) ? gs : Math.max(gs, Math.min(gs + 0.08, Math.max(g(s - mw), g(s + mw)))) + 0.04 - (f.ub ?? 0);
        if (t === 'O') puertaAbierta(m, P, s, gs, Math.min(2.4, hueco - 0.3), Math.min(2.5, ale - gs - 0.5), c);
        else if (t === 'H') porche(m, P, s, gs, Math.min(1.6, hueco - 0.3), Math.min(2.4, ale - gs - 0.5), c);
        else if (t === 'D') puertaEntornada(m, P, s, gs, Math.min(1.05, hueco - 0.3), Math.min(2.2, ale - gs - 0.5), c);
        else if (t === 'P' && (q?.w ?? 0) > 2.5) porton(m, P, s, gp + 0.06, q!.w, Math.min(f.gh ?? 2.7, ale - gs - 0.5), f.kg ? new Color(f.kg) : c.carp, f.po === 'metal' || f.po === 'hojas', c);
        else if (t === 'P') puertaCasa(m, P, s, gp, c, false, false, q?.w, !!q);
        else if (t === 'A') puertaCasa(m, P, s, gs, c, true, false, q?.w ?? Math.min(2.5, hueco - 0.2), !!q);
        else if (t === 'G' && f.jb && q) { const y1 = gp + (f.gh ?? 2.7) + 0.05; porton(m, P, s, gp + 0.06, w, f.gh ?? 2.7, c.carp, true, c); m.con(MAT.piedra, () => { for (const v of [-1, 1]) for (let i = 0; i * 0.2 < y1 - gp; i++) { const a = s + (v * w) / 2, b = a + v * (i % 2 ? 0.42 : 0.5); P.caja(m, Math.min(a, b), Math.max(a, b), gp - 0.1 + i * 0.2, Math.min(y1, gp + 0.1 + i * 0.2), 0, 0.03, f.jb!); } }); }
        else if (t === 'G') porton(m, P, s, gp + 0.06, q?.w ?? Math.min(f.gw ?? (f.m === 'b' ? 3.6 : 2.6), w), Math.min(f.gh ?? (f.m === 'b' ? 3.6 : 2.7), ale - gs - 0.5), f.kg ? new Color(f.kg) : c.carp, f.po === 'metal' || f.po === 'hojas' || f.m === 'b', c);
        else if (t === 'V' || t === 'R' || t === 'B') ventana(m, P, s, gs + 1.0, gs + 2.2, q?.w ?? Math.min(0.85, w), c, { reja: t === 'R' || (!!f.rj && hueco < 2), persiana: true, alfeizar: true });
        else if (t === 'v') ventana(m, P, s, gs + 1.7, gs + 2.3, Math.min(0.55, w), c, { persiana: false, alfeizar: false });
        else if (t === 'M') mirador_(m, P, s, gs + 0.6, c, q?.w);
        return;
      }
      // Si arriba hay una fila de ventanucos que no cabe con el reparto normal, la fila de debajo baja para dejarle sitio.
      const ultima = filas[filas.length - 1], alta = caben === filas.length - 1 && k === caben - 1 && t !== 'B' && t !== 'M' && ultima.some((x) => x[0] === 'v') && ultima.every((x) => x[0] === 'v' || x === '_');
      const y0_ = yB + (k - 1) * hq, y = alta ? Math.min(y0_, ale - 1.2 - (t === 'v' ? 1.5 : 2.05) * fk) : y0_;
      if (t === 'o') { oculo(m, P, s, Math.min(y + 1.2 * fk, ale - 0.55), (q?.w ?? 0.45) / 2, c); return; }
      if (t === 'B' && hq >= 1.7) {
        ventana(m, P, s, y + 0.02, y + 2.1 * fk, q?.w ?? Math.min(0.95, w), c, { persiana: true, alfeizar: false });
        if (corrido && k === 1) balcones.push(s); else { const b = q?.b ? q.b / 2 - 0.28 : 0.5; balcon_(m, P, s - b, s + b, y, c.mm); }
      } else if (t === 'M' && hq >= 2.3) mirador_(m, P, s, y, c, q?.w);
      else if (t === 'v') ventana(m, P, s, y + 0.9 * fk, y + 1.5 * fk, Math.min(0.6, w), c, { persiana: false, alfeizar: false });
      else if (t !== '_') ventana(m, P, s, y + 0.75 * fk, y + 2.05 * fk, q?.w ?? Math.min(0.85, w), c, { reja: t === 'R', persiana: true, alfeizar: true });
    });
    if (balcones.length && corrido) balcon_(m, P, 0.45, L - 0.45, yB, c.mm);
    else if (balcones.length === 1) balcon_(m, P, balcones[0] - 0.5, balcones[0] + 0.5, yB, c.mm);
    else if (balcones.length > 1) balcon_(m, P, Math.min(...balcones) - 0.5, Math.max(...balcones) + 0.5, yB, c.mm);
  });
}

/** Ventana redonda con su cerco. */
function oculo(m: Malla, P: Pared, s: number, y: number, r: number, c: Ctx) {
  const n = 20, e = (t: number, q: number, d: number) => P.en(s + Math.cos(t) * q, y + Math.sin(t) * q, d), cerco = col(c, y).multiplyScalar(0.86);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2, nn: V3 = [P.nx, 0, P.nz];
    m.con(MAT.vidrio, () => m.tri(e(0, 0, 0.012), e(a, r, 0.012), e(b, r, 0.012), '#20262b', nn));
    m.con(MAT.enfoscado, () => { m.quad(e(a, r, 0.035), e(b, r, 0.035), e(b, r + 0.06, 0.035), e(a, r + 0.06, 0.035), cerco, nn); m.quad(e(a, r, 0.01), e(b, r, 0.01), e(b, r, 0.035), e(a, r, 0.035), cerco, [-P.ux * Math.cos(a), -Math.sin(a), -P.uz * Math.cos(a)]); });
  }
}

type Opciones = { reja?: boolean; persiana?: boolean; alfeizar?: boolean; medida?: boolean };

const col = (c: Ctx, y: number) => (y > c.yAlta - 0.3 ? c.paredAlta : c.pared).clone();
const PERS = ['#e4e1d8', '#d8d2c2', '#8a6a4c', '#b9b7b0', '#5c4433'];

function ventana(m: Malla, P: Pared, s: number, y0: number, y1: number, w: number, c: Ctx, o: Opciones): Hueco | undefined {
  const [xa, , za] = P.en(s - w / 2, 0, 0), [xb, , zb] = P.en(s + w / 2, 0, 0), tope = o.medida ? Math.max(c.ale - 0.25, Math.min(c.techo(xa, za), c.techo(xb, zb)) - 0.15) : c.ale - 0.25;
  if (y1 > tope) { const d = y1 - tope; y0 -= d; y1 -= d; }
  if (w > P.L - 0.3) return;
  s = Math.max(w / 2 + 0.15, Math.min(P.L - w / 2 - 0.15, s)); // junto a la esquina se arrima: antes desaparecía
  if (y1 - y0 < 0.42) y0 = y1 - 0.42;
  // Si choca con el hueco de debajo (puerta en cuesta, planta baja alta), se apoya encima en vez de perderse.
  for (const q of c.cortes) if (q.a < s + w / 2 + 0.02 && q.b > s - w / 2 - 0.02 && q.y0 < y0 && q.y1 > y0 - 0.14 && y1 - q.y1 > 0.55) y0 = q.y1 + 0.14;
  const h: Hueco = { a: s - w / 2, b: s + w / 2, y0, y1 };
  if (c.cortes.some((q) => q.a < h.b + 0.02 && q.b > h.a - 0.02 && q.y0 < h.y1 + 0.02 && q.y1 > h.y0 - 0.02)) return;
  c.cortes.push(h);
  const t = c.rnd('vn' + s.toFixed(1) + y0.toFixed(1)), pers = c.f.kq?.find((k) => Math.abs(P.L - k[0] - s) < 0.4 && (y0 > c.e.h1 + 2.4 ? 1 : 0) === k[1])?.[2] ?? c.f.kp ?? PERS[Math.floor(c.rnd('pc') * PERS.length)];
  const rc = c.f.rc ? (c.f.rc === 'piedra' ? SILLAR_CLARO : c.f.rc) : '';
  if (rc) recercado(m, P, h, 0.14, rc, !o.alfeizar && y1 - y0 > 1.8);
  else if (c.piedra && c.f.rc !== '') m.con(MAT.piedra, () => P.caja(m, h.a - 0.16, h.b + 0.16, y1, y1 + 0.2, 0, 0.02, SILLAR_CLARO));
  ventanaR(c.mm, m, P, h, {
    reja: o.reja, persiana: o.persiana ? c.f.ph ?? PLAZA[c.e.id]?.pers ?? (c.f.e === 'mal' && t < 0.3 ? 0 : t < 0.35 ? 0.98 : t < 0.8 ? 0.25 + t * 0.5 : 0.14) : 0, colorPersiana: pers,
    alfeizar: o.alfeizar ? c.alfeizar : undefined, carp: c.carp, pared: rc ? new Color(rc) : col(c, y0), prof: c.piedra ? 0.26 : 0.19, sem: P.x * 3 + P.z * 5 + s * 7 + y0,
    metal: c.f.pv === 1 || c.rnd('mt') < 0.35,
  });
  return h;
}

function puertaCasa(m: Malla, P: Pared, s: number, g: number, c: Ctx, arco: boolean, escalinata: boolean, ancho = 2.5, exacto = false, alto = 2.35) {
  if (escalinata) { gradas(m, P, s, g); g += 0.51; }
  const oscuro = c.puerta.clone().multiplyScalar(0.7);
  if (arco) {
    const k = Math.max(0.68, Math.min(1, ancho / 2.5));
    const R = 0.85 * k, T = 1.25 * k, yr = g + 3.0 * (0.3 + 0.7 * k) - R, D = 9;
    // Dovelas y jambas de sillar, cada pieza con su tono y su junta, y hoja de tablas de madera con clavos.
    m.con(MAT.piedra, () => {
      for (let i = 0; i < D; i++) { const a = (Math.PI * i) / D + 0.008, b = (Math.PI * (i + 1)) / D - 0.008, t = matiz(SILLAR_CLARO, azar(i * 7 + P.x), 0.08).getStyle(); for (let j = 0; j < 3; j++) { const u = a + ((b - a) * j) / 3, w = a + ((b - a) * (j + 1)) / 3, v = (r: number, q: number, d: number) => P.en(s + Math.cos(q) * r, yr + Math.sin(q) * r, d); m.quad(v(R, u, 0.05), v(T, u, 0.05), v(T, w, 0.05), v(R, w, 0.05), t, [P.nx, 0, P.nz]); m.quad(v(T, u, 0), v(T, u, 0.05), v(T, w, 0.05), v(T, w, 0), t, [P.ux * Math.cos(u), Math.sin(u), P.uz * Math.cos(u)]); m.quad(v(R, u, 0.01), v(R, u, 0.05), v(R, w, 0.05), v(R, w, 0.01), t, [-P.ux * Math.cos(u), -Math.sin(u), -P.uz * Math.cos(u)]); } }
      const n = Math.max(2, Math.round((yr - g) / 0.48)); for (const l of [-1, 1]) for (let i = 0; i < n; i++) { const [a, b] = l < 0 ? [s - T, s - R] : [s + R, s + T]; P.caja(m, a, b, g - 0.3 * +(i === 0) + ((yr - g) * i) / n + 0.006, g + ((yr - g) * (i + 1)) / n - 0.006, 0, 0.05, matiz(SILLAR_CLARO, azar(i * 5 + l + P.x), 0.08).getStyle(), true); }
    });
    // Mortero detrás de las juntas de las dovelas y las jambas: antes se veía la pared.
    m.con(MAT.piedra, () => {
      const v = (r: number, q: number) => P.en(s + Math.cos(q) * r, yr + Math.sin(q) * r, 0.036), Z = 27;
      for (let i = 0; i < Z; i++) { const u = (Math.PI * i) / Z, w = (Math.PI * (i + 1)) / Z; m.quad(v(R, u), v(T, u), v(T, w), v(R, w), '#9d8f73', [P.nx, 0, P.nz]); }
      for (const [x0, x1] of [[s - T, s - R], [s + R, s + T]]) P.plano(m, x0, x1, g - 0.2, yr, 0.036, '#9d8f73');
    });
    // Fondo oscuro: entre tabla y tabla se veía la pared clara.
    P.arco(m, s, 2 * R, g + 0.03, yr + R, 0.012, oscuro);
    m.con(MAT.madera, () => {
      const n = 10; for (let i = 0; i < n; i++) { const a = -R + (2 * R * i) / n + 0.005, b = -R + (2 * R * (i + 1)) / n - 0.005, al_ = (x: number) => yr + Math.sqrt(Math.max(0, R * R - x * x)), t = matiz('#' + c.puerta.getHexString(), azar(i * 3 + P.z), 0.09).getStyle(), M = (a + b) / 2; m.quad(P.en(s + a, g + 0.03, 0.02), P.en(s + M, g + 0.03, 0.02), P.en(s + M, al_(M), 0.02), P.en(s + a, al_(a), 0.02), t, [P.nx, 0, P.nz]); m.quad(P.en(s + M, g + 0.03, 0.02), P.en(s + b, g + 0.03, 0.02), P.en(s + b, al_(b), 0.02), P.en(s + M, al_(M), 0.02), t, [P.nx, 0, P.nz]); }
    });
    P.plano(m, s - 0.012, s + 0.012, g + 0.05, yr + R - 0.02, 0.026, oscuro);
    return;
  }
  const k = c.rnd('ti' + s.toFixed(1)), w = exacto ? ancho : Math.min(ancho, k > 0.75 ? 1.3 : 1.0), h: Hueco = { a: s - w / 2, b: s + w / 2, y0: g + 0.12, y1: Math.min(g + alto, c.ale - 0.3) };
  if (w > P.L - 0.2) return;
  { const d = Math.max(0, 0.1 - h.a) - Math.max(0, h.b - P.L + 0.1); h.a += d; h.b += d; s += d; }
  c.cortes.push(h);
  const rc = c.f.rp ? c.f.rp : c.f.rc ? (c.f.rc === 'piedra' ? SILLAR_CLARO : c.f.rc) : c.piedra && c.f.rc !== '' ? SILLAR_CLARO : '';
  // Puerta acristalada de pared a pared (tipo 5): banda pintada a ras, sin resalto que asome por la esquina.
  if (rc && c.f.pt === 5) m.con(MAT.enfoscado, () => { P.plano(m, Math.max(0.01, h.a - 0.17), h.a, g - 0.1, h.y1 + 0.2, 0.006, rc); P.plano(m, h.b, Math.min(P.L - 0.01, h.b + 0.17), g - 0.1, h.y1 + 0.2, 0.006, rc); P.plano(m, h.a, h.b, h.y1, h.y1 + 0.2, 0.006, rc); });
  else if (rc) recercado(m, P, h, 0.17, rc, true);
  const tp = c.f.pt ?? (c.f.e === 'mal' ? 1 : k < 0.45 ? 0 : k < 0.62 ? 1 : k < 0.85 ? 2 : 3);
  puertaR(c.mm, m, P, h, tp, c.puerta, rc ? new Color(rc) : c.pared.clone(), P.x + s * 3, c.f.kc, c.f.rv === 'adobe' ? '#7d6248' : undefined);
  const xc = s + (c.rnd('ld') < 0.5 ? -1 : 1) * (w / 2 + 0.42);
  c.cont.push([xc, g + 1.35]);
}

function gradas(m: Malla, P: Pared, s: number, g: number) {
  for (let i = 0; i < 3; i++) {
    const R = 2.6 - i * 0.6, y = g + 0.17 * (i + 1), n = 10;
    for (let k = 0; k < n; k++) {
      const a = (Math.PI * k) / n, b = (Math.PI * (k + 1)) / n;
      const pa = P.en(s + Math.cos(a) * R, y, Math.sin(a) * R), pb = P.en(s + Math.cos(b) * R, y, Math.sin(b) * R);
      m.tri(P.en(s, y, 0), pa, pb, SILLAR_CLARO, [0, 1, 0]);
      m.quad([pa[0], y - 0.6, pa[2]], [pb[0], y - 0.6, pb[2]], pb, pa, LOSA, [Math.cos((a + b) / 2) * P.ux + Math.sin((a + b) / 2) * P.nx, 0, Math.cos((a + b) / 2) * P.uz + Math.sin((a + b) / 2) * P.nz]);
    }
  }
  for (const d of [-1, 1]) P.caja(m, s + d * 3.1 - 0.3, s + d * 3.1 + 0.3, g - 0.2, g + 1.1, 0.6, 1.2, SILLAR);
}

function porton(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Color, metal: boolean, x?: Ctx) {
  if (h < 1.5 || !x || P.L < 1.8) return;
  w = Math.min(w, P.L - 0.24); s = Math.max(w / 2 + 0.12, Math.min(P.L - w / 2 - 0.12, s));
  // El umbral queda por encima del terreno en todo el fondo del hueco: así no asoma la hierba por debajo de la hoja.
  let y0 = g + 0.06;
  for (const v of [-0.5, 0, 0.5]) for (const d of [0.05, -0.12, -0.25]) { const [px, , pz] = P.en(s + v * w, 0, d); y0 = Math.max(y0, Math.min(g + 0.18, x.suelo(px, pz) + 0.03)); }
  // Portón ancho en cuesta: la hoja baja hasta el lado bajo de la calle y el firme tapa lo que sobra en el alto; así no queda pared bajo la puerta.
  const y1 = g + h, pie = (sv: number) => { const [px, , pz] = P.en(sv, 0, 0.05); return x.suelo(px, pz); };
  if (w > 2.5) { const bajo = Math.min(pie(s - w / 2), pie(s), pie(s + w / 2)) + 0.15 - Math.min(0, x.f.ub ?? 0); if (y0 - bajo > 0.08) y0 = bajo; }
  const q: Hueco = { a: s - w / 2, b: s + w / 2, y0, y1 };
  x.cortes.push(q);
  portonR(x.mm, m, P, q, metal ? c : c.clone().lerp(new Color('#6b4a30'), 0.25), metal, x.pared.clone(), P.x + s);
}

function puertaEntornada(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Ctx) {
  if (s - w / 2 < 0.3 || s + w / 2 > P.L - 0.3 || h < 1.9) return;
  const s0 = s - w / 2, s1 = s + w / 2, G = 0.35, hoja = c.carp.clone().lerp(new Color('#5b3f2a'), 0.5);
  c.hueco = { s0, s1, y: g + h };
  for (const [a, b] of [[s0 - 0.22, s0], [s1, s1 + 0.22]]) P.caja(m, a, b, g - 0.05, g + h, -G, 0.05, SILLAR_CLARO);
  P.caja(m, s0 - 0.3, s1 + 0.3, g + h, g + h + 0.22, -G, 0.08, '#5e4330');
  P.caja(m, s0 - 0.1, s1 + 0.1, g - 0.05, g + 0.04, -G, 0.12, SILLAR_CLARO);
  P.caja(m, s1 - 0.05, s1, g + 0.04, g + h - 0.03, -G - w + 0.05, -G, hoja);
  for (const [y0, y1] of [[0.25, 0.95], [1.15, h - 0.25]]) P.caja(m, s1 - 0.07, s1 - 0.05, g + y0, g + y1, -G - w + 0.2, -G - 0.15, '#3e2a1c');
}

function porche(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Ctx) {
  if (s - w / 2 < 0.2 || s + w / 2 > P.L - 0.2 || h < 1.9) return;
  const s0 = s - w / 2, s1 = s + w / 2;
  c.hueco = { s0, s1, y: g + h };
  P.caja(m, s1, Math.min(P.L, s1 + 0.5), g - 0.2, g + h + 0.05, -0.02, 0.06, SILLAR_CLARO);
  P.caja(m, s0 - 0.1, s1 + 0.1, g + h, g + h + 0.22, -0.35, 0.05, '#6b4a32');
  P.caja(m, s0 + 0.05, s1 - 0.05, g - 0.2, g + 0.45, -1.45, -1.1, SILLAR_CLARO);
}

function puertaAbierta(m: Malla, P: Pared, s: number, g: number, w: number, h: number, c: Ctx) {
  if (s - w / 2 < 0.4 || s + w / 2 > P.L - 0.4 || h < 1.9) return;
  const s0 = s - w / 2, s1 = s + w / 2, G = 0.35, col = c.carp.clone().lerp(new Color('#5b3f2a'), 0.3);
  c.hueco = { s0, s1, y: g + h };
  P.caja(m, s0 - 0.18, s0, g, g + h + 0.2, -G, 0.06, SILLAR_CLARO);
  P.caja(m, s1, s1 + 0.18, g, g + h + 0.2, -G, 0.06, SILLAR_CLARO);
  P.caja(m, s0 - 0.18, s1 + 0.18, g + h, g + h + 0.25, -G, 0.06, SILLAR_CLARO);
  P.caja(m, s0, s1, g + h - 0.02, g + h, -G, 0, SILLAR_CLARO, true);
  P.caja(m, s0, s0 + 0.06, g, g + h - 0.05, -G - w / 2, -G, col);
  P.caja(m, s1 - 0.06, s1, g, g + h - 0.05, -G - w / 2, -G, col);
}

const SALA_ESTRECHA: Record<string, { margen: number; fondo?: number }> = {};

const SUELO_INTERIOR: Record<string, string> = {};
const PARED_INTERIOR: Record<string, string> = {};
const TECHO_ALTO = new Set<string>();
const TECHO_INTERIOR: Record<string, string> = {};
const ZOCALO_INTERIOR: Record<string, [string, number]> = {};
const SIN_VIGAS = new Set<string>();

const PUERTAS_ENTRE: { a: P2; b: P2; alto: number }[] = [];
function puertasEntre(suelo: (x: number, z: number) => number) {
  return PUERTAS_ENTRE.map(({ a, b, alto }) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * 0.8, nz = (b[0] - a[0]) / L * 0.8;
    const p: P2[] = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
    return { p, y1: Math.max(...p.map(([x, z]) => suelo(x, z))) + 0.1 + alto, alto };
  });
}
const PASOS: { p: P2[]; y1: number; alto?: number }[] = [];
function cortePaso(p: P2, q: P2) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  for (const r of PASOS) {
    const t = recorteSegmento(p, q, r.p);
    if (t && (t[1] - t[0]) * L > 0.3) return { s0: t[0] * L, s1: t[1] * L, y: r.y1, alto: r.alto };
  }
  return null;
}

function recorteSegmento(p: P2, q: P2, r: P2[]): [number, number] | null {
  const cx = r.reduce((t, v) => t + v[0], 0) / r.length, cz = r.reduce((t, v) => t + v[1], 0) / r.length;
  let t0 = 0, t1 = 1;
  for (let k = 0; k < r.length; k++) {
    const a = r[k], b = r[(k + 1) % r.length];
    let nx = -(b[1] - a[1]), nz = b[0] - a[0];
    if ((cx - a[0]) * nx + (cz - a[1]) * nz < 0) { nx = -nx; nz = -nz; }
    const f0 = (p[0] - a[0]) * nx + (p[1] - a[1]) * nz, f1 = (q[0] - a[0]) * nx + (q[1] - a[1]) * nz;
    if (f0 < 0 && f1 < 0) return null;
    if (f0 < 0) t0 = Math.max(t0, f0 / (f0 - f1));
    else if (f1 < 0) t1 = Math.min(t1, f0 / (f0 - f1));
  }
  return t1 - t0 > 1e-3 ? [t0, t1] : null;
}

function pasosDeSalas(eds: Edificio[], suelo: (x: number, z: number) => number) {
  const r: { p: P2[]; y1: number }[] = [];
  for (const e of eds) {
    const sala = SALA_ESTRECHA[e.id], f = e.fachada;
    if (!sala?.fondo || !f?.frente || !f.h) continue;
    const ext = pares(e.p), [x0, z0, x1, z1] = f.frente;
    if (area(ext) < 0) ext.reverse();
    for (let a = 0; a < ext.length; a++) {
      const pa = ext[a], qa = ext[(a + 1) % ext.length];
      const cerca = (u: P2, x: number, z: number) => Math.hypot(u[0] - x, u[1] - z) < 0.3;
      if (!((cerca(pa, x0, z0) && cerca(qa, x1, z1)) || (cerca(pa, x1, z1) && cerca(qa, x0, z0)))) continue;
      const L = Math.hypot(qa[0] - pa[0], qa[1] - pa[1]), ux = (qa[0] - pa[0]) / L, uz = (qa[1] - pa[1]) / L;
      const fila = f.h.split('/')[0].trim().split(/\s+/), i = fila.indexOf('O');
      if (i < 0) break;
      const margen = Math.min(0.6, L * 0.12), hueco = (L - 2 * margen) / fila.length, sc = L - margen - (i + 0.5) * hueco, w = Math.min(2.4, hueco - 0.3);
      const A = sc - w / 2 - sala.margen, B = sc + w / 2 + sala.margen;
      const cx = ext.reduce((t, q) => t + q[0], 0) / ext.length, cz = ext.reduce((t, q) => t + q[1], 0) / ext.length;
      let nx = -uz, nz = ux;
      if ((cx - pa[0]) * nx + (cz - pa[1]) * nz < 0) { nx = -nx; nz = -nz; }
      const P0 = (sv: number, t: number): P2 => [pa[0] + ux * sv + nx * t, pa[1] + uz * sv + nz * t];
      const ins = [P0(A, 0.35), P0(B, 0.35), P0(B, sala.fondo), P0(A, sala.fondo)];
      const gp = suelo(...P0(sc, 0)), y0 = Math.max(gp, ...ins.map(([x, z]) => suelo(x, z))) + 0.06;
      const enc = [P0(A + 0.05, 0.6), P0(B - 0.05, 0.6), P0(B - 0.05, sala.fondo - 0.05), P0(A + 0.05, sala.fondo - 0.05)];
      r.push({ p: enc, y1: Math.max(y0 + 2.8, e.h1 + BAJA - 0.1) });
      break;
    }
  }
  return r;
}

function recortar(poli: P2[], f: (p: P2) => number): P2[] {
  const out: P2[] = [];
  for (let i = 0; i < poli.length; i++) {
    const a = poli[i], b = poli[(i + 1) % poli.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

function interior(m: Malla, ext: P2[], ab: { a: number; s0: number; s1: number; y: number; y0?: number }, e: Edificio, suelo: (x: number, z: number) => number, alturas?: { y0: number; y1: number }, d?: Datos, segs: Segmento[] = []) {
  const G = 0.35;
  let ins = ensanchar(ext, -G);
  const pa = ext[ab.a], qa = ext[(ab.a + 1) % ext.length], La = Math.hypot(qa[0] - pa[0], qa[1] - pa[1]);
  const sala = SALA_ESTRECHA[e.id];
  if (sala !== undefined) {
    const ux = (qa[0] - pa[0]) / La, uz = (qa[1] - pa[1]) / La, sP = (q: P2) => (q[0] - pa[0]) * ux + (q[1] - pa[1]) * uz;
    const a = ab.s0 - sala.margen, b = ab.s1 + sala.margen;
    if (sala.fondo) {
      const cx = ext.reduce((t, q) => t + q[0], 0) / ext.length, cz = ext.reduce((t, q) => t + q[1], 0) / ext.length;
      let nx = -uz, nz = ux;
      if ((cx - pa[0]) * nx + (cz - pa[1]) * nz < 0) { nx = -nx; nz = -nz; }
      const P0 = (s: number, t: number): P2 => [pa[0] + ux * s + nx * t, pa[1] + uz * s + nz * t];
      ins = [P0(a, G), P0(b, G), P0(b, sala.fondo), P0(a, sala.fondo)];
    } else ins = recortar(recortar(ins, (q) => sP(q) - a), (q) => b - sP(q));
    return salaEstrecha(m, ins, ab, pa, ux, uz, a, b, suelo, e, d, segs);
  }
  const gp = suelo(pa[0] + (qa[0] - pa[0]) * ((ab.s0 + ab.s1) / 2 / La), pa[1] + (qa[1] - pa[1]) * ((ab.s0 + ab.s1) / 2 / La));
  const y0 = alturas ? alturas.y0 + 0.02 : Math.max(gp, ...ins.map(([x, z]) => suelo(x, z))) + 0.04;
  const y1 = alturas ? alturas.y1 : TECHO_ALTO.has(e.id) ? e.h1 + alero(e) - 0.3 : Math.max(y0 + 2.8, e.h1 + BAJA - 0.1);
  {
    const P = (sv: number): P2 => [pa[0] + ((qa[0] - pa[0]) * sv) / La, pa[1] + ((qa[1] - pa[1]) * sv) / La];
    abrirSala(d, segs, ins, y0, { u: P(ab.s0), w: P(ab.s1), g: gp }, suelo);
  }
  const PARED = PARED_INTERIOR[e.id] ?? '#e8e1d2', SUELO = SUELO_INTERIOR[e.id] ?? '#9c8a74', TECHO = TECHO_INTERIOR[e.id] ?? (PARED_INTERIOR[e.id] ? '#8a6040' : '#d9d1c1'), VIGA = '#6b4a32', ZI = ZOCALO_INTERIOR[e.id];
  for (let a = 0; a < ins.length; a++) {
    const p = ins[a], q = ins[(a + 1) % ins.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, dentro_: V3 = [-uz, 0, ux];
    const tramo = (sa: number, sb: number, ya: number) => {
      m.quad([p[0] + ux * sb, ya, p[1] + uz * sb], [p[0] + ux * sa, ya, p[1] + uz * sa],
        [p[0] + ux * sa, y1, p[1] + uz * sa], [p[0] + ux * sb, y1, p[1] + uz * sb], PARED, dentro_);
      if (ZI && ya < y0) {
        const ox = -uz * 0.015, oz = ux * 0.015;
        m.quad([p[0] + ux * sb + ox, y0, p[1] + uz * sb + oz], [p[0] + ux * sa + ox, y0, p[1] + uz * sa + oz],
          [p[0] + ux * sa + ox, y0 + ZI[1], p[1] + uz * sa + oz], [p[0] + ux * sb + ox, y0 + ZI[1], p[1] + uz * sb + oz], ZI[0], dentro_);
      }
    };
    if (a === ab.a) {
      const f = L / La;
      tramo(0, ab.s0 * f, y0 - 0.1); tramo(ab.s1 * f, L, y0 - 0.1); tramo(ab.s0 * f, ab.s1 * f, ab.y);
      const at = (sv: number): V3 => [p[0] + ux * sv, 0, p[1] + uz * sv];
      for (const [r0, r1] of [[0, ab.s0 * f], [ab.s1 * f, L]]) if (r1 > r0) {
        const [e0, e1] = [at(r0), at(r1)];
        m.quad([e0[0], y0 - 0.1, e0[2]], [e1[0], y0 - 0.1, e1[2]], [e1[0], y0 + 0.12, e1[2]], [e0[0], y0 + 0.12, e0[2]], '#8a7d6c', dentro_);
      }
      const [u0, w0] = [at(ab.s0 * f), at(ab.s1 * f)], gu = gp - 0.15;
      m.quad([w0[0], gu, w0[2]], [u0[0], gu, u0[2]], [u0[0], y0, u0[2]], [w0[0], y0, w0[2]], '#b9ab92', [uz, 0, -ux]);
      continue;
    }
    const cp = cortePaso(p, q);
    if (cp) {
      tramo(0, cp.s0, y0 - 0.1); tramo(cp.s1, L, y0 - 0.1); tramo(cp.s0, cp.s1, cp.alto ? y0 + cp.alto : cp.y);
      for (const [r0, r1] of [[0, cp.s0], [cp.s1, L]]) if (r1 > r0) {
        const e0 = [p[0] + ux * r0, p[1] + uz * r0], e1 = [p[0] + ux * r1, p[1] + uz * r1];
        m.quad([e0[0], y0 - 0.1, e0[1]], [e1[0], y0 - 0.1, e1[1]], [e1[0], y0 + 0.12, e1[1]], [e0[0], y0 + 0.12, e0[1]], '#8a7d6c', dentro_);
      }
      continue;
    }
    tramo(0, L, y0 - 0.1);
    m.quad([p[0], y0 - 0.1, p[1]], [q[0], y0 - 0.1, q[1]], [q[0], y0 + 0.12, q[1]], [p[0], y0 + 0.12, p[1]], '#8a7d6c', dentro_);
  }
  const v = ins.map(([x, z]) => new Vector2(x, z));
  for (const [i, j, k] of ShapeUtils.triangulateShape(v, [])) {
    const A = ins[i], B = ins[j], C = ins[k];
    m.tri([A[0], y0, A[1]], [C[0], y0, C[1]], [B[0], y0, B[1]], SUELO, [0, 1, 0]);
    m.tri([A[0], y1, A[1]], [B[0], y1, B[1]], [C[0], y1, C[1]], TECHO, [0, -1, 0]);
    m.tri([A[0], y0, A[1]], [B[0], y0, B[1]], [C[0], y0, C[1]], SUELO, [0, 1, 0]);
    m.tri([A[0], y1, A[1]], [C[0], y1, C[1]], [B[0], y1, B[1]], TECHO, [0, -1, 0]);
  }
  if (SIN_VIGAS.has(e.id)) return;
  const [p0, p1] = [ext[ab.a], ext[(ab.a + 1) % ext.length]], ux = (p1[0] - p0[0]) / La, uz = (p1[1] - p0[1]) / La;
  const xs = ins.map(([x, z]) => (x - p0[0]) * ux + (z - p0[1]) * uz), ts = ins.map(([x, z]) => -((x - p0[0]) * uz - (z - p0[1]) * ux));
  const smin = Math.min(...xs), smax = Math.max(...xs), tmax = Math.max(...ts);
  for (let sv = smin + 1.2; sv < smax - 0.6; sv += 1.6) {
    const cx = p0[0] + ux * sv - uz * (tmax / 2), cz = p0[1] + uz * sv + ux * (tmax / 2);
    const vx = -uz, vz = ux, l = tmax, b = 0.09;
    for (const [nx, nz, d0] of [[ux, uz, b], [-ux, -uz, -b]] as const) {
      const ax = cx + ux * d0 - vx * l / 2, az = cz + uz * d0 - vz * l / 2, bx = cx + ux * d0 + vx * l / 2, bz = cz + uz * d0 + vz * l / 2;
      m.quad([ax, y1 - 0.2, az], [bx, y1 - 0.2, bz], [bx, y1, bz], [ax, y1, az], VIGA, [nx, 0, nz]);
    }
    m.quad([cx - ux * b - vx * l / 2, y1 - 0.2, cz - uz * b - vz * l / 2], [cx + ux * b - vx * l / 2, y1 - 0.2, cz + uz * b - vz * l / 2],
      [cx + ux * b + vx * l / 2, y1 - 0.2, cz + uz * b + vz * l / 2], [cx - ux * b + vx * l / 2, y1 - 0.2, cz - uz * b + vz * l / 2], VIGA, [0, -1, 0]);
  }
}

function salaEstrecha(m: Malla, ins: P2[], ab: { s0: number; s1: number; y: number }, pa: P2, ux: number, uz: number, a: number, b: number,
  suelo: (x: number, z: number) => number, e: Edificio, d?: Datos, segs: Segmento[] = []) {
  if (ins.length < 3) return;
  const gp = suelo(pa[0] + ux * (ab.s0 + ab.s1) / 2, pa[1] + uz * (ab.s0 + ab.s1) / 2);
  const y0 = Math.max(gp, ...ins.map(([x, z]) => suelo(x, z))) + 0.06, y1 = Math.max(y0 + 2.8, e.h1 + BAJA - 0.1);
  abrirSala(d, segs, ins, y0, { u: [pa[0] + ux * ab.s0, pa[1] + uz * ab.s0], w: [pa[0] + ux * ab.s1, pa[1] + uz * ab.s1], g: gp }, suelo);
  const sP = (q: P2) => (q[0] - pa[0]) * ux + (q[1] - pa[1]) * uz;
  const enPuerta = (q: P2, r: P2) => Math.abs(-((q[0] - pa[0]) * uz - (q[1] - pa[1]) * ux)) < 0.6 && Math.abs(-((r[0] - pa[0]) * uz - (r[1] - pa[1]) * ux)) < 0.6;
  const cx = ins.reduce((t, q) => t + q[0], 0) / ins.length, cz = ins.reduce((t, q) => t + q[1], 0) / ins.length;
  for (let i = 0; i < ins.length; i++) {
    const p = ins[i], q = ins[(i + 1) % ins.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1e-3) continue;
    const nx = cx - (p[0] + q[0]) / 2, nz = cz - (p[1] + q[1]) / 2, dn: V3 = [nx, 0, nz];
    const pared = (u: P2, w: P2, ya: number) => m.quad([u[0], ya, u[1]], [w[0], ya, w[1]], [w[0], y1, w[1]], [u[0], y1, u[1]], '#e8e1d2', dn);
    if (enPuerta(p, q)) {
      const at = (s: number): P2 => { const f = (s - sP(p)) / (sP(q) - sP(p)); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
      const lo = Math.min(sP(p), sP(q)), hi = Math.max(sP(p), sP(q));
      if (ab.s0 > lo) pared(at(lo), at(ab.s0), y0 - 0.1);
      if (ab.s1 < hi) pared(at(ab.s1), at(hi), y0 - 0.1);
      pared(at(ab.s0), at(ab.s1), ab.y);
      const [u0, w0] = [at(ab.s0), at(ab.s1)], gu = Math.min(gp, suelo(u0[0], u0[1]), suelo(w0[0], w0[1])) - 0.1;
      m.quad([u0[0], gu, u0[1]], [w0[0], gu, w0[1]], [w0[0], y0, w0[1]], [u0[0], y0, u0[1]], '#b9ab92', [-dn[0], 0, -dn[2]]);
      for (const [r0, r1] of [[lo, ab.s0], [ab.s1, hi]]) if (r1 > r0) {
        const [e0, e1] = [at(r0), at(r1)];
        m.quad([e0[0], y0 - 0.1, e0[1]], [e1[0], y0 - 0.1, e1[1]], [e1[0], y0 + 0.12, e1[1]], [e0[0], y0 + 0.12, e0[1]], '#8a7d6c', dn);
      }
      continue;
    } else pared(p, q, y0 - 0.1);
    m.quad([p[0], y0 - 0.1, p[1]], [q[0], y0 - 0.1, q[1]], [q[0], y0 + 0.12, q[1]], [p[0], y0 + 0.12, p[1]], '#8a7d6c', dn);
  }
  void a; void b;
  const v = ins.map(([x, z]) => new Vector2(x, z));
  const horario = ShapeUtils.isClockWise(v);
  for (const [i, j, k] of ShapeUtils.triangulateShape(v, [])) {
    const [A, B, C] = horario ? [ins[i], ins[k], ins[j]] : [ins[i], ins[j], ins[k]];
    m.tri([A[0], y0, A[1]], [C[0], y0, C[1]], [B[0], y0, B[1]], '#a39b8e', [0, 1, 0]);
    m.tri([A[0], y1, A[1]], [B[0], y1, B[1]], [C[0], y1, C[1]], '#d9d1c1', [0, -1, 0]);
  }
}

function balcon(m: Malla, P: Pared, s0: number, s1: number, y: number, mm: Malla = m) {
  balconR(m, mm, P, s0, s1, y, LOSA);
}

function mirador_(m: Malla, P: Pared, s: number, y: number, c: Ctx, ancho?: number) {
  if (ancho) {
    // Con el ancho leído en la foto: cierre de aluminio blanco acristalado de arriba abajo, también por los costados.
    const a = Math.max(0.1, s - ancho / 2), b = Math.min(P.L - 0.1, s + ancho / 2), d = 0.62, y1 = Math.min(y + 2.25, c.ale - 0.12), B = '#eceae4', n = Math.max(2, Math.round((b - a) / 0.65)), f = 0.03;
    c.mm.con(MAT.enfoscado, () => P.caja(c.mm, a - 0.1, b + 0.1, y - 0.18, y, 0, d + 0.12, ENCALADO));
    m.con(MAT.vidrio, () => { P.plano(m, a, b, y, y1, d - 0.02, CRISTAL); for (const v of [a + 0.01, b - 0.01]) P.caja(m, v - 0.005, v + 0.005, y, y1, 0, d - 0.03, CRISTAL); });
    m.con(MAT.plastico, () => {
      for (let i = 0; i <= n; i++) { const v = a + ((b - a) * i) / n; P.caja(m, v - f, v + f, y, y1, d - 0.05, d + 0.01, B); }
      for (const h of [y, y + 0.85, y1 - 0.08]) { P.caja(m, a - f, b + f, h, h + 0.08, d - 0.05, d + 0.015, B, true); for (const v of [a, b]) P.caja(m, v - f, v + f, h, h + 0.08, 0, d - 0.05, B, true); }
      P.caja(m, a - 0.08, b + 0.08, y1, y1 + 0.1, 0, d + 0.1, B, true);
    });
    return;
  }
  const w = 1.8, d = 0.6, h = 2.25;
  if (s - w / 2 < 0.2 || s + w / 2 > P.L - 0.2) return;
  P.caja(m, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.2, y, 0, d + 0.1, LOSA);
  P.caja(m, s - w / 2, s + w / 2, y, y + h, 0, d, c.f.mp ? SILLAR_CLARO : ENCALADO, false);
  for (let i = 0; i < 3; i++) {
    const a = s - w / 2 + 0.08 + (i * (w - 0.16)) / 3, b = a + (w - 0.16) / 3 - 0.06;
    if (c.f.mp) P.plano(m, a - 0.04, b + 0.04, y + 0.81, y + h - 0.08, d + 0.005, c.carp);
    P.plano(m, a, b, y + 0.85, y + h - 0.12, d + 0.01, CRISTAL);
  }
  P.caja(m, s - w / 2 - 0.08, s + w / 2 + 0.08, y + h, y + h + 0.14, 0, d + 0.1, c.carp);
}

function cornisa(m: Malla, P: Pared, ale: number, tipo: string, vuelo: number, pendiente: number, t: number) {
  const L = P.L;
  m.mat = tipo === 'madera' ? MAT.madera : MAT.enfoscado;
  if (tipo === 'madera') {
    const y = ale - pendiente * vuelo - 0.03;
    P.caja(m, 0, L, y - 0.035, y, 0, vuelo - 0.02, MADERA, true);
    for (let x = 0.3; x < L - 0.1; x += 0.55) P.caja(m, x - 0.055, x + 0.055, y - 0.2, y - 0.035, 0, vuelo - 0.08, MADERA, true);
  } else if (tipo === 'ladrillo') {
    const col = t < 0.45 ? ENCALADO : ['#b78a62', '#a9775a', '#c2a27c'][Math.floor(t * 97) % 3];
    for (let i = 0; i < 3; i++) P.caja(m, 0, L, ale - 0.42 + i * 0.13, ale - 0.3 + i * 0.13, 0, 0.06 * (i + 1), col, true);
    if (t > 0.5) for (let x = 0.12; x < L - 0.1; x += 0.24) P.caja(m, x - 0.06, x + 0.06, ale - 0.55, ale - 0.42, 0, 0.09, col, true);
  } else {
    P.caja(m, 0, L, ale - 0.32, ale - 0.04, 0, 0.26, ENCALADO, true);
  }
  m.mat = MAT.liso;
}

/** Máquina exterior de aire acondicionado sobre dos escuadras. */
function aire(m: Malla, P: Pared, y: number) {
  const s = Math.min(P.L - 0.6, P.L * 0.72);
  m.con(MAT.metal, () => {
    P.caja(m, s - 0.42, s + 0.42, y, y + 0.58, 0.08, 0.38, '#e6e5df');
    for (const o of [-0.3, 0.3]) P.caja(m, s + o - 0.02, s + o + 0.02, y - 0.05, y, 0, 0.4, '#8d8f90');
    for (let k = 0; k < 7; k++) P.caja(m, s - 0.3, s + 0.18, y + 0.08 + k * 0.065, y + 0.1 + k * 0.065, 0.38, 0.39, '#4b4d4f');
  });
}

/** Sitio para una chimenea o antena junto a la cumbre con toda la base (semilado `r`) sobre la planta: el de siempre si vale, y si no el más próximo a lo largo de la cumbre. */
function enTejado(planta: Edificio['p'], x: number, z: number, tx: number, tz: number, sep: number, r: number): P2 | null {
  const cabe = (a: number, b: number, r: number) => [[r, r], [-r, r], [r, -r], [-r, -r]].every(([i, j]) => dentro(a + i, b + j, planta));
  for (const q of [r, r * 0.6, 0.05]) {
    let mejor: P2 | null = null, dm = 1e9;
    for (let s = -14; s <= 14; s += 0.25) for (let w = -5; w <= 5; w += 0.25) { const d = Math.hypot(s, w > 0 ? w : w - 0.1) + Math.abs(w) * 0.5; if (d >= dm) continue; const a = x + tx * (sep + w) - tz * s, b = z + tz * (sep + w) + tx * s; if (cabe(a, b, q)) { dm = d; mejor = [a, b]; } }
    if (mejor) return mejor;
  }
  return null;
}

function chimenea(m: Malla, x: number, z: number, y: number, col: string) {
  const anillo = (r0: number, r1: number, y0: number, y1: number, n: number, a0: number, c: string) => {
    for (let k = 0; k < n; k++) {
      const a = a0 + (2 * Math.PI * k) / n, b = a0 + (2 * Math.PI * (k + 1)) / n, am = (a + b) / 2;
      m.quad([x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], [x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0],
        [x + Math.cos(b) * r1, y1, z + Math.sin(b) * r1], [x + Math.cos(a) * r1, y1, z + Math.sin(a) * r1], c, [Math.cos(am), 0, Math.sin(am)]);
    }
  };
  anillo(0.55, 0.55, y - 0.6, y + 0.45, 4, Math.PI / 4, col);
  anillo(0.55, 0.38, y + 0.45, y + 0.55, 4, Math.PI / 4, col);
  anillo(0.36, 0.2, y + 0.55, y + 1.6, 8, 0, col);
  anillo(0.3, 0.3, y + 1.6, y + 1.72, 6, 0, '#6e6a64');
  for (let k = 0; k < 6; k++) {
    const a = (2 * Math.PI * k) / 6, b = (2 * Math.PI * (k + 1)) / 6;
    m.tri([x, y + 1.85, z], [x + Math.cos(a) * 0.3, y + 1.72, z + Math.sin(a) * 0.3], [x + Math.cos(b) * 0.3, y + 1.72, z + Math.sin(b) * 0.3], '#6e6a64', [0, 1, 0]);
  }
}

function ensanchar(r: [number, number][], d: number): [number, number][] { return ensancharPor(r, r.map(() => d)); }
/** Separa cada lado `ds[k]` metros hacia fuera y vuelve a cortar las esquinas. */
function ensancharPor(r: [number, number][], ds: number[]): [number, number][] {
  const n = r.length;
  return r.map((p, k) => {
    const n1 = normal(r[(k + n - 1) % n], p), n2 = normal(p, r[(k + 1) % n]), d1 = ds[(k + n - 1) % n], d2 = ds[k];
    const det = n1[0] * n2[1] - n1[1] * n2[0];
    if (Math.abs(det) < 0.25) { const d = Math.max(d1, d2), x = n1[0] + n2[0], z = n1[1] + n2[1], l = Math.hypot(x, z) || 1; return [p[0] + (x / l) * d, p[1] + (z / l) * d]; }
    let x = (d1 * n2[1] - d2 * n1[1]) / det, z = (d2 * n1[0] - d1 * n2[0]) / det;
    const l = Math.hypot(x, z), tope = 2 * Math.max(Math.abs(d1), Math.abs(d2));
    if (l > tope && l > 0) { x *= tope / l; z *= tope / l; }
    return [p[0] + x, p[1] + z];
  });
}
function normal(a: [number, number], b: [number, number]): [number, number] {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return [dz / l, -dx / l];
}

function pares(p: number[]): P2[] {
  const r: [number, number][] = [];
  for (let k = 0; k < p.length; k += 2) r.push([p[k], p[k + 1]]);
  return r;
}

function cortar(poli: Vector2[], f: (v: Vector2) => number): Vector2[] {
  const r: Vector2[] = [];
  for (let k = 0; k < poli.length; k++) {
    const a = poli[k], b = poli[(k + 1) % poli.length];
    const fa = f(a), fb = f(b);
    if (fa >= 0) r.push(a);
    if ((fa >= 0) !== (fb >= 0)) r.push(a.clone().lerp(b, fa / (fa - fb)));
  }
  return r;
}
