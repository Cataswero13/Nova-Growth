import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR, operatorIdentity } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Condiciones para los negocios que usan WinkCard.",
};

export default function TermsPage() {
  const mail = <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>;
  return (
    <>
      <h1>Términos de uso</h1>
      <p className="text-sm text-muted">Última actualización: {OPERATOR.updated}</p>

      <p>
        Estos términos aplican a los negocios («el Negocio») que crean una cuenta en WinkCard, servicio de{" "}
        {operatorIdentity()} («WinkCard»). Al crear tu cuenta los aceptas.
      </p>

      <h2>1. El servicio</h2>
      <p>
        WinkCard permite al Negocio ofrecer una tarjeta de sellos digital: sus clientes se registran con un código QR,
        sus empleados registran sellos y recompensas, y el dueño consulta estadísticas y la lista de clientes.
      </p>

      <h2>2. Tu cuenta y tu equipo</h2>
      <ul>
        <li>Cada cuenta corresponde a un negocio. Mantén tu contraseña en secreto.</li>
        <li>Asigna un PIN distinto a cada empleado y pausa o elimina el acceso de quien deje de trabajar contigo.</li>
        <li>Eres responsable de lo que se haga con tu cuenta y con los PIN de tu equipo.</li>
      </ul>

      <h2>3. Datos de tus clientes</h2>
      <ul>
        <li>
          Tú eres el responsable de los datos de tus clientes frente a ellos; WinkCard los guarda por tu cuenta. Consulta
          el <Link href="/privacidad">Aviso de privacidad</Link>.
        </li>
        <li>Usa esos datos solo para tu programa de lealtad y para comunicarte con tus clientes de forma respetuosa.</li>
        <li>No los vendas ni los compartas con terceros, y deja de escribir a quien te pida no recibir mensajes.</li>
        <li>Los mensajes de WhatsApp salen de tu propio teléfono; respeta las políticas de WhatsApp para no ser bloqueado.</li>
      </ul>

      <h2>4. Recompensas</h2>
      <p>
        Tú decides la recompensa y cuántos sellos se necesitan, y te comprometes a entregarla a quien complete su
        tarjeta. Si cambias las condiciones, avisa a tus clientes con anticipación.
      </p>

      <h2>5. Disponibilidad</h2>
      <p>
        Hacemos lo posible por que WinkCard funcione sin interrupciones, pero el servicio se ofrece «tal cual» y puede
        tener fallas o mantenimientos. Te recomendamos exportar periódicamente tu lista de clientes (CSV) desde el panel.
        WinkCard no responde por pérdidas indirectas derivadas de una interrupción.
      </p>

      <h2>6. Precio</h2>
      <p>
        Durante el periodo de prueba el servicio no tiene costo. Antes de empezar a cobrar te avisaremos el precio con
        al menos 30 días de anticipación, y podrás decidir si continúas.
      </p>

      <h2>7. Baja de la cuenta</h2>
      <p>
        Puedes dejar de usar WinkCard cuando quieras y pedirnos que borremos tu cuenta escribiendo a {mail}. Al borrarla
        se eliminan tu negocio, tus clientes y su historial; exporta antes tu lista si la quieres conservar. Podemos
        suspender una cuenta que use el servicio para enviar spam o para fines ilícitos.
      </p>

      <h2>8. Cambios y ley aplicable</h2>
      <p>
        Publicaremos cualquier cambio a estos términos en esta página. Se rigen por las leyes de los Estados Unidos
        Mexicanos.
      </p>

      <h2>9. Contacto</h2>
      <p>
        Correo: {mail} · WhatsApp: <a href={`https://wa.me/${OPERATOR.whatsappNumber}`}>{OPERATOR.whatsappDisplay}</a>
      </p>
    </>
  );
}
