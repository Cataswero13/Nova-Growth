"use client";

import { useMemo, useState } from "react";
import { BusinessLogo } from "@/components/BusinessLogo";
import { NicheIcon } from "@/components/NicheIcon";
import { ExternalIcon } from "@/components/icons";
import { STATUS_LABEL, type AdminBusiness, type BusinessStatus } from "@/lib/admin-shared";
import { isAppTrial, STATUS_TEXT, trialActive } from "@/lib/billing";
import { formatDate, formatNumber, timeAgo } from "@/lib/format";
import { setBillingExempt } from "./actions";
import type { NicheIconKey } from "@/lib/niches";

export type AdminRow = AdminBusiness & { status: BusinessStatus; niche_label: string; niche_icon: NicheIconKey };

const FILTERS: { key: "todos" | BusinessStatus; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "activo", label: "Activos" },
  { key: "nuevo", label: "Nuevos" },
  { key: "poco", label: "Poco uso" },
  { key: "sin-uso", label: "Sin usar" },
  { key: "inactivo", label: "Inactivos" },
];

const SORTS = {
  recientes: { label: "Más recientes", fn: (a: AdminRow, b: AdminRow) => b.created_at.localeCompare(a.created_at) },
  clientes: { label: "Más clientes", fn: (a: AdminRow, b: AdminRow) => b.customers - a.customers },
  actividad: { label: "Más sellos esta semana", fn: (a: AdminRow, b: AdminRow) => b.stamps_7d - a.stamps_7d },
} as const;

const STATUS_STYLE: Record<BusinessStatus, string> = {
  activo: "bg-ok-bg text-ok",
  nuevo: "bg-sky-100 text-sky-800",
  poco: "bg-warn-bg text-warn",
  "sin-uso": "bg-crema-2 text-muted",
  inactivo: "bg-bad-bg text-bad",
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function AdminList({ rows }: { rows: AdminRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("todos");
  const [sort, setSort] = useState<keyof typeof SORTS>("recientes");

  const counts = useMemo(() => {
    const c: Record<string, number> = { todos: rows.length };
    for (const r of rows) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [rows]);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return rows
      .filter((r) => filter === "todos" || r.status === filter)
      .filter((r) => !q || normalize(`${r.name} ${r.slug} ${r.owner_email} ${r.niche_label}`).includes(q))
      .sort(SORTS[sort].fn);
  }, [rows, query, filter, sort]);

  return (
    <section className="panel space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <h2 className="font-bold md:flex-1">Negocios registrados</h2>
        <input
          type="search"
          className="input h-10 md:w-72"
          placeholder="Buscar negocio, correo o giro…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar negocio"
        />
        <select
          className="input h-10 md:w-56"
          value={sort}
          onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}
          aria-label="Ordenar"
        >
          {Object.entries(SORTS).map(([k, s]) => (
            <option key={k} value={k}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filtrar por estado">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              filter === f.key ? "border-cafe bg-cafe text-white" : "border-line bg-white text-ink hover:bg-crema-2"
            }`}
          >
            {f.label} <span className="opacity-70">{counts[f.key] ?? 0}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">No hay negocios con ese filtro.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {visible.map((b) => (
            <li key={b.id} className="rounded-2xl border border-line p-4">
              <div className="flex items-start gap-3">
                <BusinessLogo name={b.name} logoUrl={b.logo_url} color={b.color} size={48} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-bold leading-tight">{b.name}</p>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[b.status]}`}>
                      {STATUS_LABEL[b.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                    <span style={{ color: b.color }}>
                      <NicheIcon icon={b.niche_icon} className="h-3.5 w-3.5" />
                    </span>
                    {b.niche_label} · desde {formatDate(b.created_at)}
                  </p>
                  <a
                    href={`mailto:${b.owner_email}`}
                    className="mt-0.5 block truncate text-sm text-cafe underline-offset-2 hover:underline"
                  >
                    {b.owner_email}
                  </a>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-4 gap-2 text-center">
                <Metric label="Clientes" value={b.customers} extra={b.customers_7d ? `+${b.customers_7d}` : undefined} />
                <Metric label="Sellos 7 d" value={b.stamps_7d} />
                <Metric label="Premios" value={b.redemptions} />
                <Metric label="Equipo" value={b.staff} />
              </dl>

              <Billing b={b} />

              <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted">
                <span>
                  {b.last_stamp_at ? `Último sello ${timeAgo(b.last_stamp_at)}` : "Aún no da sellos"}
                  {" · "}
                  {b.owner_last_sign_in ? `entró ${timeAgo(b.owner_last_sign_in)}` : "no ha vuelto a entrar"}
                </span>
                <a href={`/n/${b.slug}`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm shrink-0">
                  Ver <ExternalIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Metric({ label, value, extra }: { label: string; value: number; extra?: string }) {
  return (
    <div className="rounded-xl bg-crema px-1 py-2">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="text-lg font-bold leading-tight">
        {formatNumber(value)}
        {extra && <span className="ml-1 text-xs font-semibold text-ok">{extra}</span>}
      </dd>
    </div>
  );
}

function billingText(b: AdminBusiness) {
  if (b.billing_exempt) return { text: "Cortesía (no paga)", style: "bg-sky-100 text-sky-800" };
  const s = b.subscription_status;
  if (!s) return { text: "Sin tarjeta", style: "bg-crema-2 text-muted" };
  // El resumen del administrador solo trae pruebas de la app (sin tarjeta).
  const trial = { ...b, stripe_subscription_id: null };
  if (isAppTrial(trial))
    return trialActive(trial)
      ? { text: `Prueba gratis · termina ${formatDate(b.trial_ends_at)}`, style: "bg-warn-bg text-warn" }
      : { text: "Prueba terminada · sin tarjeta", style: "bg-bad-bg text-bad" };
  const when =
    s === "trialing" && b.trial_ends_at
      ? ` · cobra ${formatDate(b.trial_ends_at)}`
      : s === "active" && b.current_period_end
        ? ` · renueva ${formatDate(b.current_period_end)}`
        : "";
  const style =
    s === "active" ? "bg-ok-bg text-ok" : s === "trialing" ? "bg-warn-bg text-warn" : "bg-bad-bg text-bad";
  return { text: `${STATUS_TEXT[s]}${b.cancel_at_period_end ? " (cancelada)" : ""}${when}`, style };
}

function Billing({ b }: { b: AdminBusiness }) {
  const { text, style } = billingText(b);
  return (
    <div className="mt-3 flex items-center justify-between gap-2">
      <span className={`truncate rounded-full px-2 py-0.5 text-xs font-semibold ${style}`}>💳 {text}</span>
      <form action={setBillingExempt.bind(null, b.id, !b.billing_exempt)}>
        <button
          type="submit"
          className="text-xs text-muted underline underline-offset-2 hover:text-ink"
          onClick={(e) => {
            const msg = b.billing_exempt
              ? `¿Quitar la cortesía a ${b.name}? Tendrá que pagar su suscripción para seguir dando sellos.`
              : `¿Dar cortesía a ${b.name}? Podrá usar WinkCard sin pagar.`;
            if (!confirm(msg)) e.preventDefault();
          }}
        >
          {b.billing_exempt ? "Quitar cortesía" : "Dar cortesía"}
        </button>
      </form>
    </div>
  );
}
