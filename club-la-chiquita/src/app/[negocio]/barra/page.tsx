import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Barra } from "@/components/barra/Barra";
import { PinPad } from "@/components/barra/PinPad";
import { colaDePedidos, obtenerNegocio } from "@/lib/club";
import { esModoDemo } from "@/lib/datos";
import { DEMO } from "@/lib/datos/demo";
import { canalBarra, transporte } from "@/lib/envivo";
import { sesionPersonal } from "@/lib/sesion";
import type { Tamano } from "@/lib/tipos";

export const metadata: Metadata = { title: "Barra", robots: { index: false } };

const TAMANOS: { id: Tamano; nombre: string }[] = [
  { id: "chico", nombre: "Chico" },
  { id: "mediano", nombre: "Mediano" },
  { id: "jumbo", nombre: "Jumbo" },
];

export default async function PaginaBarra({ params }: PageProps<"/[negocio]/barra">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const s = await sesionPersonal(n.id);
  if (!s)
    return (
      <PinPad slug={slug} titulo="Barra" destino={`/${slug}/barra`} pista={esModoDemo ? `Demo · barista ${DEMO.pinBarista} · dueña ${DEMO.pinDueno}` : null} />
    );

  const c = n.config;
  return (
    <Barra
      slug={slug}
      personal={{ nombre: s.nombre, esDueno: s.rol === "dueno" }}
      canal={canalBarra(n.id)}
      transporte={transporte()}
      colaInicial={await colaDePedidos(n)}
      pedidosActivos={c.pedidos.activo}
      config={{
        porTarjeta: c.sellos.porTarjeta,
        premios: c.premios.filter((p) => p.activo).map((p) => p.nombre),
        iconoSello: c.marca.iconoSello,
        zonaHoraria: c.zonaHoraria,
        tamanos: TAMANOS.map((t) => ({ ...t, suma: c.sellos.tamanosQueSuman.includes(t.id) })),
      }}
    />
  );
}
