import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { readableTextOn } from "@/lib/color";

type Brand = { name: string; color: string; logo_url: string | null };

export const SELLITO_CAFE = "#6f4e37";
export const SELLITO_CREMA = "#faf6f1";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** El logo de Sellito (vaso feliz dentro de un sello) como data URI, para usarlo en imágenes generadas. */
export function sellitoMarkDataUri() {
  const svg = readFileSync(join(process.cwd(), "public/icons/sellito-mark.svg"));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/**
 * Descarga el logo del negocio y lo devuelve como data URI que el generador de imágenes entiende.
 * Los logos se suben en WebP, que el generador no lee: se convierten a PNG con sharp.
 */
export async function logoDataUri(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    let buf = Buffer.from(await res.arrayBuffer());
    let type = res.headers.get("content-type") ?? "";
    if (!/png|jpe?g/.test(type)) {
      const sharp = (await import("sharp")).default;
      buf = await sharp(buf).png().toBuffer();
      type = "image/png";
    }
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Ícono cuadrado con la marca del negocio (para la pantalla de inicio del cliente). */
export async function brandIcon(brand: Brand, size: number) {
  const logo = await logoDataUri(brand.logo_url);
  const fg = readableTextOn(brand.color);
  const inner = Math.round(size * 0.72);
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, background: brand.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {logo ? (
          <img alt="" src={logo} width={inner} height={inner} style={{ borderRadius: inner, background: "#fff", objectFit: "cover" }} />
        ) : (
          <div style={{ color: fg, fontSize: size * 0.42, fontWeight: 700, letterSpacing: -size * 0.01 }}>{initials(brand.name)}</div>
        )}
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" } },
  );
}
