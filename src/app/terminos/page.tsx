import type { Metadata } from "next";
import LegalLayout from "@/components/LegalLayout";
import { contact, site } from "@/content";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: `Términos y condiciones de uso del sitio y servicios de ${site.name}.`,
  alternates: { canonical: "/terminos" },
};

export default function Terminos() {
  return (
    <LegalLayout title="Términos y condiciones" updated="noviembre de 2026">
      <p>
        Al usar este sitio aceptas estos términos. El sitio es operado por {site.name} ([NOMBRE O RAZÓN SOCIAL]), con domicilio en {contact.city}, {contact.country}.
      </p>

      <h2>1. Primer paso sin costo</h2>
      <p>
        El diagnóstico, la consultoría y el boceto iniciales son gratuitos y no generan ninguna obligación de contratación. Su contenido es orientativo y no constituye una garantía de resultados. El boceto es una propuesta preliminar; su uso comercial requiere contratar el proyecto.
      </p>

      <h2>2. Servicios</h2>
      <p>
        Los alcances, tiempos, entregables, precios y formas de pago de cada servicio se definen por escrito en la propuesta o acuerdo correspondiente, que prevalece sobre la información de este sitio.
      </p>

      <h2>3. Ejemplos, conceptos y estimaciones</h2>
      <p>
        Los diseños marcados como “Ejemplo / concepto” son ilustrativos y corresponden a negocios ficticios. La calculadora ofrece una estimación ilustrativa basada en los datos que tú ingresas; no es una promesa de ingresos.
      </p>

      <h2>4. Propiedad intelectual</h2>
      <p>
        Los textos, diseños, logotipos y demás contenidos de este sitio pertenecen a {site.name} o se usan con autorización. Al concluir y liquidar un proyecto, los entregables acordados pasan a ser del cliente, según lo establecido en su acuerdo.
      </p>

      <h2>5. Responsabilidad</h2>
      <p>
        Hacemos nuestro mejor esfuerzo para que la información sea correcta y esté actualizada, pero no garantizamos que el sitio esté libre de errores o interrupciones. Los resultados de marketing dependen de factores externos como el mercado, la oferta y la inversión publicitaria.
      </p>

      <h2>6. Enlaces a terceros</h2>
      <p>Este sitio contiene enlaces a WhatsApp y redes sociales. No somos responsables de las políticas de esas plataformas.</p>

      <h2>7. Legislación aplicable</h2>
      <p>
        Estos términos se rigen por las leyes de los Estados Unidos Mexicanos. Cualquier controversia se someterá a los tribunales competentes de [CIUDAD / ESTADO], renunciando a cualquier otro fuero.
      </p>

      <h2>8. Contacto</h2>
      <p>
        {contact.email} · WhatsApp {contact.whatsappDisplay}
      </p>
    </LegalLayout>
  );
}
