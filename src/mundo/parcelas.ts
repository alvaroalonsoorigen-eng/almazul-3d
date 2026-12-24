/** Parcelas sin edificar: suelo leído en la foto aérea del IGN (scripts/parcelas.json, que escribe scripts/suelos.py en pueblo.json). */
import { type Datos } from '../datos';
import { manto } from './calles';
import { Malla, MAT, matiz } from './malla';

/** prado: hierba verde; seco: hierba agostada; rastrojo: paja clara; solar: tierra y grava; claro: patio de hormigón. */
export type SueloParcela = { t: 'prado' | 'seco' | 'rastrojo' | 'solar' | 'claro'; p: number[] };
const MANTO = { prado: ['#56603f', MAT.hierba], seco: ['#67604a', MAT.hierba], rastrojo: ['#8f7f60', MAT.hierba], solar: ['#a48f76', MAT.tierra], claro: ['#aca395', MAT.hormigon] } as const;

export function mallaParcelas(d: Datos) {
  const m = new Malla();
  (d.parcelas ?? []).forEach((s, n) => { const [c, mat] = MANTO[s.t]; m.con(mat, () => manto(m, d, s.p, [], s.t === 'claro' ? 0.06 : 0.045, matiz(c, ((n * 7) % 10) / 10, 0.05))); });
  return m;
}
