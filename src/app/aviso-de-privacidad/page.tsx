import type { Metadata } from "next";
import LegalLayout from "@/components/LegalLayout";
import { contact, site } from "@/content";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: `Aviso de privacidad integral de ${site.name}.`,
  alternates: { canonical: "/aviso-de-privacidad" },
};

export default function Privacidad() {
  return (
    <LegalLayout title="Aviso de privacidad" updated="noviembre de 2026">
      <p>
        En cumplimiento de la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), su Reglamento y demás normativa aplicable,{" "}
        <strong>{site.name}</strong> ([NOMBRE O RAZÓN SOCIAL DEL RESPONSABLE]), con domicilio en [DOMICILIO COMPLETO], {contact.city}, {contact.country}, es responsable del tratamiento de tus datos personales.
      </p>

      <h2>1. Datos personales que recabamos</h2>
      <p>A través de nuestro formulario, WhatsApp, correo electrónico o redes sociales podemos recabar:</p>
      <ul>
        <li>Datos de identificación y contacto: nombre, número de WhatsApp y correo electrónico.</li>
        <li>Datos del negocio: nombre comercial, giro, sitio web o perfiles de redes sociales.</li>
        <li>Preferencias: servicios de interés y horario preferido para la sesión.</li>
        <li>Datos de navegación: parámetros de campaña (UTM), páginas visitadas y datos técnicos mediante cookies o tecnologías similares.</li>
      </ul>
      <p>No solicitamos datos personales sensibles.</p>

      <h2>2. Finalidades del tratamiento</h2>
      <p>Finalidades primarias (necesarias):</p>
      <ul>
        <li>Agendar y realizar el diagnóstico, la consultoría o el boceto sin costo que solicites.</li>
        <li>Contactarte para dar seguimiento a tu solicitud y enviarte propuestas.</li>
        <li>Prestar los servicios contratados y facturar.</li>
      </ul>
      <p>Finalidades secundarias (puedes negarte):</p>
      <ul>
        <li>Enviarte contenido, novedades o promociones.</li>
        <li>Medir y mejorar nuestras campañas publicitarias y nuestro sitio.</li>
      </ul>
      <p>Si no deseas que tus datos se usen para finalidades secundarias, escríbenos a {contact.email}.</p>

      <h2>3. Transferencias</h2>
      <p>
        No vendemos ni compartimos tus datos con terceros para fines propios de ellos. Podemos apoyarnos en proveedores tecnológicos (por ejemplo, mensajería, hospedaje, CRM y herramientas de analítica como Meta y Google) que tratan los datos por cuenta nuestra y bajo obligaciones de confidencialidad.
      </p>

      <h2>4. Derechos ARCO y revocación del consentimiento</h2>
      <p>
        Puedes Acceder, Rectificar, Cancelar u Oponerte al tratamiento de tus datos, así como revocar tu consentimiento, enviando una solicitud a <strong>{contact.email}</strong> con tu nombre, un medio para responderte, copia de una identificación y la descripción clara de lo que solicitas. Responderemos en un plazo máximo de 20 días hábiles.
      </p>

      <h2>5. Cookies y tecnologías de rastreo</h2>
      <p>
        Este sitio puede usar cookies, el Píxel de Meta y Google Analytics para conocer cómo se usa la página y medir anuncios. Puedes desactivarlas desde la configuración de tu navegador.
      </p>

      <h2>6. Cambios a este aviso</h2>
      <p>Cualquier cambio a este aviso se publicará en esta misma página.</p>

      <h2>7. Contacto</h2>
      <p>
        Correo: {contact.email} · WhatsApp: {contact.whatsappDisplay}
      </p>
    </LegalLayout>
  );
}
