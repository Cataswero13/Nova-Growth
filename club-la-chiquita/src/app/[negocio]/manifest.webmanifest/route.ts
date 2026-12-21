import { obtenerNegocio } from "@/lib/club";

// Manifiesto por negocio: cada cafetería instala "su" app con su nombre y colores.
export async function GET(_req: Request, ctx: { params: Promise<{ negocio: string }> }) {
  const { negocio: slug } = await ctx.params;
  const n = await obtenerNegocio(slug);
  if (!n) return new Response("No encontrado", { status: 404 });
  const c = n.config;
  return Response.json(
    {
      name: c.nombreClub,
      short_name: c.nombreCorto,
      description: `Tu tarjeta de sellos de ${c.nombre}. Pide sin fila y gana café gratis.`,
      id: `/${slug}`,
      start_url: `/${slug}`,
      scope: `/${slug}`,
      display: "standalone",
      orientation: "portrait",
      background_color: c.marca.colores.fondo,
      theme_color: c.marca.colores.fondo,
      lang: "es-MX",
      icons: [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
      shortcuts: [
        { name: "Mi código", url: `/${slug}/codigo`, icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
        { name: "Pedir sin fila", url: `/${slug}/pedir`, icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } },
  );
}
