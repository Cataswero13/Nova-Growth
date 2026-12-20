"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState, useTransition } from "react";
import { avanzarPedido } from "@/app/[negocio]/barra/acciones";
import type { cola } from "@/app/[negocio]/barra/acciones";
import { Boton } from "@/components/ui/Boton";
import { IcReloj } from "@/components/ui/Iconos";
import { useReloj } from "@/components/ui/useReloj";
import { hora, pesos } from "@/lib/reglas";
import { sonar, vibrar } from "@/lib/sentidos";
import type { EstadoPedido } from "@/lib/tipos";

export type PedidoCola = Awaited<ReturnType<typeof cola>>[number];

const COLUMNAS: { estado: EstadoPedido; titulo: string; vacio: string }[] = [
  { estado: "nuevo", titulo: "Nuevos", vacio: "Sin pedidos nuevos" },
  { estado: "preparando", titulo: "Preparando", vacio: "Nada en preparación" },
  { estado: "listo", titulo: "Listos", vacio: "Nada esperando" },
];

const ACCION: Partial<Record<EstadoPedido, { a: EstadoPedido; texto: string }>> = {
  nuevo: { a: "preparando", texto: "Empezar" },
  preparando: { a: "listo", texto: "Está listo" },
  listo: { a: "entregado", texto: "Entregado" },
};

const TAMANO: Record<string, string> = { chico: "Chico", mediano: "Mediano", jumbo: "Jumbo", unico: "" };

function minutos(desde: string, ahora: number | null) {
  if (!ahora) return null;
  return Math.max(0, Math.floor((ahora - new Date(desde).getTime()) / 60000));
}

export function ColaPedidos({
  slug,
  pedidos,
  zonaHoraria,
  alCambiar,
  avisar,
}: {
  slug: string;
  pedidos: PedidoCola[];
  zonaHoraria: string;
  alCambiar: () => void;
  avisar: (t: string) => void;
}) {
  const entregados = pedidos.filter((p) => p.estado === "entregado").reverse();
  return (
    <section>
      <div className="grid gap-5 lg:grid-cols-3">
        {COLUMNAS.map((c) => {
          const lista = pedidos.filter((p) => p.estado === c.estado);
          return (
            <div key={c.estado} className="min-w-0">
              <h2 className="flex items-baseline justify-between border-b border-linea pb-2">
                <span className="titulo text-[30px] text-tinta">{c.titulo}</span>
                <span className="cifras text-[18px] text-tinta-2">{lista.length}</span>
              </h2>
              <div className="mt-4 space-y-4">
                <AnimatePresence initial={false}>
                  {lista.map((p) => (
                    <TarjetaPedido key={p.id} slug={slug} p={p} zonaHoraria={zonaHoraria} alCambiar={alCambiar} avisar={avisar} />
                  ))}
                </AnimatePresence>
                {lista.length === 0 && (
                  <p className="rounded-3xl border border-dashed border-linea px-5 py-8 text-center text-[16px] text-tinta-3">{c.vacio}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {entregados.length > 0 && (
        <div className="mt-10">
          <h3 className="versalitas text-tinta-2">Entregados en la última media hora</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {entregados.map((p) => (
              <li key={p.id} className="rounded-full border border-linea px-4 py-2 text-[14.5px] text-tinta-2">
                <span className="cifras text-tinta">{p.folio}</span> · {p.cliente.split(" ")[0]}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function TarjetaPedido({
  slug,
  p,
  zonaHoraria,
  alCambiar,
  avisar,
}: {
  slug: string;
  p: PedidoCola;
  zonaHoraria: string;
  alCambiar: () => void;
  avisar: (t: string) => void;
}) {
  const ahora = useReloj();
  const reducir = useReducedMotion();
  const [pendiente, start] = useTransition();
  const [cancelar, setCancelar] = useState(false);
  const espera = minutos(p.creadoEn, ahora);
  const faltan = ahora ? Math.round((new Date(p.recogerEn).getTime() - ahora) / 60000) : null;
  const tarde = p.estado !== "listo" && faltan !== null && faltan < 0;
  const siguiente = ACCION[p.estado];

  const mover = (a: EstadoPedido) =>
    start(async () => {
      const r = await avanzarPedido(slug, p.id, a);
      if (!r.ok) {
        sonar("error");
        avisar("Ese pedido ya cambió. Actualizando…");
      } else {
        vibrar(12);
        if (a === "listo") avisar(`Avisamos a ${p.cliente.split(" ")[0]}: su pedido está listo`);
        if (a === "entregado")
          avisar(r.sello ? `Entregado. ${r.sello > 1 ? `${r.sello} sellos sumados` : "Sello sumado"} a ${p.cliente.split(" ")[0]}` : "Entregado");
        if (a === "cancelado") avisar(`Pedido ${p.folio} cancelado`);
      }
      alCambiar();
    });

  return (
    <motion.article
      layout={!reducir}
      initial={reducir ? false : { opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reducir ? undefined : { opacity: 0, scale: 0.96 }}
      className={`rounded-[26px] border bg-sup p-5 ${p.estado === "nuevo" ? "border-acento shadow-[0_0_0_4px_var(--c-acento-tenue)]" : "border-linea"}`}
    >
      <header>
        <div className="flex items-start justify-between gap-3">
          <p className="cifras titulo text-[40px] leading-none text-tinta">{p.folio}</p>
          <p className="cifras whitespace-nowrap rounded-full border border-linea px-3 py-1 text-[13.5px] text-tinta-2">
            {espera === null ? "\u00a0" : espera < 1 ? "Recién llegó" : `Hace ${espera} min`}
          </p>
        </div>
        <p className="mt-1.5 text-[18px] leading-snug text-tinta">{p.cliente}</p>
        <p className={`mt-1 flex items-center gap-1.5 text-[15px] ${tarde ? "text-alerta" : "text-tinta-2"}`}>
          <IcReloj className="h-4 w-4 shrink-0" /> Recoge a las {hora(p.recogerEn, zonaHoraria)}
          {tarde && " · ya pasó la hora"}
        </p>
      </header>
      <ul className="mt-4 space-y-1.5 border-t border-linea pt-4">
        {p.lineas.map((l, i) => (
          <li key={i} className="flex gap-3 text-[18px] text-tinta">
            <span className="cifras w-7 shrink-0 text-acento">{l.cantidad}×</span>
            <span className="min-w-0">
              {l.nombre}
              {TAMANO[l.tamano] && <span className="text-tinta-2"> · {TAMANO[l.tamano]}</span>}
            </span>
          </li>
        ))}
      </ul>
      {p.nota && <p className="mt-3 rounded-2xl bg-acento-tenue px-4 py-2.5 text-[16px] text-tinta">“{p.nota}”</p>}
      <p className="mt-3 text-[14.5px] text-tinta-2">{pesos(p.total)} · paga en caja</p>

      {cancelar ? (
        <div className="mt-4 flex gap-2">
          <Boton variante="secundario" tam="lg" className="flex-1" onClick={() => setCancelar(false)}>
            No
          </Boton>
          <Boton variante="peligro" tam="lg" className="flex-1" onClick={() => mover("cancelado")} disabled={pendiente}>
            Sí, cancelar
          </Boton>
        </div>
      ) : (
        siguiente && (
          <div className="mt-4 flex gap-2">
            <Boton tam="lg" className="flex-1 whitespace-nowrap px-4 text-[18px]" onClick={() => mover(siguiente.a)} disabled={pendiente}>
              {siguiente.texto}
            </Boton>
            {p.estado !== "listo" && (
              <Boton variante="fantasma" tam="lg" className="px-4" onClick={() => setCancelar(true)} aria-label={`Cancelar pedido ${p.folio}`}>
                Cancelar
              </Boton>
            )}
          </div>
        )
      )}
    </motion.article>
  );
}
