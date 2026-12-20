import { notFound } from "next/navigation";
import { EditorAvisos } from "@/components/panel/EditorAvisos";
import { Encabezado } from "@/components/ui/Boton";
import { PLANTILLAS_AVISO } from "@/config/textos";
import { obtenerNegocio, resumenClientes } from "@/lib/club";
import { almacen } from "@/lib/datos";
import { fechaHora } from "@/lib/reglas";
import { sesionPersonal } from "@/lib/sesion";
import type { Segmento } from "@/lib/tipos";

export default async function Avisos({ params, searchParams }: PageProps<"/[negocio]/panel/avisos">) {
  const { negocio: slug } = await params;
  const { plantilla, segmento } = await searchParams;
  const n = await obtenerNegocio(slug);
  if (!n || !(await sesionPersonal(n.id, ["dueno"]))) notFound();
  const [campanas, clientes] = await Promise.all([almacen().campanas(n.id), resumenClientes(n)]);
  const ejemplo = clientes.find((c) => c.miembro.aceptaAvisos) ?? clientes[0];
  const nombreSeg = (s: Segmento) =>
    s.tipo === "todos"
      ? "Todos"
      : s.tipo === "inactivos"
        ? `Sin venir ${s.dias}+ días`
        : s.tipo === "cumpleaneros"
          ? "Cumpleañeros"
          : `Nivel ${n.config.niveles.find((x) => x.id === s.nivelId)?.nombre ?? ""}`;

  return (
    <div>
      <Encabezado antetitulo="Avisos" titulo="Habla con tus clientes">
        Llegan a su app y por WhatsApp. Úsalos con cariño: uno o dos por semana basta.
      </Encabezado>
      <EditorAvisos
        slug={slug}
        negocio={n.config.nombreCorto}
        niveles={n.config.niveles.map((x) => ({ id: x.id, nombre: x.nombre }))}
        plantillaInicial={typeof plantilla === "string" ? plantilla : null}
        segmentoInicial={typeof segmento === "string" ? segmento : null}
        ejemplo={{ nombre: ejemplo?.miembro.nombre ?? "Sofía", faltan: n.config.sellos.porTarjeta - (ejemplo?.enTarjeta ?? 0) }}
      />
      <section className="mt-14">
        <h2 className="titulo text-[30px] text-tinta">Avisos enviados</h2>
        {campanas.length ? (
          <ul className="mt-4 divide-y divide-linea rounded-[24px] border border-linea bg-sup">
            {campanas
              .sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
              .slice(0, 20)
              .map((c) => (
                <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4">
                  <div className="min-w-0">
                    <p className="text-[15.5px] font-medium text-tinta">{c.titulo.replace("{nombre}", "…")}</p>
                    <p className="text-[13.5px] text-tinta-2">
                      {PLANTILLAS_AVISO.find((p) => p.id === c.plantilla)?.nombre ?? "Libre"} · {nombreSeg(c.segmento)}
                    </p>
                  </div>
                  <p className="text-[13.5px] text-tinta-2">
                    <span className="font-semibold text-tinta">{c.destinatarios}</span> clientes · {fechaHora(c.creadoEn, n.config.zonaHoraria)}
                  </p>
                </li>
              ))}
          </ul>
        ) : (
          <p className="mt-4 text-[15px] text-tinta-2">Aún no mandas avisos.</p>
        )}
      </section>
    </div>
  );
}
