/** Parcelas sin edificar: suelo leído en la foto aérea del IGN (scripts/parcelas.json, que escribe scripts/suelos.py en pueblo.json). */
import { alturaFirme as alturaSuelo, caja, dentro, type Datos } from '../datos';
import { manto } from './calles';
import { alturaFina, fina } from './remates';
import { Malla, MAT, matiz } from './malla';

/** prado: hierba verde; seco: hierba agostada; rastrojo: paja clara; solar: tierra y grava; labrado: tierra roja recién arada; sembrado: cereal verde; cuneta: hierba alta y oscura; claro: patio de hormigón. */
export type SueloParcela = { t: 'prado' | 'seco' | 'rastrojo' | 'solar' | 'labrado' | 'sembrado' | 'cuneta' | 'claro'; p: number[] };
/** Color, material y parte cubierta de hierba (0 a 1). */
const MANTO = {
  prado: ['#5f6446', MAT.parcela, 0.84], seco: ['#7d745b', MAT.parcela, 0.55], rastrojo: ['#978a6c', MAT.parcela, 0.74],
  solar: ['#a48f76', MAT.parcela, 0.14], labrado: ['#8f6a55', MAT.parcela, 0.05], sembrado: ['#667a3c', MAT.parcela, 0.95], cuneta: ['#4d5636', MAT.parcela, 0.9], claro: ['#9e8b75', MAT.hormigon, 0],
} as const;

const CAJAS = new WeakMap<Datos, { s: SueloParcela; b: ReturnType<typeof caja> }[]>();
/** Suelo de la parcela que hay en un punto, para que el arcén de la calle tome su color. */
export function orillaEn(d: Datos, x: number, z: number): [string, number, number] | null {
  let l = CAJAS.get(d); if (!l) CAJAS.set(d, l = (d.parcelas ?? []).map((s) => ({ s, b: caja(s.p) })));
  const q = l.find(({ s, b }) => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && dentro(x, z, s.p)); if (!q) return null;
  const [c, mat, cubre] = MANTO[q.s.t]; return [c, mat, cubre];
}

export function mallaParcelas(d: Datos) {
  const m = new Malla();
  (d.parcelas ?? []).forEach((s, n) => {
    const [c, mat, cubre] = MANTO[s.t], giro = m.giro; m.giro = cubre;
    const b = caja(s.p), junto = s.t === 'prado' && b.x0 > -20 && b.x1 < 90 && b.z0 > 150 && b.z1 < 365; // la hierba de la Soledad y de la SO-350 es una sola: mismo tono, sin costura entre piezas
    m.con(mat, () => manto(m, d, s.p, [], s.t === 'claro' ? 0.06 : 0.045, matiz(c, junto ? 0.5 : ((n * 7) % 10) / 10, 0.05), d.casco.paso, b.x1 > 30 && b.x0 < 40 && b.z1 > 299 && b.z0 < 310 ? (x, z) => (fina(x, z) ? alturaFina(d, x, z) : alturaSuelo(d, x, z)) : undefined)); m.giro = giro;
  });
  return m;
}

const ruido = (a: number, b: number) => { const s = Math.sin(a * 91.7 + b * 247.3) * 43758.5453; return s - Math.floor(s); };
/** Hierba de las parcelas: separación entre matas y reparto (hierba alta, mata verde; el resto, mata seca baja). */
const HIERBA = { prado: [1.75, 0.42, 0.4], seco: [1.75, 0.34, 0.06], rastrojo: [2.3, 0.12, 0], solar: [3, 0.16, 0.05], labrado: [6, 0.05, 0], sembrado: [4, 0, 0.08], cuneta: [1.3, 0.5, 0.45] } as const;
/** Matas sueltas de las parcelas vacías, [x, z, talla], lejos de paredes y tapias. En los patios de hormigón, ninguna. */
export function matasParcelas(d: Datos): number[][] {
  const out: number[][] = [], casas = d.edificios.map((e) => ({ p: e.p, b: caja(e.p) }));
  const lineas = [...(d.tapias ?? []), ...d.edificios.map((e) => [...e.p, e.p[0], e.p[1]])];
  const roza = (x: number, z: number, m: number) => lineas.some((t) => { for (let k = 0; k + 3 < t.length; k += 2) {
    const ax = t[k], az = t[k + 1], ux = t[k + 2] - ax, uz = t[k + 3] - az, v = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1)));
    if (Math.hypot(ax + ux * v - x, az + uz * v - z) < m) return true;
  } return false; });
  for (const s of d.parcelas ?? []) {
    if (s.t === 'claro') continue;
    const [sep, alta, verde] = HIERBA[s.t], b = caja(s.p);
    for (let z = b.z0 + sep / 2; z < b.z1; z += sep) for (let x = b.x0 + sep / 2; x < b.x1; x += sep) {
      const px = x + (ruido(x, z) - 0.5) * sep * 0.95, pz = z + (ruido(z, x) - 0.5) * sep * 0.95, r = ruido(px * 1.7, pz);
      // Corros: donde el ruido lento es bajo no nace nada y queda la calva de tierra.
      if (Math.sin(px * 0.41 + 1.3) + Math.sin(pz * 0.37 + px * 0.13) < -0.75) continue;
      if (!dentro(px, pz, s.p) || casas.some(({ p, b: q }) => px > q.x0 && px < q.x1 && pz > q.z0 && pz < q.z1 && dentro(px, pz, p)) || roza(px, pz, 0.5)) continue;
      out.push([px, pz, r < alta ? 0.9 : r < alta + verde ? 1 : 0]);
    }
  }
  return out;
}
