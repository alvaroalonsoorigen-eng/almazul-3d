import { DataArrayTexture, DoubleSide, LinearMipmapLinearFilter, MeshStandardMaterial, RGBAFormat, RepeatWrapping, SRGBColorSpace, Texture, UnsignedByteType, Vector4, type WebGLRenderer } from 'three';

import ORTO from './orto.json';
import { TACTIL } from '../entrada';
import { RECUADRO, mapaPlaza } from './mapaplaza';
import { baja } from '../baja';
import Apila from './apila.worker?worker&inline';

/** Capas fotográficas de Poly Haven (CC0), en el mismo orden que scripts/materiales.py. */
const CAPAS = 14;

export type Materiales = { grano: DataArrayTexture; relieve: DataArrayTexture; cielo: Texture; orto: Texture; lejos: Texture };

const GLSL_V = `
// Formato compacto de scripts/cocer.mjs: tipo de material, giro del suelo y, en los muros, sus metros a lo largo y a lo alto.
attribute float tipo;
attribute float giro;
attribute vec4 muro;
varying vec4 vAsp;
varying vec3 vMun;
varying vec3 vNor;
`;

const GLSL = `
precision highp sampler2DArray;
varying vec4 vAsp;
varying vec3 vMun;
varying vec3 vNor;
uniform sampler2DArray tGrano;
uniform sampler2DArray tRelieve;
uniform sampler2D tOrto;
uniform vec4 uOrto;
uniform sampler2D tLejos;
uniform vec4 uLejos;
uniform sampler2DArray tGrano2;
uniform sampler2DArray tRelieve2;
uniform float u2k;
uniform sampler2DArray tPlaza;
uniform vec4 uPlaza;
// Capas que tienen versión de alta definición: revoco, mampostería, hormigón y enfoscado gris.
float fina(float c) { return c == 2. ? 0. : c == 3. ? 1. : c == 8. ? 2. : c == 0. ? 3. : -1.; }
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y);
}
float nubes(vec2 p) { return ruido(p) * 0.5 + ruido(p * 2.1 + 7.) * 0.3 + ruido(p * 4.3 + 19.) * 0.2; }
#ifdef LIGERO
#define nubes(p) ruido((p) * 1.3)
#endif
uniform float uT;
// Piezas de w x h metros: xy dentro de la pieza, z cercanía a la junta (0 junta, 1 pieza), w número al azar.
vec4 pieza(vec2 p, vec2 t, float junta) {
  vec2 q = p / t, id = floor(q), f = (q - id) * t, b = min(f, t - f);
  float e = min(b.x, b.y), g = max(fwidth(p.x), fwidth(p.y));
  float k = smoothstep(junta * 0.5 - g * 0.5, junta * 0.5 + g * 0.8 + 0.002, e);
  return vec4(f, mix(k, 0.88, smoothstep(0.02, 0.09, g)), h21(id));
}
vec2 gira(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }
struct Sup { vec3 c; vec3 rel; float fuerza; float rug; float met; vec2 uv; };
vec3 grano(vec2 uv, float capa, float fuerza) {
  vec3 g; float k2 = u2k > 0.5 ? fina(capa) : -1.;
  if (k2 >= 0.) g = texture(tGrano2, vec3(uv, k2)).rgb; else g = texture(tGrano, vec3(uv, capa)).rgb;
  g = 2.5 * pow(g, vec3(2.2));
  return mix(vec3(1.), g, fuerza);
}
// Como grano() y relie(), con la derivada dada desde fuera: cada sillar lee un trozo distinto de la foto sin que se marque su canto.
vec3 granoSillar(vec2 uv, float capa, vec2 dx, vec2 dy) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return 2.5 * pow(k2 >= 0. ? textureGrad(tGrano2, vec3(uv, k2), dx, dy).rgb : textureGrad(tGrano, vec3(uv, capa), dx, dy).rgb, vec3(2.2));
}
vec3 relieSillar(vec2 uv, float capa, vec2 dx, vec2 dy) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return k2 >= 0. ? textureGrad(tRelieve2, vec3(uv, k2), dx, dy).rgb : textureGrad(tRelieve, vec3(uv, capa), dx, dy).rgb;
}
vec3 relie(vec2 uv, float capa) {
  float k2 = u2k > 0.5 ? fina(capa) : -1.;
  return k2 >= 0. ? texture(tRelieve2, vec3(uv, k2)).rgb : texture(tRelieve, vec3(uv, capa)).rgb;
}
// Mezcla dos encuadres de la misma foto con una máscara lenta: así no se nota que se repite.
vec3 granoVario(vec2 uv, float capa, float fuerza) {
  float k = smoothstep(0.35, 0.65, ruido(uv * 0.63 + 3.));
  return mix(grano(uv, capa, fuerza), grano(uv.yx * vec2(0.83, -0.83) + 0.37, capa, fuerza), k);
}
// Raya de medio ancho hw vista desde lejos: por debajo de un píxel se aclara en vez de parpadear.
float raya(float d, float hw, float g) { return clamp((hw + 0.5 * g - d) / g, 0., 1.) * min(1., 2. * hw / g); }
// Grano grueso del asfalto, leído solo en la banda de la foto que no tiene grietas, en espejo y girado: ni raya ni repetición.
vec3 bandaG(vec2 p, out float lado) { float t = p.x / 0.6, f = fract(t); lado = f < 0.5 ? 1. : -1.; return vec3(0.16 + 0.3 * abs(1. - 2. * f), p.y, 0.); }
// Suelo de la plaza Mayor: juntas, paños, parches y betún salen del mapa de mapaplaza.ts; aquí van el árido, la tierra, el relieve y el brillo.
Sup plaza(vec2 ws, float dis, out float dom) {
  Sup s; s.met = 0.; s.uv = ws / 3.;
  vec2 dx = dFdx(ws) / uPlaza.z, dy = dFdy(ws) / uPlaza.z, um = (ws - uPlaza.xy) / uPlaza.z;
  vec4 k1 = textureGrad(tPlaza, vec3(um, 1.), dx, dy); dom = k1.a;
  float g = max(max(fwidth(ws.x), fwidth(ws.y)), 1e-4), cerca = smoothstep(14., 2.5, dis), medio = smoothstep(40., 12., dis);
  vec2 wg = gira(ws, 0.62); float n1 = nubes(wg * 0.7 + 5.) * 0.65 + 0.35 * ruido(ws * 0.31 + 2.), n2 = nubes(gira(ws, 1.1) * 3.1 + 11.), n3 = ruido(wg * 13.);
  // La junta no es una regla: el canto está mellado.
  vec2 me = (vec2(n3, ruido(ws * 13. + 41.)) - 0.5) * 0.022 * medio + (vec2(ruido(ws * 41.), ruido(ws * 41. + 13.)) - 0.5) * 0.01 * cerca;
  vec4 k0 = textureGrad(tPlaza, vec3(um + me / uPlaza.z, 0.), dx, dy), k2 = textureGrad(tPlaza, vec3(um, 2.), dx, dy);
  float dj = 0.4 * max(abs(k0.g * 2. - 1.) - 0.004, k0.r - 0.075), dg = 0.4 * max(abs(k0.a * 2. - 1.) - 0.004, k0.b - 0.075);
  float hj = 0.006 + 0.011 * smoothstep(0.25, 0.75, n1) + 0.009 * smoothstep(0.45, 0.8, n2), hg = 0.003 + 0.009 * smoothstep(0.3, 0.75, ruido(ws * 2.3 + 9.)) + 0.006 * smoothstep(0.5, 0.8, n2);
  float ar = clamp(k2.r + (n2 - 0.5) * 0.7, 0., 1.), su = k2.b, mu = k2.a;
  vec3 c = k1.rgb * k1.rgb * 0.71;
  // Tono: nubes amplias y cortas, y el grano del hormigón, más grueso cuanto más gastado.
  c *= mix(0.84 + 0.32 * n1, 0.92 + 0.16 * n1, ar) * (0.9 + 0.2 * n2) * mix(vec3(1.), vec3(1.04, 0.99, 0.93), smoothstep(0.35, 0.7, nubes(ws * 0.23 + 47.)));
  float lado; vec2 pg = gira(ws, 0.6) / 1.9, gx = dFdx(pg), gy = dFdy(pg); vec3 ub = bandaG(pg, lado);
  float mip = log2(float(textureSize(tGrano, 0).x)) - 6., gr = 0.97 * pow(textureGrad(tGrano, vec3(ub.xy, 9.), gx, gy).g / textureLod(tGrano, vec3(ub.xy, 9.), mip).g, 2.2); // se queda el grano y se van las manchas de la foto, que se repetían
  c *= mix(1., clamp(gr, 0.25, 2.2), (0.68 + 0.3 * ar) * mix(0.6, 1., medio)) * granoVario(ws / 3., 8., 0.6);
#ifndef LIGERO
  // Tierra con chinas, sin su color: es el árido lavado de las zonas gastadas.
  vec2 ut = gira(ws, 0.35) / 1.27; vec3 gt = pow(texture(tGrano, vec3(ut, 11.)).rgb / textureLod(tGrano, vec3(ut, 11.), mip).rgb, vec3(2.2)); c *= mix(vec3(1.), mix(vec3(dot(gt, vec3(0.333))), gt, 0.35), (0.35 + 0.65 * ar) * medio);
#endif
  float chh = 0.;
  // Chinas sueltas del árido, de uno a dos centímetros, claras y oscuras.
  if (cerca > 0.) {
    vec2 q = ws / 0.021, id = floor(q), f = fract(q) - 0.5; float az = h21(id), r = 0.16 + 0.26 * h21(id + 9.); vec2 o = (vec2(h21(id + 3.), h21(id + 5.)) - 0.5) * 0.4;
    chh = step(0.42, az) * smoothstep(r, r - 0.14 - g * 30., length((f - o) * vec2(1., 0.8 + 0.5 * az))) * (0.12 + 0.88 * ar) * cerca;
    c *= mix(1., az > 0.88 ? 1.6 : 0.74 + 0.56 * h21(id + 21.), chh * 0.7); c *= 1. - 0.16 * ar * cerca * (1. - chh);
  }
  // Motas sueltas: hoyos oscuros y saltados claros de dos a cinco centímetros, sin trama.
  { vec2 q = ws / 0.34, id = floor(q); float az = h21(id + 71.), r = 0.03 + 0.06 * az * az; vec2 f = fract(q) - 0.2 - 0.6 * vec2(h21(id + 73.), h21(id + 79.)); f *= vec2(1., 0.6 + 0.9 * h21(id + 83.));
    c *= mix(1., az > 0.72 ? 1.45 : 0.6, step(0.74, h21(id + 89.)) * smoothstep(r + g * 2., r * 0.4, length(f) + 0.03 * (n3 - 0.5)) * medio); }
  // Tierra y humedad: manchas del mapa, goteras sueltas y la orla que deja el agua junto a cada junta.
  float orla = smoothstep(0.11, 0.0, dj) * (0.25 + 0.75 * smoothstep(0.35, 0.65, n1)) + smoothstep(0.07, 0., dg) * 0.6;
  float mancha = smoothstep(0.12, 0.62, su * (0.55 + 0.9 * n2) + su * 0.25 * n3);
  c *= mix(vec3(1.), vec3(0.6, 0.55, 0.49), clamp(mancha * 0.62 + orla * 0.6, 0., 1.));
  // Pátina: roña corta y desigual, más cerrada donde el paño es más basto.
  float pa = nubes(gira(ws, 2.1) * 2.2 + 31.) * 0.6 + 0.4 * nubes(gira(ws, 0.3) * 7.3 + 57.); c *= mix(vec3(0.86, 0.845, 0.82), vec3(1.06, 1.06, 1.055), smoothstep(0.22, 0.74, pa + (n3 - 0.5) * 0.16));
  c *= 1. - 0.15 * smoothstep(0.42, 0.85, nubes(gira(ws, 0.9) * 0.9 + 83.));
  c = mix(c, vec3(0.12, 0.115, 0.07) * (0.7 + 0.6 * n3), mu * smoothstep(0.52, 0.7, nubes(ws * 2.4 + 61.)) * 0.55);
  // Betún viejo: capa fina gris, desconchada, con islas y salpicaduras.
  float cb = (k2.g * 2. - 1.) + (nubes(ws * 1.7 + 3.) - 0.5) * 0.95 + (nubes(ws * 6.3 + 17.) - 0.5) * 0.6 + (n3 - 0.5) * 0.42 + (ruido(gira(ws, 0.5) * 34.) - 0.5) * 0.34 + (clamp(gr, 0.4, 1.8) - 1.) * 0.22 * medio, be = smoothstep(-0.05 - g, 0.05 + g, cb - 0.06) * step(0.004, k2.g);
  be *= 0.8 + 0.2 * smoothstep(0.1, 0.5, cb + (n2 - 0.5) * 0.8);
  vec3 bt = vec3(0.102, 0.098, 0.09) * (0.8 + 0.4 * n2) * clamp(gr, 0.4, 1.9); c = mix(c, bt, be * 0.93);
  // Junta y grieta, con tierra dentro.
  float lj = raya(dj, hj, g) * (0.72 + 0.28 * n3), lg = raya(dg, hg, g) * mix(0.55, 1., smoothstep(0.28, 0.5, ruido(ws * 1.7 + 3.)));
  vec3 fondo = mix(vec3(0.045, 0.037, 0.028), vec3(0.13, 0.098, 0.066), smoothstep(0.35, 0.7, n2));
  c = mix(c, fondo, clamp(max(lj * mix(0.92, 0.5, be), lg), 0., 1.) * 0.9);
  s.c = c;
  // Relieve: foto de hormigón o de grano grueso, y el labio de juntas y grietas por la pendiente del campo.
  vec3 r = relie(ws / 3., 8.), rg = textureGrad(tRelieve, vec3(ub.xy, 9.), gx, gy).rgb; vec2 pe = (r.xy - 0.5) * 0.6 + gira((rg.xy - 0.5) * vec2(lado, 1.), -0.6) * (0.7 + 0.9 * ar);
#ifndef LIGERO
  pe += (relie(ws / 1.27 + 0.4, 11.).xy - 0.5) * (0.35 + 0.8 * ar) * medio;
#endif
#ifndef LIGERO
  if (dis < 16.) {
    const float e = 0.006; vec2 uq = um + me / uPlaza.z;
    vec4 ax = textureLod(tPlaza, vec3(uq + vec2(e / uPlaza.z, 0.), 0.), 0.) - textureLod(tPlaza, vec3(uq - vec2(e / uPlaza.z, 0.), 0.), 0.), az = textureLod(tPlaza, vec3(uq + vec2(0., e / uPlaza.z), 0.), 0.) - textureLod(tPlaza, vec3(uq - vec2(0., e / uPlaza.z), 0.), 0.);
    float kk = 0.8 / (2. * e), l = smoothstep(16., 6., dis);
    pe -= vec2(ax.g, az.g) * kk * sign(k0.g - 0.502) * smoothstep(hj + 0.012, hj * 0.5, dj) * smoothstep(0., 0.004, dj) * 0.55 * l;
    pe -= vec2(ax.a, az.a) * kk * sign(k0.a - 0.502) * smoothstep(hg + 0.012, hg * 0.5, dg) * smoothstep(0., 0.003, dg) * 0.5 * l;
    pe += (vec2(h21(floor(ws / 0.021) + 31.), h21(floor(ws / 0.021) + 37.)) - 0.5) * 0.5 * chh;
  }
#endif
  s.rel = vec3(0.5 + pe, r.b); s.fuerza = 1.05 * smoothstep(60., 14., dis);
  s.rug = clamp(mix(0.84, 0.95, ar) - 0.1 * mancha - 0.12 * be + 0.06 * (n3 - 0.5), 0.6, 1.);
  return s;
}
Sup superficie(vec3 c, vec4 a, vec3 w, vec3 n) {
  Sup s; s.c = c; s.rel = vec3(0.5, 0.5, 0.9); s.fuerza = 0.; s.rug = 0.9; s.met = 0.; s.uv = vec2(0.);
  float tipo = floor(a.z + 0.5);
  if (tipo > 0.5) {
    float u = a.x, v = a.y, pie = a.w, L = 1e3;
    float esq = floor(tipo / 10.); tipo -= esq * 10.;
    // 47 adobe, 57 cal o barro gastado, 67 revoco con parches de cemento; alero: metros que faltan hasta el tejado.
    float acabado = tipo > 6.5 && esq > 3.5 ? esq : 0., alero = (a.z - floor(a.z + 0.5)) * 15.; if (acabado > 0.5) esq = 0.;
    // 37: revoco deteriorado de una casa en uso, con pocas calvas; el 7 a secas es el de las ruinas.
    bool leve = esq > 2.5 && tipo > 6.5; if (leve) esq = 0.;
    if (esq > 0.5) { L = a.w; pie = -999.; }
    vec2 q = vec2(u, v);
    float capa = 0., t = 2.4, f = 0.9, rel = 0.8;
    bool sillar = tipo == 1. && esq < 0.5;
    if (tipo == 1.) { capa = 0.; t = 1.7; f = 1.; rel = 0.9; }
    else if (tipo == 2.) { capa = 3.; t = 2.3; f = 1.0; rel = 1.3; }
    else if (tipo == 4.) { capa = 4.; t = 1.9; f = 0.85; rel = 0.9; }
    else if (tipo == 5.) { capa = 5.; t = 2.6; rel = 0.8; }
    else if (tipo == 6.) { capa = 13.; t = 2.1; f = 0.95; rel = 1.1; }
    if (esq > 0.5) {
      float fila = floor(v / 0.34), ancho = mod(fila, 2.) < 1. ? 0.5 : 0.28;
      bool ini = mod(esq, 2.) > 0.5, fin = esq > 1.5;
      float d = min(ini ? u : 1e3, fin ? L - u : 1e3);
      if (d < ancho) {
        c = vec3(0.55, 0.42, 0.24) * (0.88 + 0.2 * h21(vec2(fila, step(L * 0.5, u))));
        if (fract(v / 0.34) < 0.07 || ancho - d < 0.025) c *= 0.7;
        capa = 0.; f = 1.; tipo = 1.;
      }
    }
    s.uv = q / t; s.fuerza = rel;
    bool revoco = tipo == 3. || tipo == 7.;
    // Reparto de sillares: hiladas de alto variable y piezas de ancho distinto. Va antes de leer la foto porque cada pieza lee su propio trozo.
    float fila = 0., hf = 1., y = 0., an = 1., x = 0.; vec2 id = vec2(0.), gx = vec2(0.), gy = vec2(0.), us = s.uv, vuelta = vec2(1.);
    if (sillar) {
      float par = floor(v / 0.72), alt = 0.3 + 0.12 * h21(vec2(par, 5.)), vv = v - par * 0.72, arriba = step(alt, vv);
      fila = par * 2. + arriba; hf = arriba > 0.5 ? 0.72 - alt : alt; y = arriba > 0.5 ? vv - alt : vv;
      an = 0.46 + 0.42 * h21(vec2(fila, 3.)); float uu = u + an * h21(vec2(fila, 7.)); id = vec2(floor(uu / an), fila); x = fract(uu / an) * an;
      // Trozo, vuelta y tamaño propios de cada pieza: los desconchones de la foto ya no caen en fila.
      float az = h21(id + 5.3), tam = 0.88 + 0.26 * h21(id + 2.9);
      vuelta = vec2(az > 0.5 ? 1. : -1., fract(az * 2.) > 0.5 ? 1. : -1.);
      gx = dFdx(s.uv) * tam; gy = dFdy(s.uv) * tam; us = s.uv * tam * vuelta + vec2(h21(id + 13.1), h21(id + 27.7));
    }
    vec3 g = sillar ? granoSillar(us, capa, gx, gy) : revoco ? granoVario(s.uv, capa, 0.5) : grano(s.uv, capa, f);
    // El sillar toma el color de la ficha: de la foto de piedra solo se queda el claroscuro, no su tono ocre.
    // Los agujeros negros de la foto (un 0,5 % de ella) se quedan en picaduras del tono de la piedra.
    if (sillar) g = max(1.75 * mix(g, vec3(dot(g, vec3(0.3, 0.6, 0.1))), 0.7), vec3(0.52)); else if (tipo == 1.) g = max(g, vec3(0.3));
    s.c = c * g;
    s.rel = sillar ? relieSillar(us, capa, gx, gy) : relie(s.uv, capa).rgb;
    if (sillar) s.rel.xy = 0.5 + (s.rel.xy - 0.5) * vuelta;
    if (revoco) {
      s.c *= 0.93 + 0.13 * nubes(q * 0.7);
      if (acabado > 0.5) {
        // Pared vieja en uso: tono seguido con cambios suaves y faltas pequeñas, casi todas junto al suelo y al alero.
        float hp = pie > -900. ? v - pie : 9., ond = nubes(vec2(u * 0.8, 3.)), nn = smoothstep(0.05, 0.012, max(fwidth(u), fwidth(v)));
        vec3 base = s.c * mix(vec3(0.88, 0.86, 0.84), vec3(1.08, 1.06, 1.03), smoothstep(0.32, 0.68, nubes(q * vec2(0.42, 0.55) + 7.)));
        base *= 0.94 + 0.12 * nubes(q * 2.6 + 23.);
        vec3 debajo = mix(base * 0.72, vec3(0.31, 0.18, 0.1), 0.35);
        if (acabado < 4.5) {
          // Hiladas de adobe medio tapadas por el barro: piezas de largo desigual, hilada torcida y junta ancha y blanda que solo se nota a ratos.
          float hil = 0.13, vv = v + 0.05 * (ruido(q * vec2(1.3, 0.6)) - 0.5) + 0.014 * (ruido(q * vec2(7., 5.)) - 0.5), fila = floor(vv / hil), an = mix(0.28, 0.46, h21(vec2(fila, 5.))), uu = u + an * h21(vec2(fila, 2.)) + 0.035 * (ruido(q * vec2(3., 9.)) - 0.5);
          vec2 id = vec2(floor(uu / an), fila), f2 = vec2(fract(uu / an) * an, fract(vv / hil) * hil), bo = min(f2, vec2(an, hil) - f2);
          float visto = smoothstep(0.42, 0.68, nubes(q * 0.8 + 41.)) * 0.75 + 0.06, lad = smoothstep(0., 0.045, min(bo.x, bo.y) + 0.018 * (ruido(q * 17.) - 0.5));
          base *= mix(1., (0.95 + 0.1 * h21(id)) * mix(0.84, 1.01, lad), visto * nn);
          vec2 gj = vec2(smoothstep(0.035, 0., an - f2.x) - smoothstep(0.035, 0., f2.x), smoothstep(0.035, 0., hil - f2.y) - smoothstep(0.035, 0., f2.y));
          s.rel = vec3(s.rel.xy + 0.13 * gj * visto * nn, s.rel.b); s.fuerza = 1.1;
        } else if (acabado > 5.5) {
          // Parches de cemento gris de borde irregular en la mitad baja.
          float kc = nubes(q * vec2(0.42, 0.7) + 3.) + 0.14 * (ruido(gira(q, 0.6) * 4.) - 0.5) + 0.11 * (nubes(gira(q, 1.1) * 9.) - 0.5) + mix(0.2, -0.34, smoothstep(0.5, 2.7, hp)), ce = 0.9 * smoothstep(0.47, 0.6, kc);
          vec3 gris = vec3(0.37, 0.355, 0.32) * g * (0.86 + 0.24 * nubes(q * 1.3 + 60.));
          base = mix(base * (1. - 0.12 * smoothstep(0.47, 0.52, kc)), gris, ce);
          debajo = mix(debajo, gris * 0.75, ce);
        }
        if (acabado > 4.5 && acabado < 5.5) {
          // Cal gastada: lavados amplios que dejan ver el tono de debajo, con el borde roído y sin repetirse.
          float lav = smoothstep(0.44, 0.6, nubes(q * vec2(0.36, 0.62) + 71.) + 0.16 * (ruido(gira(q, 0.7) * 6.) - 0.5) + 0.14 * (nubes(gira(q, 1.2) * 11.) - 0.5) * nn);
          base *= mix(vec3(1.), vec3(0.87, 0.8, 0.73), lav * 0.6);
        }
        float cerca = max(smoothstep(0.75, 0.05, hp - 0.4 * ond), smoothstep(0.5, 0.05, alero > 0.01 ? alero : 9.));
        float kf = nubes(q * vec2(2.1, 2.7) + 51.) + 0.24 * cerca - 0.09 + 0.08 * (ruido(q * 13.) - 0.5), fa = smoothstep(0.69, 0.76, kf);
        s.c = mix(base * (1. - 0.12 * smoothstep(0.64, 0.7, kf)), debajo * grano(q / 2.3, 3., 0.5), fa * 0.8);
        s.fuerza = mix(s.fuerza, 1.2, fa);
      } else if (tipo == 7.) {
        // Revoco viejo: asoma la mampostería por donde se ha caído, más cerca del suelo.
        float alto = pie > -900. ? clamp((v - pie) / 4., 0., 1.) : 0.6;
        float k = nubes(q * vec2(0.9, 1.1) + 11.) + (leve ? 0.03 - alto * 0.1 : 0.16 - alto * 0.2);
        vec3 gp = grano(q / 2.3, 3., 1.), piedra = vec3(0.47, 0.36, 0.23) * gp;
        float borde = smoothstep(0.57, 0.6, k);
        // En una casa en uso no hay calvas de camuflaje: asoman las caras de las piedras, una a una, más donde el barro está más gastado.
        if (leve) { float pl = dot(gp, vec3(0.33)); borde = 0.8 * smoothstep(0.02, 0.3, (nubes(q * vec2(0.4, 0.55) + 11.) - 0.5) * 1.1 + (pl - 1.05) * 0.75 + 0.2 * (ruido(q * 4.) - 0.5) - alto * 0.08); piedra = mix(piedra, c * 1.35 * gp, 0.5); k = 0.; }
        s.c = mix(s.c * mix(1., 0.75, smoothstep(0.5, 0.57, k)), piedra, borde);
        s.rel = mix(s.rel, relie(q / 2.3, 3.).rgb, borde);
        s.fuerza = mix(s.fuerza, 1.3, borde);
        s.c = mix(s.c, s.c * grano(q / 3., 1., 0.8), 1. - borde);
      }
      // Churretes verticales bajo aleros y alféizares.
      float ch = ruido(vec2(u * 5., v * 0.35)) * ruido(vec2(u * 1.3 + 5., v * 0.2));
      s.c *= 1. - 0.15 * smoothstep(0.35, 0.75, ch);
    }
    if (sillar) {
      // Tono propio de cada sillar y junta rehundida.
      vec2 bo = min(vec2(x, y), vec2(an, hf) - vec2(x, y));
      float irr = 0.004 * (ruido(q * 14.) - 0.5), fb = max(fwidth(u), fwidth(v)) * 0.7, dj = min(bo.x, bo.y) + irr, nit = smoothstep(0.12, 0.02, fb);
      float pz = smoothstep(0.005 - fb, 0.013 + fb, dj), r1 = h21(id + 1.7), r2 = h21(id + 9.3);
      vec3 to = mix(vec3(0.86, 0.8, 0.72), vec3(1.16, 1.1, 1.0), r1); to = mix(to, vec3(1.12, 0.86, 0.68), step(0.84, r2)); to = mix(to, vec3(0.8, 0.82, 0.84), step(r2, 0.1));
      vec3 cl = s.c * mix(vec3(1.), to, nit) * (0.84 + 0.3 * nubes(q * 2.2 + r1 * 20.));
      cl *= 1. - 0.16 * smoothstep(0.55, 0.75, ruido(q * 9. + r2 * 30.));
      s.c = mix(mix(cl, c * 0.62, 0.12), mix(c * 0.52, cl, pz), nit);
      vec2 g = vec2(x < an * 0.5 ? -1. : 1., y < hf * 0.5 ? -1. : 1.) * step(bo, vec2(0.016)) * nit;
      s.rel = vec3(s.rel.xy + 0.35 * g, 0.9); s.fuerza = 1.;
    }
    if (tipo == 8.) {
      // Ladrillo cara vista: soga de 24 cm y tendel oscuro rehundido.
      float hil = 0.064, fila = floor(v / hil), uu = u + mod(fila, 2.) * 0.125;
      vec2 id = vec2(floor(uu / 0.25), fila), f2 = vec2(fract(uu / 0.25) * 0.25, fract(v / hil) * hil);
      // La junta se promedia sobre lo que ocupa el píxel: con un corte por distancia hacía aguas a media distancia.
      vec2 px = max(vec2(fwidth(u), fwidth(v)), vec2(0.0008)), pz = vec2(0.25, hil), j = vec2(0.0045);
      vec2 a0 = (vec2(uu, v) - px * 0.5 + j) / pz, a1 = (vec2(uu, v) + px * 0.5 + j) / pz;
      vec2 cub = clamp(((floor(a1) - floor(a0)) * 2. * j + min(fract(a1) * pz, 2. * j) - min(fract(a0) * pz, 2. * j)) / px, 0., 1.);
      float nit = smoothstep(0.022, 0.008, px.y), lad = (1. - cub.x) * (1. - cub.y), rel = smoothstep(0.005, 0.0015, max(px.x, px.y));
      vec3 cl = c * (0.86 + 0.26 * h21(id)) * mix(vec3(1.), grano(q / 1.1, 0., 1.), 0.6);
      vec3 mo = c.r > 0.25 && c.r > c.g * 2.5 ? vec3(0.62, 0.55, 0.46) : mix(c * 0.45, vec3(0.2, 0.18, 0.16), 0.4);
      s.c = mix(mix(cl, mo, 0.2), mix(mo, cl, lad), nit);
      vec2 g = vec2(f2.x < 0.0065 ? -1. : f2.x > 0.2435 ? 1. : 0., f2.y < 0.0065 ? -1. : f2.y > hil - 0.0065 ? 1. : 0.);
      s.rel = vec3(0.5 + 0.4 * g * rel, 0.82); s.fuerza = 1.;
    }
    if (tipo == 9.) {
      // Bloque de hormigón: piezas de 40 x 20 cm a rompejuntas, con la junta rehundida.
      float fila = floor(v / 0.2), uu = u + mod(fila, 2.) * 0.2;
      vec2 id = vec2(floor(uu / 0.4), fila), f2 = vec2(fract(uu / 0.4) * 0.4, fract(v / 0.2) * 0.2);
      float nit = smoothstep(0.06, 0.015, fwidth(v)), fb = max(fwidth(u), fwidth(v)) * 0.6;
      vec2 bo = min(f2, vec2(0.4, 0.2) - f2);
      float lad = smoothstep(0.003 - fb, 0.01 + fb, min(bo.x, bo.y));
      vec3 cl = c * (0.88 + 0.2 * h21(id)) * grano(q / 1.6, 1., 0.8) * (0.86 + 0.24 * nubes(q * 1.1));
      s.c = mix(cl * 0.96, mix(c * 0.66, cl, lad), nit);
      vec2 g = vec2(f2.x < 0.01 ? -1. : f2.x > 0.39 ? 1. : 0., f2.y < 0.01 ? -1. : f2.y > 0.19 ? 1. : 0.);
      s.rel = vec3(0.5 + 0.35 * g * nit, 0.9); s.fuerza = 1.;
    }
    if (pie > -900.) {
      float h = v - pie;
      float sucio = smoothstep(0.75, 0., h - 0.35 * nubes(vec2(u * 1.4, 0.)));
      s.c *= mix(vec3(1.), vec3(0.62, 0.57, 0.5), sucio * 0.75);
      s.c *= mix(0.72, 1., smoothstep(-0.02, 0.14, h));
    }
    s.rug = s.rel.b;
    return s;
  }
  if (tipo > -0.5) { s.c *= 0.95 + 0.08 * ruido(w.xz * 3. + w.y * 5.); return s; }
  int m = int(-tipo + 0.5);
  // Coordenadas sobre la propia cara: a lo largo (horizontal) y a favor de la pendiente.
  vec2 hz = length(n.xz) > 0.02 ? normalize(n.xz) : vec2(0., 1.);
  float ny = abs(n.y);
  vec2 plano = ny > 0.98 ? w.xz : vec2(dot(w.xz, vec2(-hz.y, hz.x)), ny > 0.05 && ny < 0.98 && (m == 1 || m == 23) ? dot(w.xz, hz) / max(ny, 0.2) : w.y);
  if (ny > 0.7 && m != 1 && m != 23) plano = m == 2 && length(n.xz) > 0.02 ? vec2(dot(w.xz, vec2(-hz.y, hz.x)), dot(w.xz, hz)) : w.xz;
  vec2 ws = ny > 0.5 ? w.xz : plano + 13.;
  float capa = 0., t = 2., f = 0.8, rel = 0.6;
  float gir = a.y / 40., dis = distance(w, cameraPosition);
  if (m == 7) {
    // Adoquín de doble T a ras de calle: cada pieza con su tono y la junta con tierra.
    vec2 p = gira(w.xz, gir); float fila = floor(p.y / 0.1);
    p.x += mod(fila, 2.) * 0.1 + 0.014 * (abs(fract(p.y / 0.1) - 0.5) * 4. - 1.);
    vec4 z = pieza(p, vec2(0.2, 0.1), 0.007);
    s.uv = w.xz / 1.1;
    vec3 t1 = c * (0.76 + 0.42 * z.w) * mix(vec3(1.), vec3(1.08, 0.97, 0.9), h21(vec2(z.w, 3.)));
    t1 *= grano(s.uv, 8., 0.85) * (0.84 + 0.3 * nubes(w.xz * 0.5));
    s.c = mix(vec3(0.17, 0.145, 0.115), t1, z.z);
    vec2 g = (z.xy / vec2(0.2, 0.1) - 0.5) * 2.;
    s.rel = vec3(0.5 + 0.42 * sign(g) * smoothstep(0.82, 1., abs(g)), relie(s.uv, 8.).b);
    s.fuerza = 0.9 * smoothstep(30., 8., dis); s.uv = p; s.rug = 0.93; return s;
  }
  if (m == 23) {
    // Teja de cerca: cobija y canal con su curva, solape de cada hilada y tono propio por pieza. No gasta memoria: se calcula, no es una foto.
    float an = gir, mix_ = step(0.25, an), lar = mix(0.31, 0.36, mix_);
    // Mismo tono medio que las tejas de foto del resto del pueblo, para que la plaza no se recorte desde el aire.
    c *= mix(vec3(1.22, 1.06, 0.68), vec3(1.1, 1.02, 0.86), mix_);
    float cx = plano.x / an, co = floor(cx), fx = fract(cx), yy = plano.y / lar + (h21(vec2(co, 4.)) - 0.5) * 0.12 * (1. - mix_);
    float fi = floor(yy), fy = fract(yy); vec2 id = vec2(co, fi);
    float fb = max(fwidth(plano.x), fwidth(plano.y)), nit = smoothstep(0.11, 0.025, fb);
    float cob = mix(0.6, 0.5, mix_), e = fx < cob ? fx / cob * 2. - 1. : (fx - cob) / (1. - cob) * 2. - 1.;
    float nx = fx < cob ? e * 0.95 : -e * abs(e) * mix(0.8, 0.45, mix_);
    float hondo = fx < cob ? 1. - 0.3 * e * e * e * e : mix(0.62, 0.8, mix_) + 0.12 * e * e;
    float borde = smoothstep(0., 0.13, fy), labio = smoothstep(0.93, 0.98, fy);
    vec3 cl = c * mix(0.74 + 0.5 * h21(id), 0.9 + 0.18 * h21(id), mix_);
    cl *= mix(vec3(1.), vec3(1.1, 0.93, 0.82), step(0.8, h21(id + 7.)) * (1. - mix_));
    cl *= grano(plano / 0.8, 0., 0.75) * (0.84 + 0.3 * nubes(w.xz * 0.7));
    // Liquen y polvo en manchas, más en las canales.
    float li = smoothstep(0.58, 0.72, nubes(plano * 3.1 + 19.)); cl = mix(cl, vec3(0.34, 0.33, 0.25), li * 0.35);
    float so = hondo * mix(0.42, 1., borde) * (1. + 0.12 * labio);
    s.c = mix(c * grano(plano / 0.8, 0., 0.5) * (0.8 + 0.14 * nubes(w.xz * 0.5)) * 0.95, cl * so, nit);
    s.uv = plano; s.rel = vec3(0.5 + 0.5 * nx * nit, 0.5 + 0.22 * labio * nit, 0.9); s.fuerza = 1.; s.rug = 0.92; return s;
  }
  if (m == 18 || m == 19) {
    // Baldosa de la plaza (25 cm, con sus cuatro pastillas) y losa abujardada de la acera (60 x 40 cm).
    vec2 p = gira(w.xz, gir), t = m == 18 ? vec2(0.25) : vec2(0.6, 0.4);
    if (m == 19) p.x += mod(floor(p.y / t.y), 2.) * 0.3;
    vec4 z = pieza(p, t, m == 18 ? 0.006 : 0.011);
    s.uv = w.xz / (m == 18 ? 0.9 : 1.2);
    vec3 fo = grano(s.uv, 8., 0.9);
    float mota = h21(floor(w.xz * 240.));
    vec3 t1 = c * (0.86 + 0.24 * z.w) * fo * mix(1., 0.86 + 0.28 * mota, smoothstep(9., 2., dis));
    if (m == 18) { vec4 z2 = pieza(p, vec2(0.125), 0.004); t1 *= mix(1., 0.8 + 0.2 * z2.z, smoothstep(14., 5., dis)); }
    // Desgaste, cercos de agua y alguna pieza cambiada.
    float n1 = nubes(w.xz * 0.45 + 9.);
    t1 *= 0.82 + 0.34 * n1; t1 = mix(t1, t1 * vec3(0.72, 0.7, 0.66), smoothstep(0.6, 0.78, nubes(w.xz * 1.3 + 40.)) * 0.7);
    if (z.w > 0.965) t1 *= vec3(1.16, 1.12, 1.08);
    s.c = mix(c * vec3(0.3, 0.29, 0.27), t1, z.z);
    vec2 g = (z.xy / t - 0.5) * 2., bo = 1. - 0.02 / t;
    vec3 rr = relie(s.uv, 8.).rgb;
    s.rel = vec3(0.5 + (rr.xy - 0.5) * 0.8 + 0.4 * sign(g) * smoothstep(bo, vec2(1.), abs(g)), rr.b);
    s.fuerza = 0.75 * smoothstep(40., 8., dis); s.rug = 0.88; return s;
  }
  if (m == 20) {
    // Agua de fuente: fondo de limo a la vista, reflejos suaves que se mueven y superficie rizada por los chorros.
    vec2 p = w.xz * 3.4 + 0.3 * vec2(sin(uT * 0.9 + w.z * 2.3), cos(uT * 0.8 + w.x * 2.1));
    float k1 = abs(ruido(p + uT * 0.25) - 0.5), k2 = abs(ruido(p * 1.9 - uT * 0.3 + 5.) - 0.5);
    float ca = pow(1. - min(1., (k1 + k2) * 1.7), 4.);
    s.c = c * (0.8 + 0.4 * nubes(w.xz * 5. + 0.04 * vec2(k1, k2))) + ca * vec3(0.1, 0.11, 0.085);
    s.uv = w.xz; s.rel = vec3(0.5 + 0.13 * vec2(ruido(p * 2.3 + uT * 0.5) - 0.5, ruido(p * 2.1 - uT * 0.45 + 9.) - 0.5), 0.05); s.fuerza = 1.; s.rug = 0.07; return s;
  }
  if (m == 21) {
    vec2 q = fract(plano / vec2(0.166)); float li = step(0.05, min(q.x, q.y));
    s.c = mix(vec3(0.16, 0.18, 0.22), c, li); s.rug = 0.12; s.met = 0.2; return s;
  }
  float dom = 0.; Sup pz = s;
  if (m == 25) { m = 6; if (ny > 0.7 && uPlaza.w > 0.5) { pz = plaza(ws, dis, dom); if (dom > 0.995) return pz; } }
  if (m == 1) { capa = 6.; t = 2.2; f = 0.95; rel = 1.6; s.c *= 0.8 + 0.4 * nubes(w.xz * 0.5); }
  else if (m == 2) { capa = 7.; t = 1.6; f = 0.75; rel = 0.7; }
  else if (m == 3) { s.rug = 0.42; s.met = 0.35; s.c *= 0.97 + 0.06 * ruido(plano * vec2(5., 0.7)) ; return s; }
  else if (m == 4) { s.rug = 0.06; s.met = 0.; s.c *= 0.7 + 0.6 * nubes(plano * 0.8); return s; }
  else if (m == 5) { capa = 0.; t = 2.4; }
  else if (m == 6) { capa = 8.; t = 3.; f = 0.7; rel = 0.5;
    float p = nubes(ws * 0.16); s.c *= 0.86 + 0.26 * p; s.c *= 1. - 0.16 * smoothstep(0.56, 0.62, nubes(ws * 0.55 + 31.));
    s.c *= grano(ws / 4.6, 9., 0.32) * mix(1., 0.9, smoothstep(0.4, 0.75, ruido(ws * 1.7)));
    s.c *= mix(vec3(1.), vec3(0.8, 0.77, 0.72), smoothstep(0.52, 0.75, nubes(ws * 0.09 + 77.)));
    if (dis < 45.) {
      // Grietas finas, árido visto y parches de cemento, como en las losas reales.
      float nn = smoothstep(45., 18., dis), an = max(fwidth(ws.x), fwidth(ws.y));
#ifndef LIGERO
      // La grieta sigue el borde entre celdas irregulares: tramos casi rectos y quebrados, solo en algunas losas.
      float zona = smoothstep(0.54, 0.64, ruido(ws * 0.21 + 61.));
      if (zona > 0.01 && dis < 26.) {
        vec2 pg = ws * 0.38 + 0.05 * vec2(ruido(ws * 5.), ruido(ws * 5. + 31.)) + 0.1 * vec2(ruido(ws * 1.3), ruido(ws * 1.3 + 17.)), ig = floor(pg);
        float d1 = 9., d2 = 9.;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
          vec2 q = ig + vec2(i, j); float dd = distance(pg, q + vec2(h21(q), h21(q + 57.)));
          if (dd < d1) { d2 = d1; d1 = dd; } else d2 = min(d2, dd);
        }
        s.c *= 1. - 0.45 * zona * smoothstep(26., 12., dis) * smoothstep(0.0035 + an * 0.6, 0.0005, (d2 - d1) * 0.5) * smoothstep(0.35, 0.6, ruido(ws * 0.9 + 3.));
      }
#endif
      float par = step(0.8, h21(floor(ws / vec2(2.3, 1.9) + 0.35 * ruido(ws * 0.6))));
      s.c *= mix(1., 0.9, par * nn);
      s.c *= mix(1., 0.84 + 0.32 * h21(floor(ws * 170.)), smoothstep(8., 1.5, dis));
      rel = 0.9;
    } }
  else if (m == 8) { capa = 9.; t = 3.; f = 0.7; rel = 0.6; s.c *= 0.88 + 0.22 * nubes(ws * 0.2); }
  else if (m == 9) {
    vec2 uo = (w.xz - uOrto.xy) / uOrto.zw;
    float enO = step(0., uo.x) * step(uo.x, 1.) * step(0., uo.y) * step(uo.y, 1.);
    float cerca = smoothstep(120., 15., distance(w, cameraPosition));
    vec3 o1 = textureGrad(tOrto, uo, dFdx(uo), dFdy(uo)).rgb;
    vec2 ul = (w.xz - uLejos.xy) / uLejos.zw;
    vec3 o = mix(texture(tLejos, ul).rgb, o1, enO);
    // De cerca la foto aérea solo da el tono general: sus manchas borrosas se cambian por grano nítido, y se templan blancos y amarillos.
    vec3 lisa = mix(textureLod(tLejos, ul, 1.).rgb, textureLod(tOrto, uo, 3.).rgb, enO);
    float hierba = o.g - max(o.r, o.b) * 0.97;
    o = mix(o, mix(o, lisa, 0.8), cerca);
    float lu = dot(o, vec3(0.3, 0.6, 0.1)); o *= mix(1., min(1., 0.36 / max(lu, 0.01)), cerca * 0.8);
    o = mix(o, vec3(lu * 1.02, lu, lu * 0.8) * min(1., 0.36 / max(lu, 0.01)), smoothstep(0.55, 0.75, 1. - o.b / max(o.r, 0.01)) * 0.7);
    // Azules y violetas de la foto aérea (sombras, coches, toldos): a gris tierra.
    o = mix(o, dot(o, vec3(0.3, 0.6, 0.1)) * vec3(1.08, 1., 0.86), smoothstep(-0.01, 0.03, o.b - min(o.r, o.g) * 0.97));
    // Rosas de los tejados y de su reflejo en la foto: a tierra clara.
    o = mix(o, dot(o, vec3(0.3, 0.6, 0.1)) * vec3(1.12, 1., 0.8), 0.85 * smoothstep(0.62, 0.85, o.b / max(o.g, 0.01)) * smoothstep(1.08, 1.3, o.r / max(o.g, 0.01)));
    s.c = mix(o, mix(o * 1.12, c, 0.14), cerca) * 0.95;
    // La foto dice cuánta hierba hay; el borde lo pone un ruido fino, para que salgan corros de hierba y calvas de tierra y no un difuminado.
    float n1 = nubes(w.xz * 0.9), n2 = nubes(w.xz * 3.1 + 9.);
    s.c *= mix(1., 0.86 + 0.14 * n1 + 0.14 * n2, cerca);
    float verde = smoothstep(-0.05, 0.05, mix(s.c.g - max(s.c.r, s.c.b) * 0.97, hierba, 0.5));
    float corro = smoothstep(0.38, 0.62, verde * 0.62 + (n1 - 0.5) * 0.75 + (n2 - 0.5) * 0.65 + 0.19);
    verde = mix(verde, corro, cerca);
    float lz = dot(s.c, vec3(0.3, 0.6, 0.1));
    s.c = mix(s.c, lz * mix(vec3(1.26, 0.95, 0.69), vec3(0.84, 0.86, 0.64), verde), cerca * 0.7);
    // De lejos, los campos conservan su contraste: sin esto el sol los deja todos del mismo color arena.
    s.c *= mix(0.74, 0.76, cerca);
    s.uv = w.xz / 2.;
    float lej = smoothstep(90., 10., distance(w, cameraPosition));
    s.c *= mix(granoVario(s.uv, 11., 0.75 * lej), granoVario(s.uv, 12., 0.7 * lej), verde);
#ifndef LIGERO
    s.c *= mix(vec3(1.), granoVario(w.xz / 0.62 + 3.7, 12., 0.8), verde * smoothstep(16., 3., distance(w, cameraPosition)));
#endif
    s.rel = mix(texture(tRelieve, vec3(s.uv, 11.)).rgb, texture(tRelieve, vec3(s.uv, 12.)).rgb, verde);
    s.fuerza = 0.9 * lej; s.rug = 0.95; return s;
  }
  else if (m == 10) {
    // Hierba: la foto da la hebra y casi nada de color (su tierra naranja la hacía parecer una alfombra); el tono lo pone cada paño.
    s.uv = plano / 1.7; vec3 g = granoVario(s.uv, 12., 0.95); g = mix(dot(g, vec3(0.3, 0.59, 0.11)) * vec3(1.04, 1.02, 0.72), g, 0.3);
    s.c *= g * (0.9 + 0.2 * nubes(w.xz * 0.35)) * mix(vec3(1.), vec3(1.1, 1.03, 0.9), smoothstep(0.4, 0.75, nubes(w.xz * 0.6 + 5.)) * 0.6);
    s.rel = relie(s.uv, 12.).rgb; s.fuerza = 0.9; s.rug = s.rel.b; return s;
  }
  else if (m == 22) {
    // Talud de tierra: terrones y piedra suelta, con hierba donde la pendiente deja que agarre.
    float lej = smoothstep(120., 12., dis), man = nubes(w.xz * 0.16 + 5.), fino = nubes(w.xz * 0.7);
    float ve = smoothstep(0.42, 0.6, man * 0.55 + fino * 0.25 + (ny - 0.78) * 1.5 + 0.09);
    vec3 ti = c * (0.78 + 0.3 * fino) * mix(vec3(1.), vec3(1.1, 0.95, 0.84), smoothstep(0.4, 0.7, nubes(w.xz * 0.09 + 31.)));
    vec3 hi = mix(vec3(0.105, 0.118, 0.055), vec3(0.2, 0.18, 0.1), nubes(w.xz * 0.33 + 12.));
    s.uv = w.xz / 1.9;
    s.c = mix(ti * granoVario(s.uv, 11., 0.95), hi * granoVario(s.uv, 12., 0.95 * lej), ve);
    s.rel = mix(relie(s.uv, 11.).rgb, relie(s.uv, 12.).rgb, ve); s.fuerza = 1.1 * lej; s.rug = 0.96; return s;
  }
  else if (m == 24) {
    // Parcela sin construir: corros de hierba y calvas de tierra roja; gir es la parte cubierta de hierba y c su tono (con menos de 0.3, c es la tierra).
    float lej = smoothstep(120., 12., dis), n1 = nubes(w.xz * 0.23 + 3.), n2 = nubes(w.xz * 0.8 + 17.), n3 = ruido(w.xz * 3.7);
    float ve = smoothstep(0.42, 0.58, gir + (n1 - 0.5) * 0.85 + (n2 - 0.5) * 0.6 + (n3 - 0.5) * 0.24);
    bool pelada = gir < 0.3;
    vec3 ti = (pelada ? c : vec3(0.3, 0.2, 0.125)) * (0.76 + 0.34 * n2) * mix(vec3(1.), vec3(1.1, 0.93, 0.8), smoothstep(0.4, 0.7, nubes(w.xz * 0.11 + 31.)));
    vec3 hi = pelada ? vec3(0.17, 0.15, 0.085) : c * mix(vec3(0.74, 0.86, 0.76), vec3(1.16, 1.08, 1.02), nubes(w.xz * 0.37 + 12.));
    s.uv = w.xz / 1.9;
    s.c = mix(ti * granoVario(s.uv, 11., 0.95), hi * granoVario(s.uv, 12., 0.95 * lej), ve);
    s.c = mix(s.c, vec3(dot(s.c, vec3(0.3, 0.6, 0.1))), 0.22);
    s.rel = mix(relie(s.uv, 11.).rgb, relie(s.uv, 12.).rgb, ve); s.fuerza = 1.05 * lej; s.rug = 0.96; return s;
  }
  else if (m == 15) { s.rug = 0.8; s.c *= 0.75 + 0.5 * nubes(w.xz * 3. + w.y * 2.); return s; }
  else if (m == 11) { capa = 8.; t = 1.3; f = 0.6; rel = 0.4; }
  else if (m == 12) { s.rug = 0.5; s.c *= 0.96 + 0.06 * ruido(w.xz * 3. + w.y); return s; }
  else if (m == 13) { s.rug = 0.95; s.c *= 0.88 + 0.2 * sin(plano.x * 55.); return s; }
  else if (m == 16 || m == 17) {
    // Lamas: perfil curvo y ranura oscura, sin gastar geometría.
    float paso = m == 16 ? 0.052 : 0.085, y = w.y / paso, f1 = fract(y), nit = m == 16 ? smoothstep(0.7, 0.2, fwidth(y)) : smoothstep(0.32, 0.12, fwidth(y)); // cocheras: las lamas se borran antes de hacer aguas
    s.c *= mix(0.9, (0.55 + 0.5 * smoothstep(0.02, 0.22, f1)) * (0.94 + 0.1 * f1), nit);
    s.c *= 0.95 + 0.07 * ruido(vec2(plano.x * 0.7, floor(y)));
    s.uv = vec2(plano.x, y); s.rel = vec3(0.5, 0.5 + 0.38 * (f1 - 0.45) * 1.4, 0.5); s.fuerza = nit; s.rug = 0.5; return s;
  }
  else if (m == 14) { capa = 8.; t = 0.9; f = 0.75; rel = 0.5; }
  s.uv = plano / t;
  s.c *= m == 1 || m == 2 || m == 7 ? grano(s.uv, capa, f) : max(granoVario(s.uv, capa, f), vec3(capa == 0. ? 0.44 : 0.));
  s.rel = relie(s.uv, capa).rgb;
  s.fuerza = rel; s.rug = s.rel.b;
  if (dom > 0.) { s.c = mix(s.c, pz.c, dom); s.rel = mix(s.rel, pz.rel, dom); s.fuerza = mix(s.fuerza, pz.fuerza, dom); s.rug = mix(s.rug, pz.rug, dom); }
  return s;
}
vec3 relieve(vec3 N, vec3 p, vec2 uv, vec3 t, float fuerza) {
  vec3 q0 = dFdx(p), q1 = dFdy(p); vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  float det = max(dot(T, T), dot(B, B));
  if (det < 1e-12) return N;
  vec3 m = vec3((t.xy * 2. - 1.) * fuerza, 1.);
  float k = inversesqrt(det);
  return normalize(T * m.x * k + B * m.y * k + N);
}
Sup sup;
`;

const hueca = () => { const t = new DataArrayTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t; };
/** Valores que comparten todos los materiales: reloj del agua y texturas de alta definición (se cargan al acercarse). */
export const comunes = { uT: { value: 0 }, u2k: { value: 0 }, tGrano2: { value: hueca() }, tRelieve2: { value: hueca() }, tPlaza: { value: hueca() }, uPlaza: { value: new Vector4(RECUADRO.x, RECUADRO.z, RECUADRO.lado, 0) } };

/** Un único material para todo lo que sale de Malla. `capa` separa superficies casi coplanares. */
export function materialMuros(mats: Materiales, capa = 0) {
  if (!comunes.uPlaza.value.w) { comunes.tPlaza.value = mapaPlaza(TACTIL ? 640 : 1024, TACTIL ? 2 : 8); comunes.uPlaza.value.w = 1; }
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, comunes); s.uniforms.uCapa = { value: capa * 0.0012 };
    s.uniforms.tGrano = fotoInicial('tGrano', mats.grano);
    s.uniforms.tRelieve = fotoInicial('tRelieve', mats.relieve);
    s.uniforms.tOrto = fotoInicial('tOrto', mats.orto);
    s.uniforms.uOrto = { value: new Vector4(...(ORTO.casco as [number, number, number, number])) };
    s.uniforms.tLejos = fotoInicial('tLejos', mats.lejos);
    s.uniforms.uLejos = { value: new Vector4(...(ORTO.lejos as [number, number, number, number])) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uCapa;\n' + GLSL_V)
      // Adelanta la profundidad en proporción a la distancia. Con polygonOffset, el canto de los postes asomaba por delante de las señales.
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (uCapa > 0.) { vec4 ade = projectionMatrix * vec4(mvPosition.xyz * (1. - uCapa), 1.); gl_Position.z = ade.z / ade.w * gl_Position.w; }')
      .replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb *= vColor.rgb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAsp = tipo > 0.5 ? vec4(muro.xy / 400., tipo + giro / 300., muro.z < -32700. ? -999. : muro.z / 400.) : vec4(0., giro, tipo, 0.); vMun = (modelMatrix * vec4(position, 1.)).xyz; vNor = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\nsup = superficie(diffuseColor.rgb, vAsp, vMun, normalize(vNor)); diffuseColor.rgb = sup.c;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(sup.rug, 0.05, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sup.met;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (sup.fuerza > 0.) normal = relieve(normal, -vViewPosition, sup.uv, sup.rel, sup.fuerza);');
  };
  if (TACTIL) m.defines = { ...m.defines, LIGERO: '' };
  m.customProgramCacheKey = () => 'muros22';
  return m;
}

// En el archivo único, `data-de` apunta a la copia ligera ya incrustada para no repetirla.
const incrustado = (id: string): string | undefined => { const e = document.getElementById(id); return e?.dataset.de ? incrustado(e.dataset.de) : e?.textContent || undefined; };
const ruta = (n: string) => incrustado('mat-' + n.replace(/\W/g, '-')) || `${import.meta.env.BASE_URL}mat/${n}${import.meta.env.MARCA}`;

async function imagen(n: string): Promise<HTMLImageElement> {
  const i = new Image(), u = URL.createObjectURL(new Blob([await baja(ruta(n))], { type: 'image/webp' }));
  try { i.src = u; await i.decode(); return i; } finally { URL.revokeObjectURL(u); }
}

/** Descomprime y apila las fotos en otro hilo, para que la página no se quede parada. */
function apilada(data: Uint8Array<ArrayBuffer>, talla: number, capas: number, anis: number) {
  const t = new DataArrayTexture(data, talla, talla, capas);
  t.format = RGBAFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = 1006;
  t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null as unknown as Uint8Array<ArrayBuffer>; t.onUpdate = null; };
  return t;
}
/** Todas las fotos de materiales en pequeño, en una sola hoja. */
function hoja(anis: number): Promise<[DataArrayTexture, DataArrayTexture]> {
  const T = 256, n = T * T * 4 * CAPAS;
  return new Promise((ok, mal) => {
    const w = new Apila(); w.onerror = (e) => { w.terminate(); mal(new Error(e.message)); };
    w.onmessage = ({ data }: MessageEvent<ArrayBuffer | string>) => { w.terminate(); if (typeof data === 'string') mal(new Error(data)); else ok([apilada(new Uint8Array(data, 0, n), T, CAPAS, anis), apilada(new Uint8Array(data, n, n), T, CAPAS, anis)]); };
    // La baja la página, que ya la tiene pedida desde el principio, y se la pasa al otro hilo.
    baja(ruta('ini/hoja.webp')).then((b) => { const u = URL.createObjectURL(new Blob([b])); setTimeout(() => URL.revokeObjectURL(u), 60000); w.postMessage({ talla: T, urls: [u], hoja: CAPAS * 2 }); }, mal);
  });
}
function pila(talla: number, letra: string, anis: number, capas = Array.from({ length: CAPAS }, (_, i) => i)): Promise<DataArrayTexture> {
  return new Promise((ok, mal) => {
    const w = new Apila();
    w.onerror = (e) => { w.terminate(); mal(new Error(e.message)); };
    w.onmessage = ({ data }: MessageEvent<ArrayBuffer | string>) => {
      w.terminate();
      if (typeof data === 'string') return mal(new Error(data));
      const t = new DataArrayTexture(new Uint8Array(data), talla, talla, capas.length);
      t.format = RGBAFormat; t.type = UnsignedByteType;
      t.wrapS = t.wrapT = RepeatWrapping;
      t.minFilter = LinearMipmapLinearFilter; t.magFilter = 1006;
      t.generateMipmaps = true; t.anisotropy = anis; t.needsUpdate = true;
      t.onUpdate = () => { t.image.data = null as unknown as Uint8Array<ArrayBuffer>; t.onUpdate = null; };
      ok(t);
    };
    w.postMessage({ talla, urls: capas.map((i) => new URL(ruta(`${talla}/${letra}${i}.webp`), location.href).href) });
  });
}

/** Fotos que comparten todos los materiales: se entra con las ligeras y las nítidas ocupan su sitio al llegar. */
const FOTOS: Record<string, { value: Texture }> = {};
/** Al preparar un material se usa la foto que haya puesta. Antes se volvía a poner la ligera del principio, ya vaciada de memoria, y paredes y suelos salían negros de repente. */
const fotoInicial = (k: string, t: Texture) => (FOTOS[k] ??= { value: t });
const foto = (k: string, t: Texture) => { if (FOTOS[k]) FOTOS[k].value = t; else FOTOS[k] = { value: t }; return FOTOS[k]; };
/** Subir fotos a la tarjeta gráfica cuesta un tirón: se hace de una en una y mientras la persona está parada (como mucho 20 s de espera). */
const parada = (quieto: () => boolean) => new Promise<void>((ok) => { const t0 = performance.now(); let n = 0; const mira = () => { n = quieto() ? n + 1 : 0; if (n >= 4 || performance.now() - t0 > 20000) ok(); else setTimeout(mira, 100); }; mira(); });
/** Con la tarjeta gráfica llena, una foto grande se queda vacía sin avisar y paredes y hierba salían negras. Se lee su nivel más pequeño: si no hay nada, se sigue con la ligera. */
function llego(gl: WebGLRenderer, t: Texture): boolean {
  const g = gl.getContext() as WebGL2RenderingContext, w = (gl.properties.get(t) as { __webglTexture?: WebGLTexture }).__webglTexture, im = t.image as { width: number; height: number; depth?: number };
  if (!w || g.isContextLost()) return false;
  const fb = g.createFramebuffer(), antes = gl.getRenderTarget(), px = new Uint8Array(4), nivel = Math.floor(Math.log2(Math.max(im.width, im.height))), pila = t instanceof DataArrayTexture; let bien = true;
  g.bindFramebuffer(g.FRAMEBUFFER, fb);
  for (let i = 0; i < (pila ? im.depth ?? 1 : 1) && bien; i++) {
    if (pila) g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, w, nivel, i); else g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, w, nivel);
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) break; // no se puede mirar: se da por buena
    g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); bien = px[0] + px[1] + px[2] > 6;
  }
  g.deleteFramebuffer(fb); gl.resetState(); gl.setRenderTarget(antes); return bien;
}
export async function cargarNitidas(gl: WebGLRenderer, quieto: () => boolean, pinta: () => void) {
  if (document.getElementById('datos-pueblo')) return;
  for (;;) try {
    const m = await plenas(TACTIL, gl);
    for (const [k, t] of [['tGrano', m.grano], ['tRelieve', m.relieve], ['tOrto', m.orto], ['tLejos', m.lejos]] as const) { await parada(quieto); gl.initTexture(t); if (!llego(gl, t)) { t.dispose(); continue; } const vieja = FOTOS[k]?.value; foto(k, t); vieja?.dispose(); pinta(); }
    m.cielo.dispose(); return;
  } catch { await new Promise((ok) => setTimeout(ok, 15000)); }
}

let fina: Promise<void> | null = null;
/** Santiago Mínguez y la plaza: revoco, piedra, hormigón y enfoscado a 2048 píxeles (1024 en el móvil). */
export function cargarFina(gl: WebGLRenderer, quieto: () => boolean) {
  if (fina || document.getElementById('datos-pueblo')) return;
  const talla = TACTIL ? 1024 : 2048;
  // Subir estas fotos a la tarjeta gráfica cuesta un tirón: se hace de una en una y mientras la persona está parada (como mucho 20 s de espera).
  const pausa = () => new Promise<void>((ok) => { const t0 = performance.now(); let n = 0; const mira = () => { n = quieto() ? n + 1 : 0; if (n >= 4 || performance.now() - t0 > 20000) ok(); else setTimeout(mira, 100); }; mira(); });
  fina = (async () => {
    const a = await pila(talla, 'c', 8, [2, 3, 8, 0]); await pausa(); gl.initTexture(a);
    const b = await pila(talla, 'n', 8, [2, 3, 8, 0]); await pausa(); gl.initTexture(b);
    if (!llego(gl, a) || !llego(gl, b)) { a.dispose(); b.dispose(); return; }
    comunes.tGrano2.value = a; comunes.tRelieve2.value = b; comunes.u2k.value = 1;
  })().catch(() => { /* sin alta definición se sigue con la normal */ });
}

/** Lo justo para entrar: la hoja de materiales y el terreno en pequeño. En el archivo de doble clic van ya las de siempre. */
export async function cargarMateriales(ligero: boolean): Promise<Materiales> {
  if (document.getElementById('datos-pueblo')) return plenas(ligero);
  const una = async (n: string, flip: boolean) => { const t = new Texture(await imagen(n)); t.colorSpace = SRGBColorSpace; t.flipY = flip; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const [[grano, relieve], cielo, orto, lejos] = await Promise.all([hoja(4), una('512/cielo.webp', true), una('ini/orto.webp', false), una('ini/lejos.webp', false)]);
  return { grano, relieve, cielo, orto, lejos };
}

async function plenas(ligero: boolean, gl?: WebGLRenderer): Promise<Materiales> {
  const talla = ligero || document.getElementById('datos-pueblo') ? 512 : 1024, anis = ligero ? 4 : Math.min(8, gl?.capabilities.getMaxAnisotropy() ?? 8);
  const foto = async (n: string, flip: boolean) => {
    const t = new Texture(await imagen(`${talla}/${n}.webp`));
    t.colorSpace = SRGBColorSpace; t.flipY = flip; t.anisotropy = anis; t.needsUpdate = true;
    return t;
  };
  const [grano, relieve, cielo, orto, lejos] = await Promise.all([pila(talla, 'c', anis), pila(talla, 'n', anis), foto('cielo', true), foto('orto', false), foto('lejos', false)]);
  return { grano, relieve, cielo, orto, lejos };
}
