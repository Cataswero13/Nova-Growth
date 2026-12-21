import Link from "next/link";
import { notFound } from "next/navigation";
import { Columnas, Barras, Linea } from "@/components/panel/Graficas";
import { IcDescargar, IcFlecha, IcFoco, IcQr } from "@/components/ui/Iconos";
import { obtenerNegocio } from "@/lib/club";
import { resumenPanel } from "@/lib/panel";
import { horaLocal, pesos } from "@/lib/reglas";
import { sesionPersonal } from "@/lib/sesion";

const num = (n: number) => new Intl.NumberFormat("es-MX").format(n);

export default async function Resumen({ params }: PageProps<"/[negocio]/panel">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const s = await sesionPersonal(n.id, ["dueno"]);
  if (!s) notFound();
  const r = await resumenPanel(n);
  const h = horaLocal(new Date(), n.config.zonaHoraria);
  const saludo = h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
  const cambio = r.visitasAntes ? Math.round(((r.visitas - r.visitasAntes) / r.visitasAntes) * 100) : null;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[15px] text-tinta-2">{saludo}</p>
          <h1 className="titulo mt-1 text-[44px] leading-none text-tinta md:text-[52px]">Así va tu cafetería</h1>
          <p className="mt-2 text-[15px] text-tinta-2">Últimos 30 días</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${slug}/panel/cartel`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-linea-fuerte px-5 text-[14.5px] text-tinta hover:bg-acento-tenue"
          >
            <IcQr className="h-5 w-5" /> Cartel QR del mostrador
          </Link>
          <a
            href={`/${slug}/panel/exportar`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-linea-fuerte px-5 text-[14.5px] text-tinta hover:bg-acento-tenue"
          >
            <IcDescargar className="h-5 w-5" /> Exportar clientes (CSV)
          </a>
        </div>
      </header>

      {/* Cifra principal + tarjetas */}
      <section className="mt-8 grid gap-3 md:grid-cols-4" aria-label="Números del mes">
        <div className="rounded-[26px] border border-linea-fuerte bg-sup p-6 md:col-span-2 md:row-span-2 md:p-7">
          <p className="text-[15px] text-tinta-2">Visitas con sello</p>
          <p className="mt-2 text-[64px] font-semibold leading-none tracking-tight text-tinta md:text-[84px]">{num(r.visitas)}</p>
          {cambio !== null && (
            <p className="mt-3 text-[15px] text-tinta-2">
              <span className={`font-semibold ${cambio >= 0 ? "text-exito" : "text-alerta"}`}>
                {cambio >= 0 ? "▲" : "▼"} {Math.abs(cambio)}%
              </span>{" "}
              contra los 30 días anteriores ({num(r.visitasAntes)})
            </p>
          )}
          <div className="mt-6 border-t border-linea pt-5">
            <p className="mb-3 text-[13.5px] text-tinta-2">Visitas por semana</p>
            <Linea datos={r.porSemana} unidad="visitas" columna="Semana" alto={120} />
          </div>
        </div>
        <Cifra titulo="Miembros del club" valor={num(r.miembros)} detalle={`${r.nuevos} nuevos este mes`} />
        <Cifra titulo="Clientes que regresan" valor={`${Math.round(r.regresan * 100)}%`} detalle="vinieron 2 veces o más" />
        <Cifra titulo="Sellos dados" valor={num(r.sellos)} detalle={`${r.premiosCanjeados} premios canjeados`} />
        <Cifra titulo="Ventas por la app" valor={pesos(r.ventasApp)} detalle={`${r.pedidosApp} pedidos sin fila`} />
      </section>

      {/* Consejos */}
      {r.consejos.length > 0 && (
        <section className="mt-10" aria-labelledby="consejos">
          <h2 id="consejos" className="titulo text-[32px] text-tinta">
            Lo que te recomendamos
          </h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {r.consejos.slice(0, 4).map((c, i) => (
              <li key={c.id} className={`flex flex-col rounded-[24px] border p-5 ${i === 0 ? "border-linea-fuerte bg-acento-tenue" : "border-linea bg-sup"}`}>
                <div className="flex gap-3">
                  <IcFoco className="mt-0.5 h-5 w-5 shrink-0 text-acento" />
                  <div>
                    <p className="text-[17px] font-medium leading-snug text-tinta">{c.titulo}</p>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-tinta-2">{c.detalle}</p>
                  </div>
                </div>
                <Link
                  href={`/${slug}/panel/${c.accion.href}`}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-acento px-5 text-[14.5px] font-medium text-sobre-acento"
                >
                  {c.accion.texto} <IcFlecha className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Gráficas */}
      <section className="mt-10 grid gap-3 lg:grid-cols-2" aria-label="Gráficas">
        <Tarjeta titulo="¿A qué hora vienen?" sub="Visitas por hora del día">
          <Columnas datos={r.porHora} unidad="visitas" columna="Hora" />
        </Tarjeta>
        <Tarjeta titulo="¿Qué días vienen más?" sub="Visitas por día de la semana">
          <Columnas datos={r.porDia} unidad="visitas" columna="Día" />
        </Tarjeta>
        <Tarjeta titulo="Lo más pedido en la app" sub="Piezas entregadas, últimos 60 días" className="lg:col-span-2">
          <Barras datos={r.masPedido} unidad="piezas" columna="Producto" />
        </Tarjeta>
      </section>
    </div>
  );
}

function Cifra({ titulo, valor, detalle }: { titulo: string; valor: string; detalle: string }) {
  return (
    <div className="flex flex-col rounded-[26px] border border-linea bg-sup p-5">
      <p className="text-[14px] text-tinta-2 md:mb-8">{titulo}</p>
      <p className="mt-3 text-[36px] font-semibold leading-none tracking-tight text-tinta md:mt-auto md:text-[44px]">{valor}</p>
      <p className="mt-2 text-[13.5px] text-tinta-3">{detalle}</p>
    </div>
  );
}

function Tarjeta({ titulo, sub, children, className = "" }: { titulo: string; sub: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-[26px] border border-linea bg-sup p-5 md:p-6 ${className}`}>
      <h2 className="text-[18px] font-medium text-tinta">{titulo}</h2>
      <p className="mb-6 mt-0.5 text-[13.5px] text-tinta-2">{sub}</p>
      {children}
    </div>
  );
}
