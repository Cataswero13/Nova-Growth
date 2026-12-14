import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import { BrandMark } from "@/components/Logo";
import { DownloadIcon } from "@/components/icons";
import { businessStatus, getAdminOverview } from "@/lib/admin";
import { formatMxn, PLAN, trialActive } from "@/lib/billing";
import { getOwnerContext } from "@/lib/auth";
import { formatDateTime, formatNumber } from "@/lib/format";
import { getNiche } from "@/lib/niches";
import { AdminList, type AdminRow } from "./AdminList";

export const metadata: Metadata = { title: "Administrador", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const [data, { business }] = await Promise.all([getAdminOverview(), getOwnerContext()]);
  const now = new Date(data.generated_at).getTime();
  const t = data.totals;
  // Pruebas gratis que siguen vigentes (las vencidas sin tarjeta no cuentan).
  const trialing = data.businesses.filter((b) => !b.billing_exempt && trialActive({ ...b, stripe_subscription_id: null })).length;

  const rows: AdminRow[] = data.businesses.map((b) => {
    const niche = getNiche(b.category, b.category_label);
    return { ...b, status: businessStatus(b, now), niche_label: niche.label, niche_icon: niche.icon };
  });

  return (
    <div className="min-h-dvh pb-12">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <BrandMark className="h-10 w-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-tight">WinkCard · Administrador</p>
            <p className="text-xs text-muted">Actualizado {formatDateTime(data.generated_at)}</p>
          </div>
          <a href="/admin/exportar" className="btn btn-secondary btn-sm" download>
            <DownloadIcon className="h-4 w-4" /> Excel
          </a>
          {business ? (
            <Link href="/panel" className="btn btn-ghost btn-sm">
              Mi panel
            </Link>
          ) : (
            <form action={signOut}>
              <button className="btn btn-ghost btn-sm">Salir</button>
            </form>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5">
        <section className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6" aria-label="Indicadores">
          <Stat label="Negocios" value={t.businesses} hint={`${t.new_30d} en los últimos 30 días`} />
          <Stat label="Nuevos" value={t.new_7d} hint="últimos 7 días" />
          <Stat label="Activos" value={t.active_7d} hint="dieron sellos esta semana" />
          <Stat label="Clientes" value={t.customers} hint="en todos los negocios" />
          <Stat label="Sellos" value={t.stamps_7d} hint="últimos 7 días" />
          <Stat label="Premios" value={t.redemptions} hint="canjeados en total" />
        </section>

        <section className="panel flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Cobro">
          <p className="font-bold">💳 Suscripciones</p>
          <p className="text-sm">
            <strong>{formatNumber(t.paying)}</strong> pagando
          </p>
          <p className="text-sm">
            <strong>{formatNumber(trialing)}</strong> en prueba gratis
          </p>
          <p className="text-sm">
            Ingreso mensual estimado: <strong>{formatMxn(t.paying * PLAN.priceMxn)}</strong>
          </p>
        </section>

        <AdminList rows={rows} />

        <section className="panel">
          <h2 className="font-bold">Cuentas sin negocio</h2>
          <p className="mb-3 text-xs text-muted">
            Se registraron pero no terminaron de crear su tarjeta. Escríbeles para ayudarles.
          </p>
          {data.pending_signups.length === 0 ? (
            <p className="text-sm text-muted">Nadie se ha quedado a medias. 👌</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {data.pending_signups.map((p) => (
                <li key={p.email} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <a href={`mailto:${p.email}`} className="block truncate font-medium text-cafe underline-offset-2 hover:underline">
                      {p.email}
                    </a>
                    <span className="text-xs text-muted">Se registró {formatDateTime(p.created_at)}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      p.confirmed ? "bg-ok-bg text-ok" : "bg-warn-bg text-warn"
                    }`}
                  >
                    {p.confirmed ? "Correo confirmado" : "Sin confirmar correo"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="panel p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight">{formatNumber(value)}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
