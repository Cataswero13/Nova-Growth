"use server";

import { redirect } from "next/navigation";
import { isSameBusiness, requireBusiness } from "@/lib/auth";
import { isAppTrial } from "@/lib/billing";
import { getSiteUrl } from "@/lib/site";
import { getStripe, STRIPE_PORTAL_CONFIG, STRIPE_PRICE_ID } from "@/lib/stripe";

/** Manda al dueño a Stripe para poner su tarjeta y empezar (o retomar) la suscripción. */
export async function startCheckout(formData: FormData) {
  const { business, user } = await requireBusiness({ allowUnpaid: true });
  // Una pestaña vieja de otro negocio no debe pagar el negocio abierto ahora.
  if (!isSameBusiness(business, formData.get("business_id"))) redirect("/panel/suscripcion");
  const stripe = getStripe();
  if (!stripe || !STRIPE_PRICE_ID) redirect("/panel/suscripcion?error=config");
  const site = await getSiteUrl();

  // Si aún le quedan días de prueba, el primer cobro espera a que termine
  // (Stripe pide al menos 2 días de margen).
  const trialEnd = business.trial_ends_at ? Math.floor(new Date(business.trial_ends_at).getTime() / 1000) : 0;
  const keepTrial = isAppTrial(business) && trialEnd > Date.now() / 1000 + 2 * 86_400;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: STRIPE_PRICE_ID, quantity: 1 }],
    payment_method_collection: "always",
    ...(business.stripe_customer_id ? { customer: business.stripe_customer_id } : { customer_email: user.email }),
    client_reference_id: business.id,
    locale: "es",
    allow_promotion_codes: true,
    subscription_data: {
      ...(keepTrial ? { trial_end: trialEnd } : {}),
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
export async function openPortal(formData: FormData) {
  const { business } = await requireBusiness({ allowUnpaid: true });
  if (!isSameBusiness(business, formData.get("business_id"))) redirect("/panel/suscripcion");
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
