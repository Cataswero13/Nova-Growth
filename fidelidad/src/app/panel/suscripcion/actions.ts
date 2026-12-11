"use server";

import { redirect } from "next/navigation";
import { requireBusiness } from "@/lib/auth";
import { PLAN } from "@/lib/billing";
import { getSiteUrl } from "@/lib/site";
import { getStripe, STRIPE_PORTAL_CONFIG, STRIPE_PRICE_ID } from "@/lib/stripe";

/** Manda al dueño a Stripe para poner su tarjeta y empezar (o retomar) la suscripción. */
export async function startCheckout() {
  const { business, user } = await requireBusiness({ allowUnpaid: true });
  const stripe = getStripe();
  if (!stripe || !STRIPE_PRICE_ID) redirect("/panel/suscripcion?error=config");
  const site = await getSiteUrl();

  // La prueba gratis es una sola vez por negocio.
  const firstTime = !business.stripe_subscription_id && !business.trial_ends_at;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: STRIPE_PRICE_ID, quantity: 1 }],
    payment_method_collection: "always",
    ...(business.stripe_customer_id ? { customer: business.stripe_customer_id } : { customer_email: user.email }),
    client_reference_id: business.id,
    locale: "es",
    allow_promotion_codes: true,
    subscription_data: {
      ...(firstTime ? { trial_period_days: PLAN.trialDays } : {}),
      metadata: { business_id: business.id, slug: business.slug },
      description: `WinkCard · ${business.name}`,
    },
    metadata: { business_id: business.id },
    success_url: `${site}/panel/suscripcion?listo={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/panel/suscripcion`,
  });
  if (!session.url) redirect("/panel/suscripcion?error=stripe");
  redirect(session.url);
}

/** Portal de Stripe: cambiar tarjeta, ver facturas o cancelar. */
export async function openPortal() {
  const { business } = await requireBusiness({ allowUnpaid: true });
  const stripe = getStripe();
  if (!stripe || !business.stripe_customer_id) redirect("/panel/suscripcion");
  const site = await getSiteUrl();
  const portal = await stripe.billingPortal.sessions.create({
    customer: business.stripe_customer_id,
    return_url: `${site}/panel/suscripcion`,
    ...(STRIPE_PORTAL_CONFIG ? { configuration: STRIPE_PORTAL_CONFIG } : {}),
  });
  redirect(portal.url);
}
