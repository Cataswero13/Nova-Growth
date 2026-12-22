import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckIcon } from "@/components/icons";
import { SubmitButton } from "@/components/SubmitButton";
import { requireBusiness } from "@/lib/auth";
import { daysLeft, formatMxn, hasAccess, isAppTrial, PLAN, STATUS_TEXT, trialActive } from "@/lib/billing";
import { syncSubscription } from "@/lib/billing-sync";
import { formatDate } from "@/lib/format";
import { getStripe, isBillingOn } from "@/lib/stripe";
import { openPortal, startCheckout } from "./actions";

export const metadata: Metadata = { title: "Suscripción" };

const INCLUDES = [
  "Clientes y sellos ilimitados",
  "Tarjeta en el celular, Google Wallet y pantalla de inicio",
  "Panel con clientes en riesgo y estadísticas",
  "Equipo con PIN para dar sellos",
  "Mensajes para que vuelvan y reseñas en Google",
];

/** Al volver de Stripe confirmamos sin esperar al webhook (solo sesiones de este negocio). */
async function confirmCheckout(sessionId: string, businessId: string) {
  const stripe = getStripe();
  if (!stripe || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return false;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.client_reference_id !== businessId || !session.subscription) return false;
    const subId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
    const sub = await stripe.subscriptions.retrieve(subId);
    if (sub.metadata?.business_id !== businessId) return false;
    await syncSubscription(sub);
    return ["trialing", "active"].includes(sub.status);
  } catch (err) {
    console.error("[stripe confirm]", err);
    return false;
  }
}

export default async function SubscriptionPage({ searchParams }: PageProps<"/panel/suscripcion">) {
  const { business } = await requireBusiness({ allowUnpaid: true });
  const { listo, error } = await searchParams;

  if (typeof listo === "string" && (await confirmCheckout(listo, business.id))) {
    redirect("/panel");
  }

  const billingOn = isBillingOn();
  const active = hasAccess(business);
  const status = business.subscription_status;
  const price = formatMxn(PLAN.priceMxn);

  // Cortesía o cobro aún apagado.
  if (business.billing_exempt || (!billingOn && !status)) {
    return (
      <div className="space-y-5">
        <h1 className="text-xl font-bold">Suscripción</h1>
        <section className="panel space-y-2">
          <p className="font-bold">🎁 Tu cuenta no tiene costo</p>
          <p className="text-sm text-muted">
            {business.billing_exempt
              ? "Tienes WinkCard sin costo como cortesía. No necesitas registrar tarjeta."
              : "Por ahora WinkCard no tiene cobro. Te avisaremos antes de que cambie."}
          </p>
        </section>
      </div>
    );
  }

  // Prueba gratis de la app: no se pide tarjeta hasta que termine.
  if (trialActive(business)) {
    const left = daysLeft(business.trial_ends_at);
    return (
      <div className="space-y-5">
        <h1 className="text-xl font-bold">Suscripción</h1>
        <section className="panel space-y-3">
          <div className="flex items-start justify-between gap-3">
            <p className="font-bold">🎁 Estás en tu prueba gratis</p>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              {left === 1 ? "Queda 1 día" : `Quedan ${left} días`}
            </span>
          </div>
          <p className="text-sm">
            Usa WinkCard completo y sin costo hasta el <strong>{formatDate(business.trial_ends_at)}</strong>. No necesitas
            poner tarjeta.
          </p>
          <p className="text-sm text-muted">
            Cuando termine tu prueba te pediremos una tarjeta para seguir: {price} al mes, sin plazos forzosos.
          </p>
        </section>
      </div>
    );
  }

  // Tiene suscripción vigente (prueba, al corriente o con pago pendiente).
  if (active && status) {
    const trialDays = daysLeft(business.trial_ends_at);
    return (
      <div className="space-y-5">
        <h1 className="text-xl font-bold">Suscripción</h1>
        <section className="panel space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Plan WinkCard</p>
              <p className="text-2xl font-extrabold">
                {price} <span className="text-base font-medium text-muted">al mes</span>
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                status === "past_due" ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {STATUS_TEXT[status]}
            </span>
          </div>

          {status === "trialing" && (
            <p className="text-sm">
              Te quedan <strong>{trialDays} {trialDays === 1 ? "día" : "días"}</strong> de prueba gratis. El primer cobro
              de {price} será el <strong>{formatDate(business.trial_ends_at)}</strong>
              {business.cancel_at_period_end ? ", pero cancelaste: tu cuenta se pausará ese día." : "."}
            </p>
          )}
          {status === "active" && (
            <p className="text-sm">
              {business.cancel_at_period_end
                ? `Cancelaste tu suscripción. Puedes usar WinkCard hasta el ${formatDate(business.current_period_end)}.`
                : `Tu siguiente cobro es el ${formatDate(business.current_period_end)}.`}
            </p>
          )}
          {status === "past_due" && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
              No pudimos cobrar tu tarjeta. Stripe lo volverá a intentar en los próximos días; actualízala para que tus
              tarjetas de sellos no se pausen.
            </p>
          )}

          <form action={openPortal}>
            <input type="hidden" name="business_id" value={business.id} />
            <SubmitButton className="btn btn-secondary w-full" pendingText="Abriendo…">
              {status === "past_due" ? "Actualizar mi tarjeta" : "Cambiar tarjeta, ver facturas o cancelar"}
            </SubmitButton>
          </form>
          <p className="text-center text-xs text-muted">Pagos seguros con Stripe. WinkCard nunca ve tu tarjeta.</p>
        </section>
      </div>
    );
  }

  // Sin acceso: terminó la prueba gratis, o se pausó por falta de pago / cancelación.
  const trialOver = isAppTrial(business) || !status;
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p className="font-bold">Tus tarjetas de sellos están en pausa</p>
        <p>
          {trialOver ? "Terminó tu prueba gratis. " : status ? `Estado: ${STATUS_TEXT[status]}. ` : ""}
          Tus clientes conservan sus sellos, pero no se pueden dar sellos nuevos ni registrar clientes hasta que
          {trialOver ? " agregues tu tarjeta." : " reactives tu suscripción."}
        </p>
      </section>

      <section className="panel space-y-4">
        <div>
          <p className="text-sm font-medium text-cafe">{trialOver ? "Tu prueba gratis terminó" : "Reactiva tu cuenta"}</p>
          <h1 className="text-2xl font-extrabold leading-tight">
            {trialOver ? "Sigue usando WinkCard" : "Vuelve a activar WinkCard"}
          </h1>
          <p className="mt-1 text-muted">{price} al mes. Cancela cuando quieras, sin plazos forzosos.</p>
        </div>

        <ul className="space-y-2">
          {INCLUDES.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              {item}
            </li>
          ))}
        </ul>

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            No pudimos abrir la página de pago. Intenta de nuevo en un momento.
          </p>
        )}

        {billingOn ? (
          <form action={startCheckout}>
            <input type="hidden" name="business_id" value={business.id} />
            <SubmitButton pendingText="Abriendo pago seguro…">
              {trialOver ? `Agregar tarjeta y continuar` : `Reactivar por ${price} al mes`}
            </SubmitButton>
          </form>
        ) : (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Los pagos no están disponibles por el momento. Escríbenos y lo resolvemos.
          </p>
        )}

        <p className="text-center text-xs text-muted">
          Se cobra {price} hoy y luego cada mes. Pago seguro con Stripe; WinkCard nunca ve tu tarjeta.
        </p>
      </section>

      {business.stripe_customer_id && (
        <form action={openPortal} className="text-center">
          <input type="hidden" name="business_id" value={business.id} />
          <button type="submit" className="text-sm text-muted underline">
            Ver mis facturas anteriores
          </button>
        </form>
      )}
    </div>
  );
}
