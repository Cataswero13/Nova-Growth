import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { TarjetaSellos } from "@/components/tarjeta/TarjetaSellos";
import { Etiqueta } from "@/components/ui/Boton";
import { IcCampana, IcFlecha, IcPersonas, IcQr, IcRayo, IcRegalo, IcReloj, IcTaza, IcWallet } from "@/components/ui/Iconos";
import { Aparecer } from "@/components/ui/Movimiento";
import { BotonesWallet } from "@/components/cliente/BotonesWallet";
import { TEXTOS } from "@/config/textos";
import { miembroActual, obtenerNegocio, vistaMiembro } from "@/lib/club";
import { primerNombre } from "@/lib/reglas";

const ESTADO_PEDIDO = { nuevo: "Recibido", preparando: "Preparando", listo: "Listo para recoger", entregado: "Entregado", cancelado: "Cancelado" };

export default async function Inicio({ params, searchParams }: PageProps<"/[negocio]">) {
  const { negocio: slug } = await params;
  const { bienvenida } = await searchParams;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const m = await miembroActual(n);
  if (!m) redirect(`/${slug}/bienvenida`);
  const v = (await vistaMiembro(n, m.id))!;
  const c = n.config;
  const premioPrincipal = c.premios.find((p) => p.activo)?.nombre ?? "premio";
  const hora = Number(new Intl.DateTimeFormat("en-US", { timeZone: c.zonaHoraria, hour: "numeric", hourCycle: "h23" }).format(new Date()));
  const saludo = hora < 12 ? "Buenos días" : hora < 19 ? "Buenas tardes" : "Buenas noches";

  return (
    <main className="pt-4">
      <Aparecer className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[15px] text-tinta-2">{saludo}</p>
          <h1 className="titulo text-[44px] text-tinta">Hola, {primerNombre(m.nombre)}</h1>
        </div>
        <Link
          href={`/${slug}/avisos`}
          className="relative mt-2 grid h-12 w-12 place-items-center rounded-full border border-linea text-tinta-2"
          aria-label={`Avisos${v.avisosSinLeer ? `, ${v.avisosSinLeer} sin leer` : ""}`}
        >
          <IcCampana />
          {v.avisosSinLeer > 0 && <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-acento ring-2 ring-fondo" />}
        </Link>
      </Aparecer>

      <Aparecer retraso={0.08} className="mt-5">
        <TarjetaSellos
          nombre={m.nombre}
          nivel={v.nivel.nivel.nombre}
          porTarjeta={v.tarjeta.porTarjeta}
          enTarjeta={v.tarjeta.enTarjeta}
          tarjetasCompletas={v.tarjeta.tarjetasCompletas}
          sellos={v.sellosTarjeta}
          premios={c.premios.filter((p) => p.activo).map((p) => p.nombre)}
          iconoSello={c.marca.iconoSello}
          zonaHoraria={c.zonaHoraria}
          logoUrl={c.marca.logoUrl}
          animarDesde={bienvenida === "1" ? 0 : undefined}
        />
      </Aparecer>

      <Aparecer retraso={0.16} className="mt-11 text-center">
        <p className="titulo text-[30px] leading-tight text-tinta">{TEXTOS.tarjeta.faltan(v.tarjeta.faltan, premioPrincipal)}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {v.yaSelloHoy ? <Etiqueta tono="exito">Ya ganaste tu sello de hoy</Etiqueta> : <Etiqueta tono="neutro">Hoy puedes ganar 1 sello</Etiqueta>}
          {v.dobleHoy && !v.yaSelloHoy && (
            <Etiqueta>
              <IcRayo tam={14} /> Hoy tu sello vale doble
            </Etiqueta>
          )}
        </div>
        <p className="mx-auto mt-3 max-w-[34ch] text-[13px] leading-relaxed text-tinta-3">{c.sellos.texto}</p>
      </Aparecer>

      {v.pedidoActivo && (
        <Aparecer retraso={0.2} className="mt-7">
          <Link href={`/${slug}/pedido/${v.pedidoActivo.id}`} className="flex items-center gap-4 rounded-3xl border border-linea-fuerte bg-sup p-4">
            <span
              className={`grid h-12 w-12 place-items-center rounded-full ${v.pedidoActivo.estado === "listo" ? "bg-acento text-sobre-acento" : "bg-acento-tenue text-acento"}`}
            >
              <IcReloj />
            </span>
            <span className="flex-1">
              <span className="block text-[13px] text-tinta-2">Pedido {v.pedidoActivo.folio}</span>
              <span className="block text-[17px] font-medium text-tinta">{ESTADO_PEDIDO[v.pedidoActivo.estado]}</span>
            </span>
            <IcFlecha className="text-acento" />
          </Link>
        </Aparecer>
      )}

      {v.premios.length > 0 && (
        <Aparecer retraso={0.22} className="mt-7">
          <h2 className="versalitas mb-3 text-acento">Tus premios</h2>
          <div className="space-y-3">
            {v.premios.map((p) => (
              <Link
                key={p.id}
                href={`/${slug}/codigo`}
                className="relative flex items-center gap-4 overflow-hidden rounded-3xl border border-acento/60 bg-[linear-gradient(120deg,var(--c-acento-tenue),transparent_60%)] p-4"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full border border-acento/70 text-acento">
                  <IcRegalo />
                </span>
                <span className="flex-1">
                  <span className="block text-[17px] font-medium text-tinta">{p.nombre}</span>
                  <span className="block text-[13.5px] text-tinta-2">{p.descripcion}</span>
                </span>
                <span className="text-[13px] font-medium text-acento">Canjear</span>
              </Link>
            ))}
          </div>
        </Aparecer>
      )}

      <Aparecer retraso={0.26} className="mt-7 grid grid-cols-2 gap-3">
        {[
          { href: `/${slug}/codigo`, t: "Mi código", d: "Para sumar tu sello", I: IcQr },
          ...(c.pedidos.activo ? [{ href: `/${slug}/pedir`, t: "Pedir sin fila", d: "Pasa y recoge", I: IcTaza }] : []),
          { href: `/${slug}/regalar`, t: "Regala un café", d: "Desde $100", I: IcRegalo },
          { href: `/${slug}/invitar`, t: "Invita a un amigo", d: "Ganan los dos", I: IcPersonas },
        ].map(({ href, t, d, I }) => (
          <Link key={href} href={href} className="group rounded-3xl border border-linea bg-sup p-4 transition active:scale-[0.98]">
            <I className="text-acento" />
            <span className="mt-6 block text-[16px] font-medium text-tinta">{t}</span>
            <span className="block text-[13px] text-tinta-2">{d}</span>
          </Link>
        ))}
      </Aparecer>

      <Aparecer retraso={0.3} className="mt-7">
        <Link href={`/${slug}/club`} className="block rounded-3xl border border-linea bg-sup p-5">
          <div className="flex items-baseline justify-between">
            <span className="versalitas text-acento">Nivel {v.nivel.nivel.nombre}</span>
            <span className="cifras text-[13px] text-tinta-2">{v.nivel.visitas} visitas este año</span>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sup-3">
            <div className="h-full rounded-full bg-acento" style={{ width: `${Math.round(v.nivel.progreso * 100)}%` }} />
          </div>
          <p className="mt-3 text-[14.5px] text-tinta-2">
            {v.nivel.siguiente ? (
              <>
                Te faltan <b className="text-tinta">{v.nivel.faltan} visitas</b> para ser {v.nivel.siguiente.nombre}.
              </>
            ) : (
              "Estás en el nivel más alto del club. Gracias por tanto."
            )}
          </p>
        </Link>
      </Aparecer>

      <Aparecer retraso={0.34} className="mt-7">
        <h2 className="mb-3 flex items-center gap-2 text-[15px] text-tinta-2">
          <IcWallet tam={18} /> Lleva tu tarjeta en la cartera del celular
        </h2>
        <BotonesWallet slug={slug} />
      </Aparecer>
    </main>
  );
}
