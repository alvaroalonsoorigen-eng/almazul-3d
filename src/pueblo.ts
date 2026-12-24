import type { Lugar } from './entrada';

type Acera = { ancho: number; alto: number; color: string; mat: 'hormigon' | 'adoquin' | 'baldosa'; firme: number };
type Firme = { color: string; mat: 'asfalto' | 'hormigon' | 'adoquin' | 'tierra'; sobre: number };
/** Todo lo que cambia de un pueblo a otro. El resto del motor es común. */
export const PUEBLO: {
  nombre: string; clave: string; sub: string; escudo: string; creditoEscudo: string; saltos: string;
  inicio: { x: number; z: number; yaw: number; pitch: number } | null; lugares: Lugar[];
  /** Calles o puntos que se cargan en 2K al acercarse. */
  fino: { calles: RegExp; puntos: [number, number][] };
  firmes: [RegExp, Firme][]; aceras: [RegExp, Acera][];
  /** Página «Qué ver en…» del propio paseo. */
  guia?: string;
} = {
  guia: './que-ver-en-almazul/',
  nombre: 'Almazul', clave: 'almazul', sub: 'Campo de Gómara, Soria', escudo: 'Emblema de Almazul 3D', creditoEscudo: 'El emblema es un dibujo propio de este proyecto, no el escudo oficial.',
  saltos: 'la plaza Mayor, la iglesia, el frontón y otras calles',
  inicio: { x: -101.5, z: -62.5, yaw: -62, pitch: 6 },
  lugares: [
    { nombre: 'Ayuntamiento', que: 'Plaza Mayor', x: -97.5, z: -66, yaw: -62, pitch: 9 },
    { nombre: 'Iglesia de Nuestra Señora de la Blanca', que: 'Torre, pórtico y atrio', x: -49.5, z: 8.5, yaw: -4, pitch: 19 },
    { nombre: 'Centro Social', que: 'Plaza Mayor', x: -96, z: -61, yaw: 57, pitch: 6 },
    { nombre: 'Frontón', que: 'Junto a la iglesia', x: -27.5, z: 25.5, yaw: 12, pitch: 9 },
    { nombre: 'Parque infantil', que: 'Plaza Mayor', x: -92.5, z: -57.5, yaw: 108, pitch: 1 },
    { nombre: 'Calle las Colmenas, 54', que: 'Casa rosa de dos cuerpos', x: -37.2, z: -179.4, yaw: -92, pitch: 6 },
    { nombre: 'Pista deportiva', que: 'Calle las Colmenas', x: -119.5, z: -146, yaw: 75, pitch: 2 },
    { nombre: 'Calle Real', que: 'Hacia la parte alta', x: -19, z: -63, yaw: -68, pitch: 5 },
    { nombre: 'Calle San Pedro', que: 'Casas de piedra', x: 13, z: -18.5, yaw: -58, pitch: 5 },
    { nombre: 'Calle del Hospital', que: 'Casa de los dos escudos', x: -4, z: -126.6, yaw: 0, pitch: 12 },
    { nombre: 'Ermita de la Soledad', que: 'Siglo XVII, camino de Mazaterón', x: 24.6, z: 256.5, yaw: -27, pitch: 7 },
  ],
  fino: { calles: /^Calle Real$/, puntos: [[-97, -66], [-85, -90], [-58, -8], [-40, 6], [-22, -14], [-30, 18], [-110, -52], [-145, -150], [13, -18], [28, -30], [-4, -128], [25, 250], [34, 238], [-24, -179], [-34, -180], [-46, -178]] },
  firmes: [
    [/^Calle Real$/, { color: '#6b6966', mat: 'asfalto', sobre: 0.15 }],
    [/Castillo/, { color: '#747270', mat: 'asfalto', sobre: 0.14 }],
    [/Soledad/, { color: '#7a7875', mat: 'asfalto', sobre: 0.14 }],
    [/Colmenas/, { color: '#706d6a', mat: 'asfalto', sobre: 0.14 }],
    [/San Pedro/, { color: '#7d7872', mat: 'asfalto', sobre: 0.15 }],
    [/Carralgarbe/, { color: '#7d7872', mat: 'asfalto', sobre: 0.14 }],
    [/Plaza Mayor/, { color: '#aba396', mat: 'hormigon', sobre: 0.1 }],
    [/Hospital/, { color: '#aba396', mat: 'hormigon', sobre: 0.13 }],
  ],
  aceras: [],
};
