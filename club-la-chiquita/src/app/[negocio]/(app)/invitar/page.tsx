import { notFound, redirect } from "next/navigation";
import { Invitar } from "@/components/cliente/Invitar";
import { Encabezado } from "@/components/ui/Boton";
import { TEXTOS, rellenar } from "@/config/textos";
import { miembroActual, obtenerNegocio } from "@/lib/club";
import { almacen } from "@/lib/datos";
import { enlaceCompartir } from "@/lib/whatsapp";
import { origenPeticion } from "../../acciones";

export const metadata = { title: "Invita a un amigo" };

export default async function PaginaInvitar({ params }: PageProps<"/[negocio]/invitar">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const enlace = `${await origenPeticion()}/${slug}/unirme?invita=${m.codigoInvitacion}`;
  const texto = rellenar(TEXTOS.whatsapp.invitar, { club: n.config.nombreClub, codigo: m.codigoInvitacion, enlace });
  const invitados = (await almacen().miembros(n.id)).filter((x) => x.invitadoPor === m.id).length;
  return (
    <main className="pt-4">
      <Encabezado antetitulo="Invita a un amigo" titulo="Un sello para cada quien">
        Cuando tu amigo se une con tu código, los dos ganan un sello.
      </Encabezado>
      <Invitar codigo={m.codigoInvitacion} enlace={enlace} whatsapp={enlaceCompartir(texto)} invitados={invitados} />
    </main>
  );
}
