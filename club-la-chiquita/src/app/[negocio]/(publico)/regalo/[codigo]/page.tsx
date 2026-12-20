import { notFound } from "next/navigation";
import { TarjetaRegalo } from "@/components/cliente/Regalar";
import { BotonLink } from "@/components/ui/Boton";
import { Aparecer } from "@/components/ui/Movimiento";
import { obtenerNegocio, regaloPorCodigo } from "@/lib/club";
import { pesos } from "@/lib/reglas";

export const metadata = { title: "Te regalaron un café", robots: { index: false } };

export default async function Regalo({ params }: PageProps<"/[negocio]/regalo/[codigo]">) {
  const { negocio: slug, codigo } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const t = await regaloPorCodigo(n, codigo);
  if (!t) notFound();
  return (
    <main className="py-8">
      <Aparecer className="text-center">
        <p className="versalitas text-acento">{n.config.nombre}</p>
        <h1 className="titulo mt-2 text-[44px] text-tinta">{t.deNombre} te regaló un café</h1>
      </Aparecer>
      <Aparecer retraso={0.1} className="mt-8">
        <TarjetaRegalo monto={t.monto} para={t.paraNombre} de={t.deNombre} mensaje={t.mensaje} codigo={t.codigo} />
      </Aparecer>
      <Aparecer retraso={0.2} className="mt-8 rounded-3xl border border-linea bg-sup p-5 text-center">
        <p className="text-[14px] text-tinta-2">Saldo disponible</p>
        <p className="titulo cifras text-[48px] text-tinta">{pesos(t.saldo)}</p>
        <p className="mt-2 text-[14.5px] text-tinta-2">Muestra este código en caja y se descuenta de tu cuenta.</p>
        <p className="cifras mt-3 text-[22px] font-semibold tracking-[0.18em] text-acento">{t.codigo}</p>
      </Aparecer>
      <Aparecer retraso={0.3} className="mt-8 space-y-3">
        <BotonLink href={`/${slug}/unirme`} tam="lg" className="w-full">
          Únete al club y gana tu primer sello
        </BotonLink>
        <p className="text-center text-[13px] text-tinta-3">{n.config.direccion}</p>
      </Aparecer>
    </main>
  );
}
