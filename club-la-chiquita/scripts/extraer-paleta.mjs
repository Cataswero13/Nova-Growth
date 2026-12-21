// Extrae la paleta de la marca a partir de la foto de la tarjeta (o del logo).
// Uso:  npm run paleta              (lee referencias/tarjeta-actual.jpg)
//       npm run paleta -- ruta.png  (cualquier otra imagen)
// Escribe src/config/paleta-extraida.json y lo imprime en consola.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const file = process.argv[2] ?? "referencias/tarjeta-actual.jpg";
const { data, info } = await sharp(file).rotate().resize({ width: 600 }).raw().toBuffer({ resolveWithObject: true });

// 1) Encontrar la tarjeta: la región oscura más grande (el fondo de la foto es claro).
const W = info.width,
  H = info.height,
  C = info.channels;
const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
// Una fila/columna pertenece a la tarjeta si más de la mitad de sus píxeles son oscuros.
const dark = (x, y) => {
  const i = (y * W + x) * C;
  return lum(data[i], data[i + 1], data[i + 2]) < 100;
};
const rows = [],
  cols = [];
for (let y = 0; y < H; y++) {
  let n = 0;
  for (let x = 0; x < W; x++) n += dark(x, y);
  if (n > W * 0.5) rows.push(y);
}
for (let x = 0; x < W; x++) {
  let n = 0;
  for (let y = 0; y < H; y++) n += dark(x, y);
  if (n > H * 0.5) cols.push(x);
}
const minY = rows[0],
  maxY = rows.at(-1),
  minX = cols[0],
  maxX = cols.at(-1);
// recorta 4 % hacia adentro para no tomar bordes ni sombra
const padX = (maxX - minX) * 0.04,
  padY = (maxY - minY) * 0.04;
const box = { x0: minX + padX, x1: maxX - padX, y0: minY + padY, y1: maxY - padY };

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    l = (max + min) / 2;
  let h = 0,
    s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
// 2) Balance de blancos: la tela gris fuera de la tarjeta es neutra. Se calcula cuánto
//    "tiñe" la luz de la foto cada canal y se compensa (corrección de mundo gris).
let ref = [0, 0, 0],
  nRef = 0;
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (x >= minX - 10 && x <= maxX + 10 && y >= minY - 10 && y <= maxY + 10) continue;
    const i = (y * W + x) * C;
    if (lum(data[i], data[i + 1], data[i + 2]) > 150) {
      ref[0] += data[i];
      ref[1] += data[i + 1];
      ref[2] += data[i + 2];
      nRef++;
    }
  }
ref = ref.map((v) => v / Math.max(1, nRef));
const gris = (ref[0] + ref[1] + ref[2]) / 3;
const gain = nRef > 500 ? ref.map((v) => gris / v) : [1, 1, 1];
const fix = (r, g, b) => [r * gain[0], g * gain[1], b * gain[2]].map((v) => Math.max(0, Math.min(255, Math.round(v))));

const groups = { fondo: [], cobre: [], crema: [] };
for (let y = Math.round(box.y0); y < box.y1; y++)
  for (let x = Math.round(box.x0); x < box.x1; x++) {
    const i = (y * W + x) * C;
    const [r, g, b] = fix(data[i], data[i + 1], data[i + 2]);
    const [h, s, l] = rgbToHsl(r, g, b);
    if (l < 0.12) groups.fondo.push([r, g, b]);
    else if (l > 0.78)
      groups.crema.push([r, g, b]); // tinta del logotipo
    else if (h >= 10 && h <= 45 && s > 0.25 && l > 0.32 && l < 0.7) groups.cobre.push([r, g, b]); // filetes y sellos
  }
// mediana por canal (robusta a reflejos y sombras)
const median = (arr) => {
  if (!arr.length) return null;
  const ch = [0, 1, 2].map((k) => arr.map((p) => p[k]).sort((a, b) => a - b)[Math.floor(arr.length / 2)]);
  return (
    "#" +
    ch
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
};
// para crema y cobre usamos el percentil alto de luminosidad (la tinta impresa, no el antialias)
const brightest = (arr, q) => {
  const s = [...arr].sort((a, b) => lum(...a) - lum(...b));
  return median(s.slice(Math.floor(s.length * q)));
};
console.log("tarjeta:", box);
await sharp(file)
  .rotate()
  .resize({ width: 600 })
  .extract({ left: Math.round(box.x0), top: Math.round(box.y0), width: Math.round(box.x1 - box.x0), height: Math.round(box.y1 - box.y0) })
  .toFile(process.env.RECORTE ?? "/dev/null")
  .catch(() => {});
const out = {
  fuente: file,
  balanceDeBlancos: gain.map((v) => +v.toFixed(3)),
  muestras: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])),
  fondo: median(groups.fondo),
  // el cobre es la tinta con más croma (el antialias contra el negro lo apaga)
  cobre: median([...groups.cobre].sort((a, b) => rgbToHsl(...a)[1] - rgbToHsl(...b)[1]).slice(Math.floor(groups.cobre.length * 0.6))),
  crema: brightest(groups.crema, 0.5),
};
writeFileSync("src/config/paleta-extraida.json", JSON.stringify(out, null, 2) + "\n");
console.log(out);
