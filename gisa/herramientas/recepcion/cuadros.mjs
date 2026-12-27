// PNG -> webp del recorrido. args: S, G, calidadH, calidadV
import { mkdirSync, readdirSync, statSync } from 'node:fs'; import { createRequire } from 'node:module';
const [, , S, G, qh, qv] = process.argv; const sharp = createRequire(G + '/package.json')('sharp'); sharp.concurrency(1);
for (const [f, q] of [['h', +qh], ['v', +qv]]) { const D = `${G}/public/recorrido/${f}`; mkdirSync(D, { recursive: true }); const L = readdirSync(`${S}/p${f}`).filter((x) => x.endsWith('.png'));
  let i = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (i < L.length) { const n = L[i++]; await sharp(`${S}/p${f}/${n}`).webp({ quality: q, effort: 6 }).toFile(`${D}/${n.replace('png', 'webp')}`); } }));
  const t = readdirSync(D).reduce((a, x) => a + statSync(`${D}/${x}`).size, 0); console.log(f, L.length, (t / 1e6).toFixed(2) + ' MB', Math.round(t / L.length / 1024) + ' KB c/u'); }
