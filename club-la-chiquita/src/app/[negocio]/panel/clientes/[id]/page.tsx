import Link from "next/link";
import { notFound } from "next/navigation";
import { IconoRegalo } from "@/components/marca/Logo";
import { TarjetaSellos } from "@/components/tarjeta/TarjetaSellos";
import { IcAtras, IcBolsa, IcCheck, IcRegalo, IcTaza, IcWhatsApp } from "@/components/ui/Iconos";
import { historialCliente, obtenerNegocio, vistaMiembro } from "@/lib/club";
import { MESES, fechaHora, haceCuanto, pesos, telefonoVisible } from "@/lib/reglas";
import { sesionPersonal } from "@/lib/sesion";

const ORIGEN: Record<string, string> = {
  barra: "en barra",
  pedido: "pedido por la app",
  bienvenida: "de bienvenida",
  invitacion: "por invitar",
  ajuste: "ajuste",
};

export default async function DetalleCliente({ params }: PageProps<"/[negocio]/panel/clientes/[id]">) {
  const { negocio: slug, id } = await params;
  const n = await obtenerNegocio(slug);
  if (!n || !(await sesionPersonal(n.id, ["dueno"]))) notFound();
  const [h, v] = await Promise.all([historialCliente(n, id), vistaMiembro(n, id)]);
  if (!h || !v) notFound();
  const tz = n.config.zonaHoraria;
  const m = h.miembro;

  type Evento = { en: string; icono: "sello" | "premio" | "canje" | "pedido" | "regalo"; texto: string; detalle?: string };
  const eventos: Evento[] = [
    ...h.sellos.map((s) => ({
      en: s.creadoEn,
      icono: "sello" as const,
      texto: s.cantidad > 1 ? `${s.cantidad} sellos (día doble)` : "Sello",
      detalle: [ORIGEN[s.origen], s.tamano, s.personalId ? `por ${h.personal[s.personalId] ?? "barra"}` : null].filter(Boolean).join(" · "),
    })),
    ...h.premios.map((p) => ({ en: p.creadoEn, icono: "premio" as const, texto: `Ganó: ${p.nombre}` })),
    ...h.premios
      .filter((p) => p.canjeadoEn)
      .map((p) => ({
        en: p.canjeadoEn!,
        icono: "canje" as const,
        texto: `Canjeó: ${p.nombre}`,
        detalle: p.personalId ? `entregó ${h.personal[p.personalId] ?? "barra"}` : undefined,
      })),
    ...h.pedidos.map((p) => ({
      en: p.creadoEn,
      icono: "pedido" as const,
      texto: `Pedido ${p.folio} · ${pesos(p.total)}`,
      detalle: `${p.lineas.map((l) => `${l.cantidad}× ${l.nombre}`).join(", ")} · ${p.estado}`,
    })),
    ...h.regalos.map((r) => ({
      en: r.creadoEn,
      icono: "regalo" as const,
      texto: r.deMiembroId === m.id ? `Regaló ${pesos(r.monto)} a ${r.paraNombre}` : `Recibió ${pesos(r.monto)} de ${r.deNombre}`,
    })),
  ].sort((a, b) => b.en.localeCompare(a.en));

  const gasto = h.pedidos.filter((p) => p.estado === "entregado").reduce((s, p) => s + p.total, 0);
  const canjeados = h.premios.filter((p) => p.estado === "canjeado").length;
  const cumple = m.cumple ? `${Number(m.cumple.slice(3))} de ${MESES[Number(m.cumple.slice(0, 2)) - 1]}` : "Sin registrar";
  const Icono = { sello: IcTaza, premio: IcRegalo, canje: IcCheck, pedido: IcBolsa, regalo: IcRegalo };

  return (
    <div>
      <Link
        href={`/${slug}/panel/clientes`}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[15px] text-tinta-2 hover:text-tinta"
      >
        <IcAtras className="h-5 w-5" /> Clientes
      </Link>
      <div className="mt-3 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div>
          <p className="versalitas text-acento">Nivel {v.nivel.nivel.nombre}</p>
          <h1 className="titulo mt-1 text-[48px] leading-none text-tinta">{m.nombre}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/${m.telefono.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-linea-fuerte px-4 text-[14.5px] text-tinta hover:bg-acento-tenue"
            >
              <IcWhatsApp className="h-5 w-5" /> {telefonoVisible(m.telefono)}
            </a>
            <span className="inline-flex min-h-11 items-center rounded-full border border-linea px-4 text-[14px] text-tinta-2">Código {m.codigoCorto}</span>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Visitas", String(v.totalVisitas)],
              ["Premios canjeados", String(canjeados)],
              ["Compras en app", pesos(gasto)],
              ["Última visita", haceCuanto(h.sellos.filter((s) => s.tipo === "visita").reduce<string | null>((u, s) => (!u || s.creadoEn > u ? s.creadoEn : u), null))],
            ].map(([t, val]) => (
              <div key={t} className="rounded-2xl border border-linea bg-sup p-4">
                <dt className="text-[13px] text-tinta-2">{t}</dt>
                <dd className="mt-1 text-[22px] font-semibold text-tinta">{val}</dd>
              </div>
            ))}
          </dl>
          <dl className="mt-6 divide-y divide-linea rounded-2xl border border-linea text-[14.5px]">
            {[
              ["Cumpleaños", cumple],
              ["Suele pedir", m.bebidaFavorita ?? "Aún no sabemos"],
              ["En el club desde", `${fechaHora(m.creadoEn, tz)} (${haceCuanto(m.creadoEn)})`],
              ["Lo invitó", h.invitador?.nombre ?? "Llegó solo"],
              ["Avisos", m.aceptaAvisos ? "Sí acepta" : "Pidió no recibir"],
              [
                "Nivel",
                v.nivel.siguiente
                  ? `${v.nivel.visitas} visitas este año · le faltan ${v.nivel.faltan} para ${v.nivel.siguiente.nombre}`
                  : `${v.nivel.visitas} visitas este año · nivel más alto`,
              ],
            ].map(([t, val]) => (
              <div key={t} className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-tinta-2">{t}</dt>
                <dd className="text-right text-tinta">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="space-y-4">
          <TarjetaSellos
            nombre={m.nombre}
            nivel={v.nivel.nivel.nombre}
            porTarjeta={v.tarjeta.porTarjeta}
            enTarjeta={v.tarjeta.enTarjeta}
            tarjetasCompletas={v.tarjeta.tarjetasCompletas}
            sellos={v.sellosTarjeta}
            premios={n.config.premios.filter((p) => p.activo).map((p) => p.nombre)}
            iconoSello={n.config.marca.iconoSello}
            zonaHoraria={tz}
            estatica
          />
          {v.premios.length > 0 && (
            <div className="rounded-2xl border border-linea-fuerte bg-acento-tenue p-4">
              <p className="text-[14px] text-tinta-2">Premios por canjear</p>
              {v.premios.map((p) => (
                <p key={p.id} className="mt-2 flex items-center gap-2 text-[15.5px] text-tinta">
                  <IconoRegalo className="h-5 w-5 text-acento" /> {p.nombre}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="mt-12">
        <h2 className="titulo text-[30px] text-tinta">Su historia</h2>
        <ol className="mt-4 space-y-0">
          {eventos.slice(0, 60).map((e, i) => {
            const I = Icono[e.icono];
            return (
              <li key={i} className="relative flex gap-4 pb-5 pl-1">
                {i < Math.min(eventos.length, 60) - 1 && <span className="absolute left-[21px] top-10 h-[calc(100%-2.5rem)] w-px bg-linea" aria-hidden />}
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${e.icono === "premio" || e.icono === "canje" ? "border-acento text-acento" : "border-linea text-tinta-2"}`}
                >
                  <I className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 pt-1.5">
                  <p className="text-[15px] text-tinta">{e.texto}</p>
                  <p className="text-[13px] text-tinta-3">
                    {fechaHora(e.en, tz)}
                    {e.detalle && ` · ${e.detalle}`}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
