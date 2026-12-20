import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { MarcarLeidos } from "@/components/cliente/MarcarLeidos";
import { Encabezado } from "@/components/ui/Boton";
import { IcCampana, IcCorona, IcPastel, IcRegalo, IcReloj, IcTaza } from "@/components/ui/Iconos";
import { Cascada, ItemCascada } from "@/components/ui/Movimiento";
import { avisosDe, miembroActual, obtenerNegocio } from "@/lib/club";
import { haceCuanto } from "@/lib/reglas";
import type { Aviso, TipoAviso } from "@/lib/tipos";

export const metadata = { title: "Avisos" };

const ICONOS: Record<TipoAviso, typeof IcCampana> = {
  promo: IcTaza,
  cumpleanos: IcPastel,
  pedido: IcReloj,
  "te-extranamos": IcCampana,
  premio: IcRegalo,
  regalo: IcRegalo,
  bienvenida: IcCorona,
};

export default async function Avisos({ params }: PageProps<"/[negocio]/avisos">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const avisos = await avisosDe(n, m.id);
  const nuevos = avisos.filter((a) => !a.leidoEn);
  const viejos = avisos.filter((a) => a.leidoEn);
  const ahora = new Date();
  return (
    <main className="pt-4">
      <MarcarLeidos slug={slug} hay={nuevos.length > 0} />
      <Encabezado antetitulo={n.config.nombreClub} titulo="Avisos">
        Promociones, tu pedido y regalos. También te llegan por WhatsApp.
      </Encabezado>
      {avisos.length === 0 && (
        <p className="rounded-3xl border border-dashed border-linea p-8 text-center text-tinta-2">Aquí verás tus promociones y avisos.</p>
      )}
      {nuevos.length > 0 && (
        <section className="mb-8">
          <h2 className="versalitas mb-3 text-acento">Nuevos</h2>
          <Lista lista={nuevos} destacar ahora={ahora} />
        </section>
      )}
      {viejos.length > 0 && (
        <section>
          <h2 className="versalitas mb-3 text-tinta-3">Anteriores</h2>
          <Lista lista={viejos} ahora={ahora} />
        </section>
      )}
    </main>
  );
}

function Lista({ lista, destacar, ahora }: { lista: Aviso[]; destacar?: boolean; ahora: Date }) {
  return (
    <Cascada className="space-y-3">
      {lista.map((a) => {
        const I = ICONOS[a.tipo] ?? IcCampana;
        const cuerpo = (
          <>
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${destacar ? "border-acento/70 text-acento" : "border-linea text-tinta-2"}`}
            >
              <I tam={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-[16px] font-medium text-tinta">{a.titulo}</span>
                <span className="shrink-0 text-[12px] text-tinta-3">{haceCuanto(a.creadoEn, ahora)}</span>
              </span>
              <span className="mt-0.5 block text-[14.5px] leading-snug text-tinta-2">{a.cuerpo}</span>
            </span>
          </>
        );
        return (
          <ItemCascada key={a.id}>
            {a.enlace ? (
              <Link href={a.enlace} className={`flex gap-3 rounded-3xl border p-4 ${destacar ? "border-linea-fuerte bg-sup" : "border-linea"}`}>
                {cuerpo}
              </Link>
            ) : (
              <div className={`flex gap-3 rounded-3xl border p-4 ${destacar ? "border-linea-fuerte bg-sup" : "border-linea"}`}>{cuerpo}</div>
            )}
          </ItemCascada>
        );
      })}
    </Cascada>
  );
}
