import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { entrarComoPersonal, entrarComoSofia } from "@/app/[negocio]/acciones-demo";
import { Logo } from "@/components/marca/Logo";
import { TarjetaSellos } from "@/components/tarjeta/TarjetaSellos";
import { BotonLink } from "@/components/ui/Boton";
import { IcPastel, IcRegalo, IcTaza } from "@/components/ui/Iconos";
import { Aparecer } from "@/components/ui/Movimiento";
import { miembroActual, obtenerNegocio } from "@/lib/club";
import { esModoDemo } from "@/lib/datos";
import { DEMO } from "@/lib/datos/demo";

export default async function Bienvenida({ params }: PageProps<"/[negocio]/bienvenida">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  if (await miembroActual(n)) redirect(`/${slug}`);
  const c = n.config;
  const ahora = new Date().toISOString();
  return (
    <main className="flex min-h-dvh flex-col py-6">
      <Aparecer className="mx-auto mt-4 w-[62%] text-tinta">
        <Logo vapor className="w-full" logoUrl={c.marca.logoUrl} />
      </Aparecer>

      <Aparecer retraso={0.12} className="mx-auto mt-10 w-full max-w-[380px]">
        <TarjetaSellos
          nombre="Tu nombre"
          nivel={c.niveles[0]?.nombre ?? ""}
          porTarjeta={c.sellos.porTarjeta}
          enTarjeta={3}
          tarjetasCompletas={0}
          sellos={Array.from({ length: 3 }, () => ({ en: ahora, doble: false, origen: "barra" }))}
          premios={c.premios.filter((p) => p.activo).map((p) => p.nombre)}
          iconoSello={c.marca.iconoSello}
          zonaHoraria={c.zonaHoraria}
          logoUrl={c.marca.logoUrl}
        />
      </Aparecer>

      <Aparecer retraso={0.22} className="mt-10">
        <p className="versalitas text-acento">{c.nombreClub}</p>
        <h1 className="titulo mt-2 text-[46px] text-tinta">Tu tarjeta de sellos, ahora en tu celular</h1>
        <ul className="mt-6 space-y-3.5 text-[15.5px] text-tinta-2">
          <li className="flex items-center gap-3">
            <IcTaza className="shrink-0 text-acento" /> 10 cafés medianos o jumbo y el siguiente es gratis
          </li>
          <li className="flex items-center gap-3">
            <IcRegalo className="shrink-0 text-acento" /> Pide desde aquí y recoge sin hacer fila
          </li>
          <li className="flex items-center gap-3">
            <IcPastel className="shrink-0 text-acento" /> Tu bebida favorita de regalo en tu cumpleaños
          </li>
        </ul>
      </Aparecer>

      <Aparecer retraso={0.3} className="mt-auto space-y-3 pt-10">
        <BotonLink href={`/${slug}/unirme`} tam="lg" className="w-full">
          Unirme al club
        </BotonLink>
        <BotonLink href={`/${slug}/entrar`} variante="secundario" tam="lg" className="w-full">
          Ya soy miembro
        </BotonLink>
        <p className="pt-2 text-center text-[13px] text-tinta-3">
          <Link href={`/${slug}/privacidad`} className="underline underline-offset-2">
            Aviso de privacidad
          </Link>
        </p>
      </Aparecer>

      {esModoDemo && (
        <section className="mt-10 rounded-3xl border border-dashed border-linea-fuerte p-5" aria-label="Recorrido de demostración">
          <p className="versalitas text-acento">Modo demo · presentación</p>
          <p className="mt-2 text-[14px] text-tinta-2">
            Entra directo a cada experiencia. Abre la barra en otra pestaña o en una tableta para ver el tiempo real.
          </p>
          <div className="mt-4 grid gap-2">
            <form action={entrarComoSofia.bind(null, slug)}>
              <button className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-sup px-4 text-left text-[15px] text-tinta hover:bg-sup-2">
                Cliente: Sofía (5 de 10 sellos) <span className="text-acento">→</span>
              </button>
            </form>
            <form action={entrarComoPersonal.bind(null, slug, "barista")}>
              <button className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-sup px-4 text-left text-[15px] text-tinta hover:bg-sup-2">
                Barra (PIN {DEMO.pinBarista}) <span className="text-acento">→</span>
              </button>
            </form>
            <form action={entrarComoPersonal.bind(null, slug, "dueno")}>
              <button className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-sup px-4 text-left text-[15px] text-tinta hover:bg-sup-2">
                Panel del dueño (PIN {DEMO.pinDueno}) <span className="text-acento">→</span>
              </button>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}
