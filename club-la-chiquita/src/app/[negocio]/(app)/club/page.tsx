import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Perfil } from "@/components/cliente/Perfil";
import { Encabezado } from "@/components/ui/Boton";
import { IcCheck, IcFlecha, IcPersonas, IcRegalo } from "@/components/ui/Iconos";
import { Aparecer } from "@/components/ui/Movimiento";
import { miembroActual, obtenerNegocio, vistaMiembro } from "@/lib/club";
import { DIAS, telefonoVisible } from "@/lib/reglas";
import { salir } from "../../acciones";

export const metadata = { title: "El club" };

export default async function Club({ params }: PageProps<"/[negocio]/club">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const v = (await vistaMiembro(n, m.id))!;
  const c = n.config;
  const niveles = [...c.niveles].sort((a, b) => a.visitasMinimas - b.visitasMinimas);
  const diasDobles = c.sellosDobles.dias.map((d) => DIAS[d]).join(" y ");
  return (
    <main className="pt-4">
      <Encabezado antetitulo={c.nombreClub} titulo="Niveles del club">
        Sube de nivel con tus visitas de los últimos 12 meses.
      </Encabezado>

      <div className="space-y-3">
        {niveles.map((nv, i) => {
          const actual = nv.id === v.nivel.nivel.id;
          const alcanzado = v.nivel.visitas >= nv.visitasMinimas;
          return (
            <Aparecer key={nv.id} retraso={i * 0.06}>
              <section
                className={`relative overflow-hidden rounded-3xl border p-5 ${actual ? "border-acento bg-[linear-gradient(135deg,var(--c-acento-tenue),transparent_65%)]" : "border-linea"}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className={`titulo text-[34px] ${alcanzado ? "text-tinta" : "text-tinta-2"}`}>{nv.nombre}</h2>
                  <span className="text-[13px] text-tinta-2">{nv.visitasMinimas === 0 ? "Al unirte" : `${nv.visitasMinimas}+ visitas`}</span>
                </div>
                {actual && <p className="versalitas mt-1 text-acento">Tu nivel</p>}
                <ul className="mt-3 space-y-2">
                  {nv.beneficios.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-[14.5px] text-tinta-2">
                      <IcCheck tam={18} className={`mt-0.5 shrink-0 ${alcanzado ? "text-acento" : "text-tinta-3"}`} />
                      {b === "Sellos dobles en días flojos" && diasDobles ? `${b} (${diasDobles})` : b}
                    </li>
                  ))}
                </ul>
                {actual && v.nivel.siguiente && (
                  <div className="mt-4">
                    <div className="h-1.5 overflow-hidden rounded-full bg-sup-3">
                      <div className="h-full rounded-full bg-acento" style={{ width: `${Math.round(v.nivel.progreso * 100)}%` }} />
                    </div>
                    <p className="mt-2 text-[13.5px] text-tinta-2">
                      {v.nivel.visitas} de {v.nivel.siguiente.visitasMinimas} visitas · te faltan {v.nivel.faltan} para {v.nivel.siguiente.nombre}
                    </p>
                  </div>
                )}
              </section>
            </Aparecer>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        <Link href={`/${slug}/regalar`} className="rounded-3xl border border-linea bg-sup p-4">
          <IcRegalo className="text-acento" />
          <span className="mt-5 block font-medium text-tinta">Regala un café</span>
          <span className="block text-[13px] text-tinta-2">Tarjeta de regalo</span>
        </Link>
        <Link href={`/${slug}/invitar`} className="rounded-3xl border border-linea bg-sup p-4">
          <IcPersonas className="text-acento" />
          <span className="mt-5 block font-medium text-tinta">Invita a un amigo</span>
          <span className="block text-[13px] text-tinta-2">Ganan un sello los dos</span>
        </Link>
      </div>

      <section className="mt-8">
        <h2 className="versalitas mb-3 text-acento">Tu perfil</h2>
        <div className="mb-4 grid grid-cols-3 gap-2 text-center">
          {[
            [v.totalVisitas, "visitas"],
            [v.tarjeta.tarjetasCompletas, v.tarjeta.tarjetasCompletas === 1 ? "tarjeta llena" : "tarjetas llenas"],
            [v.tarjeta.enTarjeta, "en tu tarjeta"],
          ].map(([n2, t]) => (
            <div key={String(t)} className="rounded-2xl border border-linea py-3">
              <p className="titulo cifras text-[30px] text-tinta">{n2}</p>
              <p className="text-[12px] text-tinta-2">{t}</p>
            </div>
          ))}
        </div>
        <Perfil slug={slug} nombre={m.nombre} telefono={telefonoVisible(m.telefono)} cumple={m.cumple} aceptaAvisos={m.aceptaAvisos} />
      </section>

      <section className="mt-8 space-y-2">
        <Link href={`/${slug}/privacidad`} className="flex min-h-14 items-center justify-between rounded-2xl border border-linea px-4 text-[15px] text-tinta">
          Aviso de privacidad <IcFlecha tam={18} className="text-tinta-3" />
        </Link>
        <form action={salir.bind(null, slug)}>
          <button className="flex min-h-14 w-full items-center justify-between rounded-2xl border border-linea px-4 text-left text-[15px] text-tinta-2">
            Cerrar sesión en este celular <IcFlecha tam={18} className="text-tinta-3" />
          </button>
        </form>
        <p className="pt-4 text-center text-[12px] text-tinta-3">
          {c.nombre} · {c.direccion}
        </p>
      </section>
    </main>
  );
}
