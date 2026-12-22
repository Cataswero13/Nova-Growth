import Link from "next/link";
import { ExternalIcon } from "@/components/icons";
import { isAppAdmin } from "@/lib/admin";
import { requireBusiness } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getNiche } from "@/lib/niches";
import type { Business } from "@/lib/types";
import { isBillingOn } from "@/lib/stripe";
import { BillingBanner } from "./BillingBanner";
import { BusinessSwitcher } from "./BusinessSwitcher";
import { PanelNav } from "./PanelNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { business, businesses } = await requireBusiness({ allowUnpaid: true });
  const item = (b: Business) => ({
    id: b.id,
    name: b.name,
    logo_url: b.logo_url,
    color: b.color,
    niche: getNiche(b.category, b.category_label).label,
  });
  const admin = await isAppAdmin();
  const banner = billingBanner(business);

  return (
    <div className="min-h-dvh pb-24 md:pb-10">
      <header className="border-b border-line bg-white print:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <BusinessSwitcher current={item(business)} businesses={businesses.map(item)} />
          {admin && (
            <Link href="/admin" className="btn btn-secondary btn-sm">
              Admin
            </Link>
          )}
          <Link href={`/n/${business.slug}?nuevo=1`} target="_blank" className="btn btn-ghost btn-sm">
            Ver página <ExternalIcon className="h-4 w-4" />
          </Link>
        </div>
        <div className="mx-auto hidden max-w-3xl px-3 pb-2 md:block">
          <PanelNav />
        </div>
      </header>
      <div className="md:hidden">
        <PanelNav />
      </div>
      <main className="mx-auto max-w-3xl px-4 py-5">
        {banner && <BillingBanner tone={banner.tone}>{banner.text}</BillingBanner>}
        {children}
      </main>
    </div>
  );
}

/** Aviso arriba del panel cuando hay un problema con el pago o canceló (nunca durante la prueba gratis). */
function billingBanner(b: Business) {
  if (b.billing_exempt || !isBillingOn()) return null;
  if (b.subscription_status === "past_due")
    return { tone: "danger" as const, text: "No pudimos cobrar tu tarjeta. Actualízala para que tus tarjetas de sellos no se pausen." };
  if (b.cancel_at_period_end && (b.subscription_status === "trialing" || b.subscription_status === "active")) {
    const end = b.subscription_status === "trialing" ? b.trial_ends_at : b.current_period_end;
    return { tone: "warn" as const, text: `Cancelaste tu suscripción: tus tarjetas se pausarán el ${formatDate(end)}. Toca aquí para seguir.` };
  }
  return null;
}
