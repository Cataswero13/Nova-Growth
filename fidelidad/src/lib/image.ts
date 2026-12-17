export type LogoFit = "cover" | "contain";

const UNREADABLE =
  "No pudimos leer esa imagen. Si es una foto de iPhone (HEIC), toma una captura de pantalla del logo y súbela, o elige un JPG o PNG.";

function loadImage(file: File): Promise<{ img: HTMLImageElement; revoke: () => void }> {
  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve({ img: el, revoke: () => URL.revokeObjectURL(url) });
    el.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(UNREADABLE));
    };
    el.src = url;
  });
}

async function toBlob(canvas: HTMLCanvasElement): Promise<{ blob: Blob; ext: string }> {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.9));
  if (!blob) throw new Error("No se pudo procesar la imagen.");
  // Safari antiguo no genera webp y devuelve png.
  return { blob, ext: blob.type === "image/webp" ? "webp" : "png" };
}

/** Sugerencia: logos casi cuadrados llenan el círculo; los alargados se muestran completos. */
export async function suggestLogoFit(file: File): Promise<LogoFit> {
  const { img, revoke } = await loadImage(file);
  revoke();
  const ratio = img.naturalWidth / img.naturalHeight;
  return ratio > 1.25 || ratio < 0.8 ? "contain" : "cover";
}

/**
 * Prepara el logo en el navegador: imagen cuadrada de 512 px lista para el círculo.
 * - "cover": recorta al centro para llenar el círculo (fotos, logos cuadrados).
 * - "contain": deja el logo completo dentro del círculo, con fondo transparente.
 */
export async function prepareLogo(file: File, fit: LogoFit, size = 512): Promise<{ blob: Blob; ext: string }> {
  if (file.size > 25 * 1024 * 1024) throw new Error("La imagen es muy pesada (máx. 25 MB).");
  const { img, revoke } = await loadImage(file);
  try {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    if (fit === "cover") {
      const side = Math.min(w, h);
      ctx.drawImage(img, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
    } else {
      // Que la diagonal quepa en el círculo para que no se corte ninguna esquina.
      const scale = (size * 0.96) / Math.hypot(w, h);
      const dw = w * scale;
      const dh = h * scale;
      ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
    }
    return await toBlob(canvas);
  } finally {
    revoke();
  }
}
