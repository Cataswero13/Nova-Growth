import type { MetadataRoute } from "next";

export const SELLITO_ICONS: MetadataRoute.Manifest["icons"] = [
  { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
  { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
  { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

export function sellitoManifest(opts: { id: string; name: string; shortName: string; startUrl: string }): MetadataRoute.Manifest {
  return {
    id: opts.id,
    name: opts.name,
    short_name: opts.shortName,
    description: "Tarjeta de lealtad digital para cafeterías",
    start_url: opts.startUrl,
    scope: "/",
    display: "standalone",
    background_color: "#faf6f1",
    theme_color: "#6f4e37",
    lang: "es",
    icons: SELLITO_ICONS,
  };
}

export const manifestResponse = (m: MetadataRoute.Manifest) =>
  Response.json(m, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
