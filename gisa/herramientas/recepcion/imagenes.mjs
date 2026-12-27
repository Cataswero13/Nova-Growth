// Convierte los renders a los archivos del sitio. args: scratchpad, carpeta gisa
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const [, , S, G] = process.argv;
const sharp = createRequire(G + '/package.json')('sharp');
const R = `${S}/f`, D = `${G}/src/assets/recepcion`; mkdirSync(D, { recursive: true });
const w = (p) => p.webp({ quality: 90, effort: 5 });
const de = (f, t) => `${R}/${f}-${typeof t === 'number' ? t.toFixed(4) : t}.png`;
const falta = [];
const toma = (a, b) => (existsSync(a) ? a : (falta.push(a.split('/').pop()), b));
for (let i = 0; i < 6; i++) {
  await w(sharp(toma(de('ah', i), de('ah', 0)))).toFile(`${D}/parada-h-${i}.webp`);
  await w(sharp(toma(de('av', i), de('ah', 0))).resize(864, 1536)).toFile(`${D}/parada-v-${i}.webp`);
}
await w(sharp(toma(de('ah', 'amplia'), de('ah', 0)))).toFile(`${D}/cierre-h.webp`);
await w(sharp(toma(de('av', 'amplia-v'), de('ah', 0))).resize(864, 1536)).toFile(`${D}/cierre-v.webp`);
await w(sharp(toma(de('ah', 'letras'), de('ah', 1))).resize(1600)).toFile(`${D}/letras.webp`);
const fig = ['vida', 'gastos-medicos', 'autos', 'empresariales'];
for (let i = 0; i < 4; i++)
  await w(sharp(toma(de('ah', i + 2), de('ah', 2))).extract({ left: 1000, top: 312, width: 800, height: 640 })).toFile(`${D}/figura-${fig[i]}.webp`);
console.log('faltan:', falta.join(' ') || 'ninguna');
