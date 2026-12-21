import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PinPad } from "@/components/barra/PinPad";
import { MenuLateral, MenuMovil } from "@/components/panel/NavPanel";
import { obtenerNegocio } from "@/lib/club";
import { esModoDemo } from "@/lib/datos";
import { DEMO } from "@/lib/datos/demo";
import { sesionPersonal } from "@/lib/sesion";
import { salirPanel } from "./acciones";

export const metadata: Metadata = { title: "Panel", robots: { index: false } };

export default async function LayoutPanel({ children, params }: LayoutProps<"/[negocio]/panel">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const s = await sesionPersonal(n.id);
  if (!s) return <PinPad slug={slug} titulo="Panel" destino={`/${slug}/panel`} pista={esModoDemo ? `Demo · PIN de la dueña ${DEMO.pinDueno}` : null} />;
  if (s.rol !== "dueno")
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        <div className="max-w-sm">
          <h1 className="titulo text-[40px] text-tinta">Este panel es para la dueña</h1>
          <p className="mt-3 text-[16px] text-tinta-2">
            Entraste como {s.nombre}. Desde la barra puedes sumar sellos, ver pedidos y cobrar tarjetas de regalo.
          </p>
          <Link href={`/${slug}/barra`} className="mt-6 inline-flex min-h-14 items-center rounded-full bg-acento px-8 font-medium text-sobre-acento">
            Ir a la barra
          </Link>
          <form action={salirPanel.bind(null, slug)} className="mt-3">
            <button className="min-h-12 text-[15px] text-tinta-2 underline-offset-4 hover:underline">Entrar con otro PIN</button>
          </form>
        </div>
      </main>
    );
  return (
    <div className="flex min-h-dvh">
      <MenuLateral slug={slug} nombre={s.nombre} demo={esModoDemo} />
      <div className="min-w-0 flex-1">
        <MenuMovil slug={slug} demo={esModoDemo} />
        <main className="mx-auto max-w-6xl px-5 pb-32 pt-6 md:px-8 lg:pb-16 lg:pt-10 print:p-0">{children}</main>
      </div>
    </div>
  );
}
