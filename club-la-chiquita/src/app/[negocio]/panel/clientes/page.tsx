import { notFound } from "next/navigation";
import { ListaClientes, type FilaCliente } from "@/components/panel/ListaClientes";
import { Encabezado } from "@/components/ui/Boton";
import { filtrarSegmento, obtenerNegocio, resumenClientes, type ResumenCliente } from "@/lib/club";
import type { Nivel } from "@/lib/tipos";
import { haceCuanto, nivelDe, telefonoVisible } from "@/lib/reglas";
import { sesionPersonal } from "@/lib/sesion";

export default async function Clientes({ params, searchParams }: PageProps<"/[negocio]/panel/clientes">) {
  const { negocio: slug } = await params;
  const { filtro } = await searchParams;
  const n = await obtenerNegocio(slug);
  if (!n || !(await sesionPersonal(n.id, ["dueno"]))) notFound();
  const clientes = await resumenClientes(n);
  const cumple = new Set(filtrarSegmento(clientes, { tipo: "cumpleaneros" }, n.config).map((c) => c.miembro.id));
  const filas = filasDe(clientes, cumple, n.config.niveles);
  return (
    <div>
      <Encabezado antetitulo="Clientes" titulo={`${filas.length} en el club`}>
        Toca a alguien para ver su historia completa.
      </Encabezado>
      <ListaClientes
        slug={slug}
        filas={filas}
        porTarjeta={n.config.sellos.porTarjeta}
        niveles={n.config.niveles.map((x) => ({ id: x.id, nombre: x.nombre }))}
        filtroInicial={typeof filtro === "string" ? filtro : "todos"}
      />
    </div>
  );
}

function filasDe(clientes: ResumenCliente[], cumple: Set<string>, niveles: Nivel[]): FilaCliente[] {
  const ahora = Date.now();
  return clientes.map((c) => {
    const e = nivelDe(c.visitasAnio, niveles);
    return {
      id: c.miembro.id,
      nombre: c.miembro.nombre,
      telefono: telefonoVisible(c.miembro.telefono),
      nivel: c.nivel,
      nivelId: c.nivelId,
      visitas: c.visitas,
      enTarjeta: c.enTarjeta,
      premios: c.premiosDisponibles,
      ultima: haceCuanto(c.ultimaVisita),
      diasSinVenir: c.ultimaVisita ? Math.floor((ahora - new Date(c.ultimaVisita).getTime()) / 864e5) : null,
      cerca: Boolean(e.siguiente && e.faltan <= 2),
      cumple: cumple.has(c.miembro.id),
    };
  });
}
