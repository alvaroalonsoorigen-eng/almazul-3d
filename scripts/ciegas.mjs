// Paredes sin ningún hueco que dan a una calle y no tienen otra casa pegada. Uso: node scripts/ciegas.mjs   (no cambia nada)
import { createServer } from 'vite'; import { readFileSync, existsSync } from 'node:fs';
const R = process.cwd();
globalThis.location = { search: '', origin: 'http://x', pathname: '/' }; globalThis.addEventListener = () => {}; globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { getElementById: () => null, addEventListener() {} }; globalThis.localStorage ??= { getItem: () => null };
globalThis.fetch = async (u) => { const b = readFileSync(R + '/public/data/' + String(u).split('data/')[1]); return { ok: true, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }; };
const s = await createServer({ server: { middlewareMode: true, watch: null, ws: false, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const D = await s.ssrLoadModule('/src/datos.ts'), d = await D.cargarDatos(), E = await s.ssrLoadModule('/src/mundo/edificios.ts'), { PUEBLO } = await s.ssrLoadModule('/src/pueblo.ts');
E.mallaEdificios(d.edificios, (x, z) => D.alturaSuelo(d, x, z), d);
const ejes = []; for (const c of d.calles) if (!['track', 'path'].includes(c.tipo)) for (let k = 0; k + 3 < c.p.length; k += 3) { const [ax, , az, bx, , bz] = c.p.slice(k, k + 6), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l); for (let i = 0; i <= n; i++) ejes.push([ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, c.nombre ?? c.tipo]); }
const cruza = (a, b, c, e) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, e) < 0 && o(c, e, a) * o(c, e, b) < 0; };
const muros = []; for (const e of d.edificios) for (let k = 0; k < e.p.length; k += 2) muros.push([[e.p[k], e.p[k + 1]], [e.p[(k + 2) % e.p.length], e.p[(k + 3) % e.p.length]]]);
for (const t of d.tapias) for (let k = 0; k + 3 < t.length; k += 2) muros.push([[t[k], t[k + 1]], [t[k + 2], t[k + 3]]]);
const o = [];
for (const e of d.edificios) { const n = e.p.length / 2; let ar = 0; for (let k = 0; k < n; k++) { const j = (k + 1) % n; ar += e.p[k * 2] * e.p[j * 2 + 1] - e.p[j * 2] * e.p[k * 2 + 1]; } const g = ar > 0 ? 1 : -1;
  for (let k = 0; k < n; k++) { const j = (k + 1) % n, a = [e.p[k * 2], e.p[k * 2 + 1]], b = [e.p[j * 2], e.p[j * 2 + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2.5) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz * g, nz = -ux * g;
    const libre = [0.2, 0.35, 0.5, 0.65, 0.8].filter((t) => { const x = a[0] + ux * L * t + nx * 0.7, z = a[1] + uz * L * t + nz * 0.7; return !d.edificios.some((q) => q !== e && D.dentro(x, z, q.p)); }).length; if (libre < 4) continue;
    if (E.HUECOS.some((h) => h.id === e.id && Math.abs((h.x - a[0]) * nx + (h.z - a[1]) * nz) < 0.3 && (h.x - a[0]) * ux + (h.z - a[1]) * uz > 0 && (h.x - a[0]) * ux + (h.z - a[1]) * uz < L)) continue;
    const m = [a[0] + (ux * L) / 2 + nx * 0.4, a[1] + (uz * L) / 2 + nz * 0.4]; let mejor = [99, ''];
    for (const [x, z, c] of ejes) { const q = Math.hypot(x - m[0], z - m[1]); if (q > 14 || q >= mejor[0] || (x - m[0]) * nx + (z - m[1]) * nz < q * 0.25) continue; if (muros.some((w) => cruza(m, [x, z], w[0], w[1]))) continue; mejor = [q, c]; }
    if (mejor[0] > 14) continue; const bot = Math.min(...PUEBLO.lugares.map((l) => Math.hypot(l.x - m[0], l.z - m[1])));
    const ref = e.id.split('_')[0]; o.push({ id: e.id, L: +L.toFixed(1), a, b, calle: mejor[1], d: +mejor[0].toFixed(1), bot: Math.round(bot), yaw: Math.round((Math.atan2(nx, nz) * 180) / Math.PI), m, n: [nx, nz], foto: existsSync(`${R}/data/raw/fachadas/${ref}.jpg`), h: e.fachada?.h, otras: e.fachada?.otras?.length ?? 0 });
  } }
o.sort((p, q) => p.bot - q.bot); if (process.argv[2] === '--json') console.log(JSON.stringify(o)); else for (const q of o) console.log(q.bot, q.id.replace(/W\w+?_/, '_'), q.L + 'm', JSON.stringify(q.a), JSON.stringify(q.b), q.calle, q.d + 'm', q.foto ? '' : 'SIN FOTO', '|', q.h ?? '-', '+' + q.otras);
if (process.argv[2] !== '--json') console.log(o.length, 'paredes'); process.exit(0);
