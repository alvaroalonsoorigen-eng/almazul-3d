import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { type BufferGeometry, Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { azar, type Datos } from '../datos';
import { TACTIL, entrada } from '../entrada';
import { abeto, arbol, type Especie, materialFollaje, viento } from './follaje';

/** Una entrada por especie de arboleda.ts, en metros reales: así el tamaño de la hoja no depende de la talla del árbol. */
const E: Especie[] = [
  { alto: 2.1, copa: [1.3, 1, 1.3], tronco: 1, grueso: 0.09, verde: '#b3c274', corteza: '#5d4c3c', celda: 1, ramos: 85, tam: 0.45, ramas: 6, lobulo: 0.2 },
  { alto: 6, copa: [3.2, 3.6, 3.2], tronco: 2.8, grueso: 0.19, verde: '#a9bd68', corteza: '#6d5d49', celda: 0, ramos: 190, tam: 0.95, ramas: 7, lobulo: 0.24 },
  { alto: 9, copa: [2.1, 6.4, 2.1], tronco: 3, grueso: 0.18, verde: '#b9c971', corteza: '#8b8574', celda: 0, ramos: 220, tam: 0.85, ramas: 6, lobulo: 0.14 },
  { alto: 6.4, copa: [0.9, 6.3, 0.9], tronco: 2.6, grueso: 0.13, verde: '#6d8a5a', corteza: '#5d4c3c', celda: 2, ramos: 200, tam: 0.5, ramas: 0 },
  { alto: 5, copa: [2.8, 3.1, 2.8], tronco: 1.6, grueso: 0.2, verde: '#7d9a62', corteza: '#5a4736', celda: 2, ramos: 230, tam: 0.8, ramas: 6, lobulo: 0.18 },
  { alto: 7.8, copa: [5.3, 4.6, 5.3], tronco: 2.8, grueso: 0.32, verde: '#a8bb68', corteza: '#6f6252', celda: 0, ramos: 460, tam: 1.1, ramas: 9, lobulo: 0.22 },
  { alto: 5, copa: [2.7, 4.9, 2.7], tronco: 1.7, grueso: 0.2, verde: '#6f8f52', corteza: '#5a4736', celda: 2, ramos: 300, tam: 0.8, ramas: 0, lobulo: 0.12 },
];
const MAX = 260;

export function Arboles({ datos, suelo }: { datos: Datos; suelo: (x: number, z: number) => number }) {
  const tipos = useMemo(() => {
    const de = (t: number) => (datos.arboles ?? []).filter((a) => a[3] === t);
    return [...E.map((e, t) => ({ r: e.copa[0] + e.tam * 0.4, h: e.alto + e.copa[1] + e.tam * 0.3, cerca: arbol(e, true, 11 + t), lejos: arbol(e, false, 11 + t), lista: de(t) })),
      { r: 0.95, h: 3.95, cerca: abeto(true, '#a9c6c1'), lejos: abeto(false, '#a9c6c1'), lista: de(E.length) }];
  }, [datos]);
  useFrame((_, dt) => { viento.value += Math.min(dt, 0.1); });
  return <>{tipos.map((t, i) => t.lista.length > 0 && <Tipo key={i} {...t} suelo={suelo} />)}</>;
}

/** r y h: radio de copa y altura del modelo; cada árbol trae los suyos en `lista` ([x, z, radio, especie, altura]). */
function Tipo({ cerca, lejos, r: r0, h: h0, lista, suelo }: { cerca: BufferGeometry; lejos: BufferGeometry; r: number; h: number; lista: number[][]; suelo: (x: number, z: number) => number }) {
  const a = useRef<InstancedMesh>(null), b = useRef<InstancedMesh>(null), ult = useRef(new Vector3(1e9, 0, 0));
  const { camera } = useThree();
  const R = TACTIL ? 24 : 45, FIN = TACTIL ? 450 : 900;
  const { m, c } = useMemo(() => {
    const m = new Float32Array(lista.length * 16), c = new Float32Array(lista.length * 3), mt = new Matrix4(), q = new Quaternion(), eje = new Vector3(0, 1, 0), k = new Color();
    lista.forEach(([x, z, r, , h], i) => {
      const t = azar(x * 31 + z), s = r / r0;
      q.setFromAxisAngle(eje, t * Math.PI * 2);
      mt.compose(new Vector3(x, suelo(x, z), z), q, new Vector3(s, h / h0, s)).toArray(m, i * 16);
      k.setRGB(0.86 + azar(z * 3 + x) * 0.3, 0.88 + t * 0.24, 0.85 + t * 0.15).toArray(c, i * 3);
    });
    return { m, c };
  }, [lista, suelo, r0, h0]);
  const reparte = () => {
    const A = a.current, B = b.current;
    if (!A || !B) return;
    const { x, z } = camera.position; let na = 0, nb = 0;
    for (let i = 0; i < lista.length; i++) {
      const d = Math.hypot(lista[i][0] - x, lista[i][1] - z);
      if (d > FIN * entrada.nivel) continue;
      const cer = d < R * entrada.nivel && na < MAX, im = cer ? A : B, k = cer ? na++ : nb++;
      im.instanceMatrix.array.set(m.subarray(i * 16, i * 16 + 16), k * 16); im.instanceColor!.array.set(c.subarray(i * 3, i * 3 + 3), k * 3);
    }
    A.count = na; B.count = nb;
    for (const im of [A, B]) { im.instanceMatrix.needsUpdate = true; im.instanceColor!.needsUpdate = true; }
    ult.current.copy(camera.position);
  };
  useLayoutEffect(() => {
    for (const im of [a.current, b.current]) if (im && !im.instanceColor) im.setColorAt(im.instanceMatrix.count - 1, new Color(1, 1, 1));
    reparte();
  }, [m]);
  useFrame(() => { if (Math.hypot(camera.position.x - ult.current.x, camera.position.z - ult.current.z) > 9) reparte(); });
  const mat = materialFollaje();
  return <>
    <instancedMesh name="arboles" ref={a} args={[cerca, mat, Math.min(MAX, lista.length)]} castShadow receiveShadow frustumCulled={false} />
    <instancedMesh name="arboles" ref={b} args={[lejos, mat, lista.length]} receiveShadow frustumCulled={false} />
  </>;
}
