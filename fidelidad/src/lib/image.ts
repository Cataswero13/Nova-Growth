/** Reduce el logo en el navegador antes de subirlo (máx. 512 px). */
export async function resizeImage(file: File, max = 512): Promise<{ blob: Blob; ext: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("No se pudo leer la imagen."));
      el.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.9));
    if (!blob) throw new Error("No se pudo procesar la imagen.");
    // Safari antiguo no genera webp y devuelve png.
    return { blob, ext: blob.type === "image/webp" ? "webp" : "png" };
  } finally {
    URL.revokeObjectURL(url);
  }
}
