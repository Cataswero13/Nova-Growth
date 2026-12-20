"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { reiniciarDemostracion } from "@/app/[negocio]/acciones-demo";
import { salirPanel } from "@/app/[negocio]/panel/acciones";
import { SelectorTema } from "@/components/cliente/Perfil";
import { Logo } from "@/components/marca/Logo";
import { IcAjustes, IcGrafica, IcMegafono, IcPersonas, IcQr, IcSalir, IcTaza, IcUsuario } from "@/components/ui/Iconos";

const SECCIONES = [
  { ruta: "", texto: "Resumen", icono: IcGrafica },
  { ruta: "/avisos", texto: "Avisos", icono: IcMegafono },
  { ruta: "/clientes", texto: "Clientes", icono: IcPersonas },
  { ruta: "/configuracion", texto: "Ajustes", icono: IcAjustes },
];

function useActiva(slug: string) {
  const ruta = usePathname();
  const base = `/${slug}/panel`;
  return (r: string) => (r === "" ? ruta === base : ruta.startsWith(base + r));
}

/** Barra lateral en laptop. */
export function MenuLateral({ slug, nombre, demo }: { slug: string; nombre: string; demo: boolean }) {
  const activa = useActiva(slug);
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-linea px-5 py-7 lg:flex print:hidden">
      <Logo className="w-32 text-tinta" />
      <p className="versalitas mt-3 text-acento">Panel</p>
      <nav className="mt-8 space-y-1" aria-label="Secciones del panel">
        {SECCIONES.map((s) => (
          <Link
            key={s.ruta}
            href={`/${slug}/panel${s.ruta}`}
            aria-current={activa(s.ruta) ? "page" : undefined}
            className={`relative flex min-h-12 items-center gap-3 rounded-2xl px-4 text-[15.5px] transition ${activa(s.ruta) ? "text-tinta" : "text-tinta-2 hover:text-tinta"}`}
          >
            {activa(s.ruta) && (
              <motion.span
                layoutId="nav-panel"
                className="absolute inset-0 rounded-2xl bg-acento-tenue"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <s.icono className="relative h-5 w-5" />
            <span className="relative">{s.texto === "Ajustes" ? "Configuración" : s.texto}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-8 space-y-1 border-t border-linea pt-6">
        <Link href={`/${slug}/barra`} className="flex min-h-11 items-center gap-3 rounded-2xl px-4 text-[14.5px] text-tinta-2 hover:text-tinta">
          <IcTaza className="h-5 w-5" /> Abrir la barra
        </Link>
        <Link href={`/${slug}/bienvenida`} className="flex min-h-11 items-center gap-3 rounded-2xl px-4 text-[14.5px] text-tinta-2 hover:text-tinta">
          <IcUsuario className="h-5 w-5" /> Ver la app del cliente
        </Link>
        <Link href={`/${slug}/panel/cartel`} className="flex min-h-11 items-center gap-3 rounded-2xl px-4 text-[14.5px] text-tinta-2 hover:text-tinta">
          <IcQr className="h-5 w-5" /> Cartel QR
        </Link>
      </div>
      <div className="mt-auto space-y-4">
        <SelectorTema compacto />
        {demo && <ReiniciarDemo slug={slug} />}
        <form action={salirPanel.bind(null, slug)} className="flex items-center justify-between gap-2 border-t border-linea pt-4">
          <span className="text-[14px] text-tinta-2">{nombre}</span>
          <button className="flex min-h-11 items-center gap-2 rounded-full px-3 text-[14px] text-tinta-2 hover:text-tinta">
            <IcSalir className="h-5 w-5" /> Salir
          </button>
        </form>
      </div>
    </aside>
  );
}

/** Encabezado y barra inferior en el celular. */
export function MenuMovil({ slug, demo }: { slug: string; demo: boolean }) {
  const activa = useActiva(slug);
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <header className="pt-seguro sticky top-0 z-30 flex items-center justify-between border-b border-linea bg-fondo/90 px-5 pb-3 backdrop-blur-xl lg:hidden print:hidden">
        <Logo className="w-24 text-tinta" />
        <button
          onClick={() => setAbierto((a) => !a)}
          aria-expanded={abierto}
          className="min-h-11 rounded-full border border-linea px-4 text-[14px] text-tinta-2"
        >
          Más
        </button>
      </header>
      {abierto && (
        <div className="space-y-3 border-b border-linea bg-sup px-5 py-4 lg:hidden">
          <div className="flex flex-wrap gap-2 text-[14px]">
            <Link href={`/${slug}/barra`} className="min-h-11 rounded-full border border-linea px-4 py-2.5 text-tinta-2">
              Abrir la barra
            </Link>
            <Link href={`/${slug}/bienvenida`} className="min-h-11 rounded-full border border-linea px-4 py-2.5 text-tinta-2">
              App del cliente
            </Link>
            <form action={salirPanel.bind(null, slug)}>
              <button className="min-h-11 rounded-full border border-linea px-4 text-tinta-2">Salir</button>
            </form>
          </div>
          <SelectorTema />
          {demo && <ReiniciarDemo slug={slug} />}
        </div>
      )}
      <nav
        className="pb-seguro fixed inset-x-0 bottom-0 z-30 flex print:hidden border-t border-linea bg-fondo/92 px-2 pt-1.5 backdrop-blur-xl lg:hidden"
        aria-label="Secciones del panel"
      >
        {SECCIONES.map((s) => (
          <Link
            key={s.ruta}
            href={`/${slug}/panel${s.ruta}`}
            aria-current={activa(s.ruta) ? "page" : undefined}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[12px] ${activa(s.ruta) ? "text-acento" : "text-tinta-2"}`}
          >
            <s.icono className="h-6 w-6" />
            {s.texto}
          </Link>
        ))}
      </nav>
    </>
  );
}

function ReiniciarDemo({ slug }: { slug: string }) {
  const [paso, setPaso] = useState<"normal" | "confirmar" | "listo">("normal");
  const [pendiente, start] = useTransition();
  if (paso === "listo")
    return (
      <p className="rounded-2xl border border-exito/40 px-4 py-3 text-[13.5px] text-exito" role="status">
        Demo reiniciada
      </p>
    );
  return paso === "confirmar" ? (
    <div className="rounded-2xl border border-alerta/40 p-3 text-[13.5px]">
      <p className="text-tinta">¿Volver a los datos de ejemplo? Se borra lo que hiciste en la demo.</p>
      <div className="mt-2 flex gap-2">
        <button onClick={() => setPaso("normal")} className="min-h-10 flex-1 rounded-full border border-linea text-tinta-2">
          No
        </button>
        <button
          disabled={pendiente}
          onClick={() =>
            start(async () => {
              await reiniciarDemostracion(slug);
              setPaso("listo");
              location.reload();
            })
          }
          className="min-h-10 flex-1 rounded-full bg-alerta font-medium text-fondo"
        >
          Sí, reiniciar
        </button>
      </div>
    </div>
  ) : (
    <button onClick={() => setPaso("confirmar")} className="min-h-11 w-full rounded-2xl border border-dashed border-alerta/50 px-4 text-[13.5px] text-alerta">
      Reiniciar demo
    </button>
  );
}
