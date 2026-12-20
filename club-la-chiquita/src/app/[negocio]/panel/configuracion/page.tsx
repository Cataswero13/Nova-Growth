import { notFound } from "next/navigation";
import { EditorConfig } from "@/components/panel/EditorConfig";
import { Encabezado } from "@/components/ui/Boton";
import { obtenerNegocio } from "@/lib/club";
import { sesionPersonal } from "@/lib/sesion";

export default async function Configuracion({ params }: PageProps<"/[negocio]/panel/configuracion">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n || !(await sesionPersonal(n.id, ["dueno"]))) notFound();
  return (
    <div>
      <Encabezado antetitulo="Configuración" titulo="Tu club, tus reglas">
        Cambia lo que necesites. Nada se guarda hasta que tocas «Guardar».
      </Encabezado>
      <EditorConfig slug={slug} inicial={n.config} />
    </div>
  );
}
