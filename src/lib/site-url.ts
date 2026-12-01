import { site } from "@/content";

/**
 * Dirección pública del sitio, usada para la imagen al compartir (WhatsApp/Facebook),
 * el sitemap y los datos para Google.
 *
 * 1. Si en content.ts pusiste tu dominio propio (site.url), se usa ese.
 * 2. Si no, en Vercel se usa sola la dirección de producción
 *    (tu dominio conectado o tu-proyecto.vercel.app).
 * 3. En tu computadora: http://localhost:3000
 */
function resolve(): string {
  const own = site.url.trim();
  if (own) return own.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteUrl = resolve();
