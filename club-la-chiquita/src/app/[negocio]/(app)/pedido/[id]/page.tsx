import { notFound, redirect } from "next/navigation";
import { SeguimientoPedido } from "@/components/cliente/SeguimientoPedido";
import { miembroActual, obtenerNegocio, pedidoDeMiembro } from "@/lib/club";

export const metadata = { title: "Tu pedido" };

export default async function Pedido({ params }: PageProps<"/[negocio]/pedido/[id]">) {
  const { negocio: slug, id } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const p = await pedidoDeMiembro(n, m.id, id);
  if (!p) notFound();
  return <SeguimientoPedido slug={slug} pedido={p} zonaHoraria={n.config.zonaHoraria} direccion={n.config.direccion} />;
}
