"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useRef, useState, useTransition } from "react";
import { cola, salirBarra } from "@/app/[negocio]/barra/acciones";
import { Logo } from "@/components/marca/Logo";
import { IcGrafica, IcPedido, IcRegalo, IcSalir, IcTaza } from "@/components/ui/Iconos";
import { useEnVivo, type Transporte } from "@/components/ui/useEnVivo";
import { useReloj } from "@/components/ui/useReloj";
import { hora } from "@/lib/reglas";
import { prepararAudio, sonar, vibrar } from "@/lib/sentidos";
import { ColaPedidos, type PedidoCola } from "./ColaPedidos";
import { CobrarRegalo } from "./CobrarRegalo";
import { PanelSellos, type ConfigBarra } from "./PanelSellos";

type Pestana = "sellos" | "pedidos" | "regalos";

export function Barra(p: {
  slug: string;
  personal: { nombre: string; esDueno: boolean };
  canal: string;
  transporte: Transporte;
  colaInicial: PedidoCola[];
  config: ConfigBarra;
  pedidosActivos: boolean;
}) {
  const [pestana, setPestana] = useState<Pestana>("sellos");
  const [pedidos, setPedidos] = useState(p.colaInicial);
  const [aviso, setAviso] = useState<{ id: number; texto: string } | null>(null);
  const [, start] = useTransition();
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ahora = useReloj();
  const nuevos = pedidos.filter((x) => x.estado === "nuevo").length;

  const avisar = useCallback((texto: string) => {
    if (temporizador.current) clearTimeout(temporizador.current);
    setAviso({ id: Date.now(), texto });
    temporizador.current = setTimeout(() => setAviso(null), 3800);
  }, []);

  const refrescar = useCallback(
    () =>
      start(async () => {
        try {
          setPedidos(await cola(p.slug));
        } catch {
          location.reload();
        }
      }),
    [p.slug],
  );

  useEnVivo(p.canal, p.transporte, (e) => {
    if (e.tipo === "pedido-nuevo") {
      sonar("pedido");
      vibrar([30, 60, 30]);
      avisar(`Pedido nuevo ${String(e.datos?.folio ?? "")}`);
    }
    refrescar();
  });

  const pestanas: { id: Pestana; texto: string; icono: typeof IcTaza; cuenta?: number }[] = [
    { id: "sellos", texto: "Sellos", icono: IcTaza },
    ...(p.pedidosActivos ? [{ id: "pedidos" as const, texto: "Pedidos", icono: IcPedido, cuenta: nuevos }] : []),
    { id: "regalos", texto: "Regalos", icono: IcRegalo },
  ];

  return (
    <div className="min-h-dvh" onPointerDown={prepararAudio}>
      <header className="pt-seguro sticky top-0 z-30 border-b border-linea bg-fondo/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 md:gap-4 md:px-8">
          <Logo className="w-20 shrink-0 text-tinta md:w-28" />
          <nav className="ml-auto flex gap-1 rounded-full border border-linea bg-sup p-1 md:ml-6 md:gap-1.5 md:p-1.5" aria-label="Secciones de la barra">
            {pestanas.map((t) => (
              <button
                key={t.id}
                onClick={() => setPestana(t.id)}
                aria-label={t.cuenta ? `${t.texto}, ${t.cuenta} nuevos` : t.texto}
                aria-current={pestana === t.id ? "page" : undefined}
                className={`relative flex min-h-12 items-center gap-2 rounded-full px-3.5 text-[16px] font-medium transition md:px-6 md:text-[17px] ${
                  pestana === t.id ? "text-sobre-acento" : "text-tinta-2 hover:text-tinta"
                }`}
              >
                {pestana === t.id && (
                  <motion.span
                    layoutId="pestana-barra"
                    className="absolute inset-0 rounded-full bg-acento"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <t.icono className="relative h-5 w-5" />
                <span className="relative hidden sm:inline">{t.texto}</span>
                {!!t.cuenta && (
                  <span className="cifras relative grid h-6 min-w-6 place-items-center rounded-full bg-tinta px-1.5 text-[13px] text-fondo">{t.cuenta}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-4 md:flex">
            <span className="text-right leading-tight">
              <span className="block text-[15px] text-tinta">{p.personal.nombre}</span>
              <span className="cifras block text-[13px] text-tinta-3">{ahora ? hora(new Date(ahora).toISOString(), p.config.zonaHoraria) : "\u00a0"}</span>
            </span>
          </div>
          {p.personal.esDueno && (
            <Link
              href={`/${p.slug}/panel`}
              className="grid h-12 w-12 place-items-center rounded-full border border-linea text-tinta-2 hover:text-tinta"
              aria-label="Ir al panel"
            >
              <IcGrafica />
            </Link>
          )}
          <form action={salirBarra.bind(null, p.slug)}>
            <button
              className="grid h-12 w-12 place-items-center rounded-full border border-linea text-tinta-2 hover:text-tinta"
              aria-label="Cerrar sesión de barra"
            >
              <IcSalir />
            </button>
          </form>
        </div>
      </header>

      <main className="pb-seguro mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10 lg:px-8">
        {/* Se mantienen montadas para no perder lo que estaba haciendo el barista al cambiar de pestaña */}
        <div hidden={pestana !== "sellos"}>
          <PanelSellos slug={p.slug} config={p.config} avisar={avisar} />
        </div>
        {p.pedidosActivos && (
          <div hidden={pestana !== "pedidos"}>
            <ColaPedidos slug={p.slug} pedidos={pedidos} zonaHoraria={p.config.zonaHoraria} alCambiar={refrescar} avisar={avisar} />
          </div>
        )}
        <div hidden={pestana !== "regalos"}>
          <CobrarRegalo slug={p.slug} avisar={avisar} />
        </div>
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {aviso && (
            <motion.button
              key={aviso.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => {
                if (aviso.texto.startsWith("Pedido nuevo")) setPestana("pedidos");
                setAviso(null);
              }}
              className="pointer-events-auto rounded-full border border-linea-fuerte bg-sup-2 px-6 py-3.5 text-[17px] text-tinta shadow-2xl"
            >
              {aviso.texto}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
