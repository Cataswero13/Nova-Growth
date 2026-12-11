import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR, operatorIdentity } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo WinkCard y los negocios que lo usan tratan tus datos personales.",
};

export default function PrivacyPage() {
  const mail = <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>;
  return (
    <>
      <h1>Aviso de privacidad</h1>
      <p className="text-sm text-muted">Última actualización: {OPERATOR.updated}</p>

      <p>
        WinkCard es una tarjeta de sellos digital que ofrece {operatorIdentity()} («WinkCard», «nosotros») a cafeterías,
        barberías, estéticas, gimnasios y otros negocios («el Negocio»). Este aviso explica qué datos personales se recaban, para qué y cómo puedes ejercer
        tus derechos, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares
        (LFPDPPP).
      </p>

      <h2>1. Quién es responsable de tus datos</h2>
      <ul>
        <li>
          <strong>Si eres cliente de un negocio</strong> y creaste tu tarjeta escaneando su QR, el responsable de tus
          datos es ese Negocio (su nombre aparece en tu tarjeta). WinkCard los guarda y procesa por cuenta del Negocio,
          como encargado, y solo para operar tu tarjeta.
        </li>
        <li>
          <strong>Si eres dueño o empleado de un negocio</strong> que usa WinkCard, el responsable de tus datos de cuenta
          es WinkCard.
        </li>
      </ul>

      <h2>2. Datos que recabamos</h2>
      <ul>
        <li>Clientes: nombre, número de WhatsApp y, si decides darla, fecha de cumpleaños.</li>
        <li>Uso de la tarjeta: fecha y hora de cada sello y de cada recompensa canjeada, y qué empleado la registró.</li>
        <li>Dueños: correo electrónico, contraseña (guardada cifrada) y datos del negocio (nombre, logo, color, recompensa).</li>
        <li>Empleados: nombre y PIN de acceso (guardado cifrado).</li>
      </ul>
      <p>No recabamos datos personales sensibles ni datos de pago.</p>

      <h2>3. Para qué se usan</h2>
      <p>Finalidades necesarias:</p>
      <ul>
        <li>Crear tu tarjeta, identificarte en el mostrador y registrar tus sellos y recompensas.</li>
        <li>Permitirte recuperar tu tarjeta en otro teléfono con tu número de WhatsApp.</li>
        <li>Dar acceso al dueño y a sus empleados, y enviar los correos de la cuenta (confirmación y contraseña).</li>
      </ul>
      <p>Finalidades adicionales, a las que puedes negarte:</p>
      <ul>
        <li>Que el Negocio te escriba por WhatsApp para invitarte a volver, avisarte de tu recompensa o felicitarte en tu cumpleaños.</li>
        <li>Que el Negocio vea estadísticas de visitas (días y horas con más clientes).</li>
      </ul>
      <p>
        Si no quieres recibir mensajes del Negocio, díselo directamente o escríbenos a {mail} y lo
        haremos saber al Negocio.
      </p>

      <h2>4. Con quién se comparten</h2>
      <p>
        Tus datos los ve únicamente el Negocio donde te registraste; otros negocios que usan WinkCard no tienen acceso a
        ellos. No vendemos ni rentamos datos. Para funcionar usamos proveedores que los tratan por nuestra cuenta y bajo
        obligaciones de confidencialidad: Supabase (base de datos, con servidores en Estados Unidos), Vercel (hospedaje
        de la aplicación) y Resend (envío de correos de la cuenta). Los mensajes de WhatsApp los envía el Negocio desde
        su propio teléfono.
      </p>

      <h2>5. Cookies</h2>
      <p>
        Usamos solo cookies necesarias: una que guarda en tu teléfono el enlace de tu tarjeta para abrirla directo, y las
        de inicio de sesión del dueño y de los empleados. No usamos cookies de publicidad ni de rastreo.
      </p>

      <h2>6. Cuánto tiempo se guardan</h2>
      <p>
        Mientras tu tarjeta o la cuenta del Negocio estén activas. Si el Negocio deja de usar WinkCard o tú pides que
        se borren, eliminamos los datos, salvo lo que la ley nos obligue a conservar.
      </p>

      <h2>7. Tus derechos (ARCO) y cómo borrar tu tarjeta</h2>
      <p>
        Puedes pedir Acceso, Rectificación, Cancelación u Oposición al tratamiento de tus datos, o revocar tu
        consentimiento, escribiendo a {mail} con tu nombre, el número de WhatsApp con el que te registraste y el nombre
        del Negocio. Responderemos en un plazo máximo de 20 días hábiles. Si nos pides borrar tu tarjeta, se perderán
        tus sellos acumulados.
      </p>

      <h2>8. Cambios a este aviso</h2>
      <p>Publicaremos cualquier cambio en esta misma página, con su fecha de actualización.</p>

      <h2>9. Contacto</h2>
      <p>
        Correo: {mail} · WhatsApp:{" "}
        <a href={`https://wa.me/${OPERATOR.whatsappNumber}`}>{OPERATOR.whatsappDisplay}</a>
      </p>
      <p className="pt-4 text-sm">
        <Link href="/terminos">Términos de uso para negocios</Link>
      </p>
    </>
  );
}
