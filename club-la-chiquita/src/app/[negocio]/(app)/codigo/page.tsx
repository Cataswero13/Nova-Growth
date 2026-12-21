import { notFound, redirect } from "next/navigation";
import { CodigoMiembro } from "@/components/cliente/CodigoMiembro";
import { codigoQr, miembroActual, obtenerNegocio, vistaMiembro } from "@/lib/club";
import { origenPeticion } from "../../acciones";

export const metadata = { title: "Mi código" };

export default async function Codigo({ params }: PageProps<"/[negocio]/codigo">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const v = (await vistaMiembro(n, m.id))!;
  return (
    <CodigoMiembro
      slug={slug}
      nombre={m.nombre}
      nivel={v.nivel.nivel.nombre}
      codigoCorto={m.codigoCorto}
      qrInicial={`${await origenPeticion()}/${slug}/m/${codigoQr(m)}`}
      enTarjeta={v.tarjeta.enTarjeta}
      porTarjeta={v.tarjeta.porTarjeta}
      yaSelloHoy={v.yaSelloHoy}
      premios={v.premios.map((p) => p.nombre)}
    />
  );
}
