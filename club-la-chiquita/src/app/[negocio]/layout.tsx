import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONFIG_LA_CHIQUITA } from "@/config/la-chiquita";
import { obtenerNegocio } from "@/lib/club";

export async function generateMetadata({ params }: LayoutProps<"/[negocio]">): Promise<Metadata> {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) return {};
  return {
    title: { default: n.config.nombreClub, template: `%s · ${n.config.nombreClub}` },
    manifest: `/${slug}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: n.config.nombreCorto, statusBarStyle: "black-translucent" },
  };
}

export default async function LayoutNegocio({ children, params }: LayoutProps<"/[negocio]">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  // Colores propios de cada cafetería (multi-negocio): solo se inyectan si cambian.
  const c = n.config.marca.colores;
  const d = CONFIG_LA_CHIQUITA.marca.colores;
  const propio = c.cobre !== d.cobre || c.fondo !== d.fondo || c.crema !== d.crema || c.superficie !== d.superficie;
  return (
    <>
      {propio && <style>{`:root:not([data-tema="claro"]){--c-fondo:${c.fondo};--c-sup:${c.superficie};--c-acento:${c.cobre};--c-tinta:${c.crema}}`}</style>}
      {children}
    </>
  );
}
