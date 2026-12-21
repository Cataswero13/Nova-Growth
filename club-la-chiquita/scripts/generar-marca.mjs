// Recrea el logotipo de La Chiquita Coffee en SVG limpio (texto convertido a trazos),
// el monograma "LC" y los íconos de la app (PWA, Apple, favicon).
//
// Uso:  npm run marca
//
// Si consigues el logo oficial, reemplaza los archivos de public/brand/ por los oficiales
// y vuelve a correr este script solo si quieres regenerar los íconos.
import opentype from "opentype.js";
import sharp from "sharp";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const paleta = JSON.parse(readFileSync("src/config/paleta-extraida.json", "utf8"));
const CREMA = paleta.crema; // tinta del logotipo
const COBRE = paleta.cobre; // filetes
const CARBON = "#0E0D0C";
const CARBON_TINTA = paleta.fondo; // negro de la tarjeta impresa

const serif = opentype.parse(readFileSync("scripts/fuentes/InstrumentSerif-Regular.ttf").buffer);
const sans = opentype.parse(readFileSync("scripts/fuentes/Inter-Medium.ttf").buffer);

const r = (n) => Math.round(n * 100) / 100;

// ---------- 1) Palabra "La Chiquita" ----------
// La segunda "i" va sin punto (ı): en su lugar se posa la taza con vapor, como en la tarjeta.
const SIZE = 200;
const BASE = 260; // línea base
const texto = "La Chiquıta";
const glyphs = serif.stringToGlyphs(texto);
let x = 0;
const posiciones = [];
for (let i = 0; i < glyphs.length; i++) {
  posiciones.push(x);
  x += glyphs[i].advanceWidth * (SIZE / serif.unitsPerEm);
  if (i < glyphs.length - 1) x += serif.getKerningValue(glyphs[i], glyphs[i + 1]) * (SIZE / serif.unitsPerEm);
}
// la serif condensada se aprieta un poco más, como el logotipo original
const TRACK = -2;
const wordPaths = glyphs.map((g, i) => g.getPath(posiciones[i] + i * TRACK, BASE, SIZE).toPathData(2)).join("");
const anchoPalabra = x + (glyphs.length - 1) * TRACK;

const iDot = texto.indexOf("ı");
const gI = glyphs[iDot];
const bbI = gI.getBoundingBox();
const centroI = posiciones[iDot] + iDot * TRACK + ((bbI.x1 + bbI.x2) / 2) * (SIZE / serif.unitsPerEm);
const topeI = BASE - bbI.y2 * (SIZE / serif.unitsPerEm);

// ---------- 2) Taza con vapor (trazos) ----------
// La taza se apoya sobre "uı": su plato toca la parte de arriba de las dos letras.
const iU = texto.indexOf("u");
const bbU = glyphs[iU].getBoundingBox();
const centroU = posiciones[iU] + iU * TRACK + ((bbU.x1 + bbU.x2) / 2) * (SIZE / serif.unitsPerEm);
const cx = (centroU + centroI) / 2 - 4;
const platoY = topeI - 7;
const w = 74; // ancho de la boca
const h = 42; // alto de la taza
const taza = [
  // cuerpo: boca recta y fondo curvo
  `M${r(cx - w / 2)} ${r(platoY - h)} L${r(cx + w / 2)} ${r(platoY - h)} C${r(cx + w / 2 - 2)} ${r(platoY - 8)} ${r(cx + 12)} ${r(platoY - 2)} ${r(cx)} ${r(platoY - 2)} C${r(cx - 12)} ${r(platoY - 2)} ${r(cx - w / 2 + 2)} ${r(platoY - 8)} ${r(cx - w / 2)} ${r(platoY - h)} Z`,
  // asa
  `M${r(cx + w / 2 - 3)} ${r(platoY - h + 7)} C${r(cx + w / 2 + 16)} ${r(platoY - h + 4)} ${r(cx + w / 2 + 16)} ${r(platoY - h + 24)} ${r(cx + w / 2 - 8)} ${r(platoY - h + 26)}`,
  // plato
  `M${r(cx - w / 2 - 8)} ${r(platoY + 1)} L${r(cx + w / 2 + 8)} ${r(platoY + 1)}`,
];
const vapor = [
  `M${r(cx - 10)} ${r(platoY - h - 8)} C${r(cx - 22)} ${r(platoY - h - 20)} ${r(cx + 4)} ${r(platoY - h - 30)} ${r(cx - 6)} ${r(platoY - h - 44)} S${r(cx + 2)} ${r(platoY - h - 58)} ${r(cx - 2)} ${r(platoY - h - 62)}`,
  `M${r(cx + 8)} ${r(platoY - h - 12)} C${r(cx - 2)} ${r(platoY - h - 24)} ${r(cx + 22)} ${r(platoY - h - 34)} ${r(cx + 12)} ${r(platoY - h - 50)} S${r(cx + 18)} ${r(platoY - h - 64)} ${r(cx + 15)} ${r(platoY - h - 70)}`,
];

// ---------- 3) "COFFEE" espaciado entre dos filetes ----------
const COFFEE_SIZE = 30;
const ESPACIO = COFFEE_SIZE * 0.62;
const letras = "COFFEE".split("");
let cxCoffee = 0;
const letraPaths = [];
const anchos = letras.map((c) => sans.charToGlyph(c).advanceWidth * (COFFEE_SIZE / sans.unitsPerEm));
const anchoCoffee = anchos.reduce((a, b) => a + b, 0) + ESPACIO * (letras.length - 1);
const coffeeY = BASE + 74;
const inicioCoffee = anchoPalabra / 2 - anchoCoffee / 2;
for (let i = 0; i < letras.length; i++) {
  letraPaths.push(sans.getPath(letras[i], inicioCoffee + cxCoffee, coffeeY, COFFEE_SIZE).toPathData(2));
  cxCoffee += anchos[i] + ESPACIO;
}
const filete = 92;
const gap = 22;
const lineaY = coffeeY - COFFEE_SIZE * 0.36;
const lineas = [
  `M${r(inicioCoffee - gap - filete)} ${r(lineaY)} L${r(inicioCoffee - gap)} ${r(lineaY)}`,
  `M${r(inicioCoffee + anchoCoffee + gap)} ${r(lineaY)} L${r(inicioCoffee + anchoCoffee + gap + filete)} ${r(lineaY)}`,
];

const PAD = 24;
const minX = Math.min(0, inicioCoffee - gap - filete) - PAD;
const maxX = Math.max(anchoPalabra, inicioCoffee + anchoCoffee + gap + filete) + PAD;
const minY = platoY - h - 82;
const maxY = coffeeY + 22;
const viewBox = `${r(minX)} ${r(minY)} ${r(maxX - minX)} ${r(maxY - minY)}`;

// ---------- 4) Monograma LC ----------
const mono = (() => {
  const C = serif.charToGlyph("C");
  const L = serif.charToGlyph("L");
  // L y C entrelazadas: la C se monta sobre el pie de la L, como sello de lacre.
  const T = 122;
  const k = T / serif.unitsPerEm;
  const total = L.advanceWidth * k + C.advanceWidth * k - 16;
  const x0 = 90 - total / 2 + 2;
  const pL = L.getPath(x0, 133, T).toPathData(2);
  const pC = C.getPath(x0 + L.advanceWidth * k - 16, 133, T).toPathData(2);
  return { viewBox: "0 0 180 180", d: pL + pC };
})();

// ---------- Salidas ----------
const logoData = {
  viewBox,
  palabra: wordPaths,
  taza,
  vapor,
  coffee: letraPaths.join(""),
  lineas,
  monograma: mono,
};

const logoSvg = (tinta, filetes) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="La Chiquita Coffee">
  <title>La Chiquita Coffee</title>
  <g fill="${tinta}" stroke="${tinta}" stroke-width="3.2" stroke-linejoin="round"><path d="${wordPaths}"/></g>
  <g fill="none" stroke="${tinta}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${taza.map((d) => `<path d="${d}"/>`).join("")}</g>
  <g fill="none" stroke="${tinta}" stroke-width="3" stroke-linecap="round">${vapor.map((d) => `<path d="${d}"/>`).join("")}</g>
  <path fill="${tinta}" d="${logoData.coffee}"/>
  <g stroke="${filetes}" stroke-width="2.4" stroke-linecap="round">${lineas.map((d) => `<path d="${d}"/>`).join("")}</g>
</svg>
`;

mkdirSync("public/brand", { recursive: true });
mkdirSync("public/icons", { recursive: true });
mkdirSync("src/brand", { recursive: true });
writeFileSync("public/brand/la-chiquita-logo-claro.svg", logoSvg(CREMA, CREMA));
writeFileSync("public/brand/la-chiquita-logo-oscuro.svg", logoSvg(CARBON_TINTA, "#8A5A3B"));

const monoSvg = (tinta, fondo, aro, size = 180) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="${size}" height="${size}">
  ${fondo ? `<rect width="180" height="180" fill="${fondo}"/>` : ""}
  ${aro ? `<circle cx="90" cy="90" r="76" fill="none" stroke="${aro}" stroke-width="3"/>` : ""}
  <path fill="${tinta}" d="${mono.d}"/>
</svg>
`;
writeFileSync("public/brand/monograma-lc.svg", monoSvg(COBRE, null, COBRE));

writeFileSync(
  "src/brand/logo-data.ts",
  `// Generado por scripts/generar-marca.mjs — no lo edites a mano.\nexport const LOGO = ${JSON.stringify(logoData, null, 2)} as const;\n`,
);

// Íconos: carbón, aro cobre fino y monograma crema.
const icono = (size, maskable = false) => {
  const s = 180;
  const escala = maskable ? 0.62 : 0.8;
  const off = (s - s * escala) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="${size}" height="${size}">
  <rect width="${s}" height="${s}" fill="${CARBON}"/>
  <g transform="translate(${off} ${off}) scale(${escala})">
    <circle cx="90" cy="90" r="80" fill="none" stroke="${COBRE}" stroke-width="2.6"/>
    <circle cx="90" cy="90" r="72" fill="none" stroke="${COBRE}" stroke-width="0.8" opacity="0.6"/>
    <path fill="${CREMA}" d="${mono.d}"/>
  </g>
</svg>`;
};
const png = (svg, file) => sharp(Buffer.from(svg)).png().toFile(file);
await png(icono(192), "public/icons/icon-192.png");
await png(icono(512), "public/icons/icon-512.png");
await png(icono(512, true), "public/icons/maskable-512.png");
await png(icono(180), "src/app/apple-icon.png");
writeFileSync("src/app/icon.svg", icono(64));
await png(logoSvg(CREMA, CREMA).replace("<svg ", `<svg width="1200" `), "public/brand/la-chiquita-logo-claro.png");
console.log("Marca generada:", { viewBox, cobre: COBRE, crema: CREMA });
