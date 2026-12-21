import Link from "next/link";
import { notFound } from "next/navigation";
import { IcAtras } from "@/components/ui/Iconos";
import { obtenerNegocio } from "@/lib/club";

export const metadata = { title: "Aviso de privacidad" };

// Aviso de privacidad integral BASE conforme a la Ley Federal de Protección de Datos Personales
// en Posesión de los Particulares (DOF 20/03/2025). [MARCADOR] Debe revisarlo un abogado y
// completarse con los datos reales del responsable antes de publicar.
export default async function Privacidad({ params }: PageProps<"/[negocio]/privacidad">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  const c = n.config;
  return (
    <main className="py-4">
      <Link href={`/${slug}`} className="-ml-2 inline-flex min-h-11 items-center gap-1 pr-3 text-tinta-2">
        <IcAtras tam={20} /> Volver
      </Link>
      <p className="versalitas mt-4 text-acento">{c.nombreClub}</p>
      <h1 className="titulo mt-2 text-[44px] text-tinta">Aviso de privacidad</h1>
      <p className="mt-2 text-[13px] text-tinta-3">Última actualización: [MARCADOR: fecha]</p>

      <S t="Quién es responsable de tus datos">
        <p>
          {c.nombre} ([MARCADOR: razón social o nombre de la persona física]), con domicilio en {c.direccion}, es responsable del uso y protección de tus datos
          personales. Contacto de privacidad: [MARCADOR: correo] y WhatsApp {c.whatsappNegocio}.
        </p>
      </S>
      <S t="Qué datos usamos">
        <p>
          Nombre, número de WhatsApp, día y mes de cumpleaños (opcional), visitas, sellos, premios, pedidos y tarjetas de regalo. No pedimos datos sensibles ni
          datos bancarios: los pedidos se pagan en caja.
        </p>
      </S>
      <S t="Para qué los usamos">
        <p>
          Finalidades necesarias: llevar tu tarjeta de sellos, aplicar las reglas del programa, entregarte premios, preparar tus pedidos, avisarte cuando estén
          listos y darte acceso con un código por WhatsApp.
        </p>
        <p>
          Finalidades secundarias (puedes negarte sin perder tu tarjeta): enviarte promociones, felicitarte en tu cumpleaños y hacer estadísticas para mejorar
          el servicio. Para negarte, desactiva “Recibir promociones” en tu perfil o escríbenos.
        </p>
      </S>
      <S t="Con quién los compartimos">
        <p>
          Solo con proveedores que nos ayudan a operar el club y que están obligados a protegerlos: alojamiento de la base de datos (Supabase), alojamiento de
          la app (Vercel) y envío de mensajes de WhatsApp (Meta o Twilio). No vendemos tus datos.
        </p>
      </S>
      <S t="Tus derechos (ARCO)">
        <p>
          Puedes acceder, rectificar, cancelar u oponerte al uso de tus datos, y revocar tu consentimiento, escribiendo a [MARCADOR: correo] con tu nombre, tu
          WhatsApp registrado y lo que solicitas. Respondemos en un máximo de 20 días hábiles. Si no quedas conforme, puedes acudir a la autoridad de protección
          de datos competente.
        </p>
      </S>
      <S t="Cuánto tiempo los guardamos">
        <p>Mientras seas miembro del club. Si pides darte de baja, borramos tus datos en un plazo de 30 días, salvo lo que la ley nos obligue a conservar.</p>
      </S>
      <S t="Cookies y almacenamiento">
        <p>Usamos una cookie para mantener tu sesión y el almacenamiento del navegador para recordar tu tema y tu carrito. No usamos cookies de publicidad.</p>
      </S>
      <S t="Cambios a este aviso">
        <p>Cualquier cambio se publicará en esta página y te avisaremos en la app.</p>
      </S>
    </main>
  );
}

function S({ t, children }: { t: string; children: React.ReactNode }) {
  return (
    <section className="mt-7">
      <h2 className="titulo text-[26px] text-tinta">{t}</h2>
      <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-tinta-2">{children}</div>
    </section>
  );
}
