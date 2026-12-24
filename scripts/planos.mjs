// Paredes a la vista que se pisan en el mismo plano con distinto color (parpadean). Uso: node scripts/planos.mjs
import { createServer } from 'vite'; import { existsSync, readFileSync } from 'node:fs';
const R = process.cwd();
globalThis.location = { search: '', origin: 'http://x', pathname: '/' }; globalThis.addEventListener = () => {}; globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { getElementById: () => null, addEventListener() {} }; globalThis.localStorage ??= { getItem: () => null };
globalThis.fetch = async (u) => { const b = readFileSync(R + '/public/data/' + String(u).split('data/')[1]); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const s = await createServer({ server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const M = (f) => s.ssrLoadModule('/src/mundo/' + f + '.ts'), D = await s.ssrLoadModule('/src/datos.ts'), d = await D.cargarDatos();
if (existsSync(R + '/src/mundo/rio.ts')) (await M('rio')).suelosPropios?.(d);
const suelo = (x, z) => D.alturaSuelo(d, x, z), HOJA = -15, AGUA = -20;
const ed = (await M('edificios')).mallaEdificios(d.edificios, suelo, d), tap = (await M('tapias')).mallaTapias(d, suelo), urb = (await M('urbano')).mallaUrbano(d, suelo), mob = (await M('mobiliario')).mallaMobiliario(d, suelo), cal = (await M('calles')).mallaCalles(d);
const CABLES = existsSync(R + '/src/mundo/bordes.ts') ? (await M('bordes')).CABLES : [];
class Rej { constructor(c) { this.c = c; this.m = new Map(); this.t = []; } mete(p, filtra) { for (let o = 0; o < p.length; o += 9) { const t = p.subarray(o, o + 9); if (filtra && !filtra(t)) continue; const id = this.t.push(t) - 1, xs = [t[0], t[3], t[6]], zs = [t[2], t[5], t[8]]; for (let i = Math.floor(Math.min(...xs) / this.c); i <= Math.floor(Math.max(...xs) / this.c); i++) for (let j = Math.floor(Math.min(...zs) / this.c); j <= Math.floor(Math.max(...zs) / this.c); j++) { const k = i * 100003 + j; let q = this.m.get(k); if (!q) this.m.set(k, q = []); q.push(id); } } } cerca(x, z, r) { const o = new Set(); for (let i = Math.floor((x - r) / this.c); i <= Math.floor((x + r) / this.c); i++) for (let j = Math.floor((z - r) / this.c); j <= Math.floor((z + r) / this.c); j++) for (const k of this.m.get(i * 100003 + j) ?? []) o.add(k); return o; } }
const alturaEn = (t, x, z) => { const [ax, ay, az, bx, by, bz, cx, cy, cz] = t, q = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(q) < 1e-9) return null; const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / q, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / q, w = 1 - u - v; return u < -1e-3 || v < -1e-3 || w < -1e-3 ? null : u * ay + v * by + w * cy; };
const T = [], mete = (m, n) => { if (!m) return; const g = m.geometria(), p = g.attributes.position.array; TE.mete(p, (t) => { const ux=t[3]-t[0],uy=t[4]-t[1],uz=t[5]-t[2],vx=t[6]-t[0],vy=t[7]-t[1],vz=t[8]-t[2],ny=uz*vx-ux*vz; return Math.abs(ny) / (Math.hypot(uy*vz-uz*vy, ny, ux*vy-uy*vx) || 1) > 0.3; }); const c = g.attributes.color.array, a = g.attributes.aspecto.array;
  for (let v = 0; v < p.length / 3; v += 3) { const o = v * 3, A = [p[o], p[o+1], p[o+2]], u = [p[o+3]-A[0], p[o+4]-A[1], p[o+5]-A[2]], w = [p[o+6]-A[0], p[o+7]-A[1], p[o+8]-A[2]];
    let N = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]]; const l = Math.hypot(...N); if (l < 0.02) continue; N = N.map((q) => q / l); if (Math.abs(N[1]) > 0.3) continue;
    T.push({ A, u, w, N, l, n, c: [c[v*4], c[v*4+1], c[v*4+2]], t: Math.floor(a[v*4+2] + 0.5) }); } };
const TE = new Rej(2);
mete(ed.malla, 'casa'); ed.detalles.forEach((q) => mete(q.malla, 'detalle')); mete(tap.malla, 'tapia'); mete(urb.malla, 'urbano'); mete(mob.malla, 'mobiliario');
const G = new Map(), K = (x, z) => Math.floor(x) * 100003 + Math.floor(z);
T.forEach((t, id) => { const X = [t.A[0], t.A[0]+t.u[0], t.A[0]+t.w[0]], Zz = [t.A[2], t.A[2]+t.u[2], t.A[2]+t.w[2]]; for (let i = Math.floor(Math.min(...X)-0.02); i <= Math.floor(Math.max(...X)+0.02); i++) for (let j = Math.floor(Math.min(...Zz)-0.02); j <= Math.floor(Math.max(...Zz)+0.02); j++) { const k = i*100003+j; (G.get(k) ?? G.set(k, []).get(k)).push(id); } });
// A la vista: desde 1,2 m delante de la pared se ve el cielo.
const libre = (x, y, z) => { if (y < suelo(x, z) + 0.03) return false; for (const k of TE.cerca(x, z, 0)) { const h = alturaEn(TE.t[k], x, z); if (h !== null && h > y) return false; } return true; };
const R_ = new Map();
T.forEach((t, id) => { const n = Math.min(24, Math.max(3, Math.ceil(Math.sqrt(t.l) / 0.25)));
  for (let i = 1; i < n; i++) for (let j = 1; j < n - i; j++) { const a = i/n, b = j/n, q = [0,1,2].map((k) => t.A[k] + t.u[k]*a + t.w[k]*b);
    for (const o of G.get(K(q[0], q[2])) ?? []) { if (o <= id) continue; const s = T[o]; if (Math.abs(t.N[0]*s.N[0]+t.N[1]*s.N[1]+t.N[2]*s.N[2]) < 0.999) continue;
      const r = [q[0]-s.A[0], q[1]-s.A[1], q[2]-s.A[2]]; const sep = Math.abs(r[0]*s.N[0]+r[1]*s.N[1]+r[2]*s.N[2]); if (sep > 0.006) continue;
      if (s.t === t.t && Math.abs(s.c[0]-t.c[0]) + Math.abs(s.c[1]-t.c[1]) + Math.abs(s.c[2]-t.c[2]) < 8) continue;
      const dt = (m, k) => m[0]*k[0]+m[1]*k[1]+m[2]*k[2], uu = dt(s.u,s.u), uw = dt(s.u,s.w), ww = dt(s.w,s.w), ru = dt(r,s.u), rw = dt(r,s.w), D_ = uu*ww-uw*uw, x = (ru*ww-rw*uw)/D_, y = (rw*uu-ru*uw)/D_; if (x < 0 || y < 0 || x + y > 1) continue;
      if (!libre(q[0]+t.N[0]*1.2, q[1], q[2]+t.N[2]*1.2) && !libre(q[0]-t.N[0]*1.2, q[1], q[2]-t.N[2]*1.2)) continue;
      const kk = Math.round(q[0]/3) + ',' + Math.round(q[2]/3) + ' ' + t.n + '+' + s.n + ' tipos ' + t.t + '/' + s.t + ' a ' + (sep * 1000).toFixed(0) + ' mm', e = R_.get(kk) ?? { m2: 0, q, c: [t.c, s.c] }; e.m2 += t.l/2/((n-1)*(n-2)/2); R_.set(kk, e); } } });
const O = [...R_].filter(([, e]) => e.m2 > 0.03).sort((a, b) => b[1].m2 - a[1].m2); console.log(O.length, 'zonas,', O.reduce((s, [, e]) => s + e.m2, 0).toFixed(1), 'm2');
const C_ = new Map(); for (const [k, e] of O) { const c = k.split(' ').slice(1).join(' '), q = C_.get(c) ?? [0, 0, e.q]; q[0]++; q[1] += e.m2; C_.set(c, q); } for (const [c, q] of [...C_].sort((a, b) => b[1][1] - a[1][1])) console.log('CLASE', c, q[0], 'zonas', q[1].toFixed(2), 'm2, p. ej.', q[2].map((v) => v.toFixed(1)).join(','));
for (const [k, e] of O.filter(([k]) => / a [01] mm/.test(k)).slice(0, 90)) { const id = d.edificios.map((h) => { let b = 9; for (let i = 0; i < h.p.length; i += 2) { const j = (i+2) % h.p.length, ex = h.p[j]-h.p[i], ez = h.p[j+1]-h.p[i+1], u = Math.max(0, Math.min(1, ((e.q[0]-h.p[i])*ex+(e.q[2]-h.p[i+1])*ez)/(ex*ex+ez*ez||1))); b = Math.min(b, Math.hypot(h.p[i]+ex*u-e.q[0], h.p[i+1]+ez*u-e.q[2])); } return [b, h.id]; }).sort((a, b) => a[0]-b[0]).slice(0, 2).map((h) => h[1].replace('WM7013S','') + ':' + h[0].toFixed(2)); console.log(e.m2.toFixed(2), k.split(' ').slice(1).join(' '), e.q.map((v) => v.toFixed(1)).join(','), id.join(' '), JSON.stringify(e.c)); }
await s.close(); process.exit(0);
