import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { origenPeticion } from "@/app/[negocio]/acciones";
import { Logo, Monograma } from "@/components/marca/Logo";
import { BotonImprimir } from "@/components/panel/BotonImprimir";
import { Encabezado } from "@/components/ui/Boton";
import { obtenerNegocio } from "@/lib/club";
import { sesionPersonal } from "@/lib/sesion";

// Cartel para el mostrador: el cliente escanea y se registra en 20 segundos.
export default async function Cartel({ params }: PageProps<"/[negocio]/panel/cartel">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n || !(await sesionPersonal(n.id, ["dueno"]))) notFound();
  const url = `${await origenPeticion()}/${slug}/unirme`;
  const svg = await QRCode.toString(url, { type: "svg", errorCorrectionLevel: "H", margin: 0, color: { dark: "#0e0d0c", light: "#00000000" } });
  const c = n.config;
  return (
    <div>
      <div className="print:hidden">
        <Encabezado antetitulo="Mostrador" titulo="Cartel para unirse al club">
          Imprímelo en tamaño carta y ponlo junto a la caja. El código lleva directo al registro.
        </Encabezado>
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <BotonImprimir />
          <span className="text-[14px] text-tinta-2">{url}</span>
        </div>
      </div>
      <article className="cartel mx-auto flex aspect-[8.5/11] w-full max-w-[560px] flex-col items-center rounded-[28px] bg-[#0e0d0c] p-[7%] text-center text-[#f0e7d7] shadow-2xl ring-1 ring-linea print:max-w-none print:ring-0 print:rounded-none print:shadow-none">
        <div className="flex w-full flex-1 flex-col items-center rounded-[18px] border border-[#c9a488]/70 px-[6%] py-[7%]">
          <Logo className="w-[46%]" />
          <p className="mt-[7%] text-[11px] uppercase tracking-[0.35em] text-[#c9a488]">{c.nombreClub}</p>
          <h1 className="titulo mt-3 text-[clamp(30px,7vw,46px)] leading-[1.02]">
            Tu tarjeta de sellos,
            <br />
            ahora en tu celular
          </h1>
          <div className="relative mt-[7%] w-[46%] rounded-[18px] bg-[#f0e7d7] p-[5%]">
            <div className="[&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
            <span className="absolute left-1/2 top-1/2 grid h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0e0d0c] text-[#c9a488]">
              <Monograma className="h-[62%] w-[62%]" />
            </span>
          </div>
          <p className="mt-[6%] text-[clamp(15px,3.4vw,19px)]">Escanea, regístrate en 20 segundos</p>
          <p className="text-[clamp(15px,3.4vw,19px)] text-[#c9a488]">y llévate tu primer sello de regalo.</p>
          <p className="mt-auto pt-[6%] text-[11px] leading-relaxed text-[#f0e7d7]/60">{c.sellos.texto}</p>
        </div>
      </article>
    </div>
  );
}
