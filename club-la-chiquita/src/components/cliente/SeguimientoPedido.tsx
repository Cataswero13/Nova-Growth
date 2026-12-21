"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cancelarPedido } from "@/app/[negocio]/acciones";
import { Boton } from "@/components/ui/Boton";
import { IcAtras, IcCheck } from "@/components/ui/Iconos";
import { pesos } from "@/lib/reglas";
import { sonar, vibrar } from "@/lib/sentidos";
import type { Pedido } from "@/lib/tipos";

const PASOS = [
  { id: "nuevo", titulo: "Recibido", texto: "Tu pedido llegó a la barra." },
  { id: "preparando", titulo: "Preparando", texto: "Tu barista ya está en ello." },
  { id: "listo", titulo: "Listo para recoger", texto: "Pasa a la barra y di tu nombre." },
] as const;

export function SeguimientoPedido({ slug, pedido, zonaHoraria, direccion }: { slug: string; pedido: Pedido; zonaHoraria: string; direccion: string }) {
  const router = useRouter();
  const [cancelando, start] = useTransition();
  const [confirmar, setConfirmar] = useState(false);
  const paso = pedido.estado === "entregado" ? 3 : PASOS.findIndex((p) => p.id === pedido.estado);
  const hora = new Intl.DateTimeFormat("es-MX", { timeZone: zonaHoraria, hour: "numeric", minute: "2-digit" }).format(new Date(pedido.recogerEn));

  // Aviso táctil y sonoro cuando el pedido queda listo.
  useEffect(() => {
    if (pedido.estado !== "listo") return;
    vibrar([30, 80, 30, 80, 120]);
    sonar("pedido");
  }, [pedido.estado]);

  return (
    <main className="pt-4">
      <Link href={`/${slug}`} className="-ml-2 inline-flex min-h-11 items-center gap-1 pr-3 text-tinta-2">
        <IcAtras tam={20} /> Inicio
      </Link>

      <div className="mt-3 text-center">
        <p className="versalitas text-acento">Pedido {pedido.folio}</p>
        <AnimatePresence mode="wait">
          <motion.h1
            key={pedido.estado}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="titulo mt-2 text-[46px] text-tinta"
            aria-live="polite"
          >
            {pedido.estado === "entregado" ? "¡Disfrútalo!" : pedido.estado === "cancelado" ? "Pedido cancelado" : PASOS[paso].titulo}
          </motion.h1>
        </AnimatePresence>
        <p className="mt-1 text-[15px] text-tinta-2">
          {pedido.estado === "entregado"
            ? "Gracias por pedir sin fila."
            : pedido.estado === "cancelado"
              ? "Si fue un error, acércate a la barra."
              : `Pasas a las ${hora}. ${PASOS[paso].texto}`}
        </p>
      </div>

      {pedido.estado !== "cancelado" && (
        <div className="relative mx-auto mt-8 grid h-44 w-44 place-items-center">
          {pedido.estado === "listo" && (
            <motion.span
              className="absolute inset-0 rounded-full border border-acento"
              animate={{ scale: [1, 1.18], opacity: [0.8, 0] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          )}
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
            <circle cx="60" cy="60" r="54" fill="none" stroke="var(--c-sup-3)" strokeWidth="3" />
            <motion.circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="var(--c-acento)"
              strokeWidth="3"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: Math.min(1, (paso + 1) / 3) }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <span className="titulo cifras text-[52px] text-tinta">{pedido.folio}</span>
        </div>
      )}

      <ol className="mt-8 space-y-1">
        {PASOS.map((p, i) => {
          const hecho = i < paso || pedido.estado === "entregado";
          const actual = i === paso;
          return (
            <li key={p.id} className="flex items-center gap-4 rounded-2xl px-2 py-2.5">
              <span
                className={`grid h-9 w-9 place-items-center rounded-full border transition ${hecho ? "border-acento bg-acento text-sobre-acento" : actual ? "border-acento text-acento" : "border-linea text-tinta-3"}`}
              >
                {hecho ? <IcCheck tam={18} /> : <span className="text-[13px]">{i + 1}</span>}
              </span>
              <span className={`text-[16px] ${actual || hecho ? "text-tinta" : "text-tinta-3"}`}>{p.titulo}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 rounded-3xl border border-linea bg-sup p-5">
        <ul className="space-y-2 text-[15px]">
          {pedido.lineas.map((l, i) => (
            <li key={i} className="flex justify-between gap-3">
              <span className="text-tinta">
                {l.cantidad}× {l.nombre} <span className="text-tinta-2">{l.tamano !== "unico" ? `· ${l.tamano}` : ""}</span>
              </span>
              <span className="cifras text-tinta-2">{pesos(l.precio * l.cantidad)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-linea pt-4 text-[17px]">
          <span className="text-tinta">Total · pagas en caja</span>
          <span className="cifras font-semibold text-tinta">{pesos(pedido.total)}</span>
        </div>
        {pedido.nota && <p className="mt-3 text-[14px] text-tinta-2">Nota: {pedido.nota}</p>}
        <p className="mt-3 text-[13px] text-tinta-3">{direccion}</p>
      </div>

      {pedido.estado === "nuevo" && (
        <div className="mt-5 text-center">
          {confirmar ? (
            <div className="flex gap-3">
              <Boton variante="secundario" className="flex-1" onClick={() => setConfirmar(false)}>
                No, seguir
              </Boton>
              <Boton
                variante="peligro"
                className="flex-1"
                disabled={cancelando}
                onClick={() =>
                  start(async () => {
                    await cancelarPedido(slug, pedido.id);
                    router.refresh();
                  })
                }
              >
                Sí, cancelar
              </Boton>
            </div>
          ) : (
            <button onClick={() => setConfirmar(true)} className="min-h-11 text-[15px] text-tinta-2 underline underline-offset-4">
              Cancelar pedido
            </button>
          )}
        </div>
      )}
    </main>
  );
}
