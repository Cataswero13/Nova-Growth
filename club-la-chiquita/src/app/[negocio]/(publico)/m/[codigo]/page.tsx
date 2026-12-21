import { notFound } from "next/navigation";
import { Monograma } from "@/components/marca/Logo";
import { BotonLink } from "@/components/ui/Boton";
import { obtenerNegocio } from "@/lib/club";

export const metadata = { title: "Código de miembro", robots: { index: false } };

// Si alguien escanea el QR de un miembro con la cámara normal, llega aquí. No muestra datos personales.
export default async function CodigoEscaneado({ params }: PageProps<"/[negocio]/m/[codigo]">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  return (
    <main className="grid min-h-dvh place-items-center py-10 text-center">
      <div>
        <Monograma className="mx-auto h-16 w-16 text-acento" />
        <h1 className="titulo mt-6 text-[40px] text-tinta">Código de miembro</h1>
        <p className="mx-auto mt-3 max-w-[30ch] text-[15.5px] text-tinta-2">
          Este código es para la barra de {n.config.nombre}: ahí lo escanean para sumar sellos y canjear premios.
        </p>
        <BotonLink href={`/${slug}/unirme`} tam="lg" className="mt-8">
          Quiero mi propia tarjeta
        </BotonLink>
      </div>
    </main>
  );
}
