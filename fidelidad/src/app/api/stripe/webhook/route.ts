import type Stripe from "stripe";
import { syncSubscription } from "@/lib/billing-sync";
import { getStripe } from "@/lib/stripe";

// Stripe avisa aquí cada cambio de suscripción (prueba, pago, falta de pago,
// cancelación). Siempre volvemos a leer la suscripción en Stripe para guardar el
// estado más reciente, aunque los eventos lleguen desordenados.
const SUBSCRIPTION_EVENTS = new Set<Stripe.Event["type"]>([
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
  "customer.subscription.trial_will_end",
]);

export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return new Response("Cobro no configurado", { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Falta la firma", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Firma inválida", { status: 400 });
  }

  let subscriptionId: string | null = null;
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.mode === "subscription" && session.subscription) {
      subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
    }
  } else if (SUBSCRIPTION_EVENTS.has(event.type)) {
    subscriptionId = (event.data.object as Stripe.Subscription).id;
  }
  if (!subscriptionId) return Response.json({ received: true });

  try {
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    const result = await syncSubscription(sub);
    return Response.json({ received: true, ...result });
  } catch (err) {
    console.error("[stripe webhook]", event.type, err);
    return new Response("No se pudo guardar", { status: 500 });
  }
}
