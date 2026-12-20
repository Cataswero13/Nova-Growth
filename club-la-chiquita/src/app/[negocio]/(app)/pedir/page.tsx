import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Menu } from "@/components/cliente/Menu";
import { IcFlecha, IcReloj } from "@/components/ui/Iconos";
import { abiertoAhora, miembroActual, obtenerNegocio, vistaMiembro } from "@/lib/club";
import { esModoDemo } from "@/lib/datos";

export const metadata = { title: "Pedir sin fila" };

export default async function Pedir({ params }: PageProps<"/[negocio]/pedir">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const v = (await vistaMiembro(n, m.id))!;
  const c = n.config;
  const abierto = esModoDemo || abiertoAhora(c);
  return (
    <main className="pt-4">
      <p className="versalitas text-acento">Pide sin fila</p>
      <h1 className="titulo mt-1.5 text-[42px] text-tinta">¿Qué se te antoja?</h1>
      <p className="mt-1 text-[15px] text-tinta-2">Elige, dinos cuándo pasas y pagas en caja al recoger.</p>
      {!abierto && (
        <p className="mt-4 rounded-2xl border border-alerta/40 px-4 py-3 text-[14.5px] text-alerta">
          Ahora estamos cerrados. Puedes ver el menú y pedir en nuestro horario.
        </p>
      )}
      {v.pedidoActivo && (
        <Link
          href={`/${slug}/pedido/${v.pedidoActivo.id}`}
          className="mt-5 flex items-center gap-3 rounded-2xl border border-linea-fuerte bg-sup p-4 text-[15px]"
        >
          <IcReloj className="text-acento" />
          <span className="flex-1 text-tinta">Tienes el pedido {v.pedidoActivo.folio} en curso</span>
          <IcFlecha tam={20} className="text-acento" />
        </Link>
      )}
      <Menu
        slug={slug}
        menu={c.menu.filter((p) => p.disponible)}
        tiempos={c.pedidos.tiemposMinutos}
        tamanosSello={c.sellos.tamanosQueSuman}
        zonaHoraria={c.zonaHoraria}
        abierto={abierto}
      />
    </main>
  );
}
