import { notFound, redirect } from "next/navigation";
import { TabBar } from "@/components/cliente/TabBar";
import { EnVivo } from "@/components/ui/EnVivo";
import { miembroActual, obtenerNegocio } from "@/lib/club";
import { almacen } from "@/lib/datos";
import { canalMiembro, transporte } from "@/lib/envivo";

export default async function LayoutApp({ children, params }: LayoutProps<"/[negocio]">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const sinLeer = (await almacen().avisosDe(m.id)).filter((a) => !a.leidoEn).length;
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md">
      <EnVivo canal={canalMiembro(m.id)} transporte={transporte()} />
      <div className="pt-seguro px-5 pb-32">{children}</div>
      <TabBar slug={slug} avisos={sinLeer} pedidos={n.config.pedidos.activo} />
    </div>
  );
}
