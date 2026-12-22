import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { BusinessForm } from "@/components/BusinessForm";
import { LogoUploader } from "@/components/LogoUploader";
import { requireBusiness } from "@/lib/auth";
import { STATUS_TEXT, trialActive } from "@/lib/billing";
import { formatDate } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";
import { ReviewLinkForm } from "./ReviewLinkForm";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const { business, user } = await requireBusiness();
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Ajustes del negocio</h1>
      <section id="logo" className="panel scroll-mt-20">
        <LogoUploader
          businessId={business.id}
          name={business.name}
          color={business.color}
          initialUrl={business.logo_url}
        />
      </section>
      <section className="panel">
        <BusinessForm mode="edit" initial={business} siteUrl={await getSiteUrl()} />
      </section>
      <section className="panel space-y-3">
        <div>
          <h2 className="font-bold">⭐ Reseñas en Google</h2>
          <p className="text-sm text-muted">
            A partir del 3er sello, la tarjeta de tus clientes les invita a dejarte una reseña. Más reseñas = apareces más
            arriba en Google Maps.
          </p>
        </div>
        <ReviewLinkForm businessId={business.id} initial={business.review_url} />
        <p className="text-xs text-muted">
          Importante: Google no permite dar sellos, descuentos ni regalos a cambio de reseñas, ni pedirlas solo a clientes
          contentos. WinkCard invita a todos por igual y sin premio.
        </p>
      </section>

      <section className="panel flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-bold">💳 Suscripción</h2>
          <p className="text-sm text-muted">
            {business.billing_exempt
              ? "Cortesía, sin costo"
              : trialActive(business)
                ? `Prueba gratis hasta el ${formatDate(business.trial_ends_at)}`
                : business.subscription_status
                  ? STATUS_TEXT[business.subscription_status]
                  : "Tarjeta, facturas y plan"}
          </p>
        </div>
        <Link href="/panel/suscripcion" className="btn btn-secondary btn-sm">
          Ver
        </Link>
      </section>

      <section className="panel flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">Sesión iniciada como</p>
          <p className="truncate font-medium">{user.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="btn btn-secondary btn-sm">Cerrar sesión</button>
        </form>
      </section>
    </div>
  );
}
