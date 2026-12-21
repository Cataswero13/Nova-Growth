import { notFound, redirect } from "next/navigation";
import { Regalar } from "@/components/cliente/Regalar";
import { Encabezado } from "@/components/ui/Boton";
import { miembroActual, obtenerNegocio } from "@/lib/club";
import { almacen } from "@/lib/datos";
import { primerNombre } from "@/lib/reglas";

export const metadata = { title: "Regala un café" };

export default async function PaginaRegalar({ params }: PageProps<"/[negocio]/regalar">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const enviados = await almacen().regalosDe(m.id);
  return (
    <main className="pt-4">
      <Encabezado antetitulo="Tarjeta de regalo" titulo="Regala un café">
        Llega por WhatsApp con tu mensaje y se usa en caja.
      </Encabezado>
      <Regalar
        slug={slug}
        de={primerNombre(m.nombre)}
        montos={n.config.regalos.montos}
        enviados={enviados.map((t) => ({ codigo: t.codigo, para: t.paraNombre, monto: t.monto, saldo: t.saldo }))}
      />
    </main>
  );
}
