import type { Metadata } from "next";
import Link from "next/link";
import { BarChart } from "@/components/BarChart";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { requireBusiness } from "@/lib/auth";
import { WEEKDAYS_LONG, WEEKDAYS_SHORT, formatDateTime, formatNumber, plural, timeAgo } from "@/lib/format";
import type { Dashboard } from "@/lib/types";

export const metadata: Metadata = { title: "Resumen" };

const PERIOD_DAYS = 90;
const DAY = 24 * 60 * 60 * 1000;

export default async function DashboardPage({ searchParams }: PageProps<"/panel">) {
  const { supabase, business } = await requireBusiness();
  const { bienvenida } = await searchParams;

  // Semana anterior (hace 14 a 7 días) para comparar, y cuántos clientes regresan.
  const { weekAgo, twoWeeksAgo } = lastWeeks();
  const head = { count: "exact" as const, head: true };
  const [{ data, error }, { count: staffCount }, prevVisits, prevNew, visited, returning] = await Promise.all([
    supabase.rpc("owner_dashboard", { p_business_id: business.id, p_days: PERIOD_DAYS }),
    supabase.from("staff").select("id", head).eq("active", true),
    supabase.from("stamps").select("id", head).eq("business_id", business.id).gte("created_at", twoWeeksAgo).lt("created_at", weekAgo),
    supabase.from("customers").select("id", head).eq("business_id", business.id).gte("created_at", twoWeeksAgo).lt("created_at", weekAgo),
    supabase.from("cards").select("id", head).eq("business_id", business.id).gte("total_stamps", 1),
    supabase.from("cards").select("id", head).eq("business_id", business.id).gte("total_stamps", 2),
  ]);
  if (error || !data) throw new Error(error?.message ?? "No se pudo cargar el panel.");
  const d = data as Dashboard;

  const weekdayBars = d.visits_by_weekday.map((x) => ({
    label: WEEKDAYS_SHORT[x.day - 1],
    value: x.visits,
    tooltip: `${WEEKDAYS_LONG[x.day - 1]}: ${formatNumber(x.visits)} visitas`,
  }));

  // Recorta la gráfica por hora al horario con actividad (mínimo 7:00–21:00).
  const active = d.visits_by_hour.filter((h) => h.visits > 0).map((h) => h.hour);
  const from = Math.min(7, ...active);
  const to = Math.max(21, ...active);
  const hourBars = d.visits_by_hour
    .filter((h) => h.hour >= from && h.hour <= to)
    .map((h) => ({
      label: `${h.hour}`,
      value: h.visits,
      tooltip: `${h.hour}:00–${h.hour}:59 h: ${formatNumber(h.visits)} visitas`,
    }));

  const steps = [
    { done: Boolean(business.logo_url), label: "Sube el logo de tu negocio", href: "/panel/ajustes#logo" },
    { done: (staffCount ?? 0) > 0, label: "Crea el PIN de tu equipo", href: "/panel/equipo" },
    { done: false, label: "Descarga e imprime tu QR", href: "/panel/qr" },
    { done: d.total_customers > 0, label: "Registra a tu primer cliente", href: `/n/${business.slug}?nuevo=1` },
  ];
  const showSteps = bienvenida || d.total_customers === 0 || (staffCount ?? 0) === 0;
  const atRisk = d.at_risk_15.length + d.at_risk_30.length;
  const returnPct = visited.count ? Math.round(((returning.count ?? 0) / visited.count) * 100) : null;
  const peak = Math.max(0, ...d.visits_by_weekday.map((x) => x.visits));
  const peakDay = peak > 0 ? d.visits_by_weekday.find((x) => x.visits === peak) : undefined;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-tight">{greeting(business.timezone)}</h1>
        <p className="text-muted">Así va tu negocio esta semana</p>
      </header>

      {showSteps && (
        <section className="panel">
          <h2 className="text-lg font-bold">{bienvenida ? "¡Tu tarjeta está lista! 🎉" : "Primeros pasos"}</h2>
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => (
              <li key={s.label}>
                <Link href={s.href} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-crema-2">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
                      s.done ? "bg-ok text-white" : "bg-crema-2 text-cafe"
                    }`}
                  >
                    {s.done ? <CheckIcon className="h-4 w-4" /> : i + 1}
                  </span>
                  <span className={s.done ? "text-muted line-through" : "font-medium"}>{s.label}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      {atRisk > 0 && (
        <Link
          href="/panel/riesgo"
          className="flex items-center gap-3 rounded-2xl bg-warn-bg p-4 ring-1 ring-warn/25 transition hover:ring-warn/50"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-warn">
            <AlertIcon className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <strong className="block text-warn">
              {atRisk} {atRisk === 1 ? "cliente no ha vuelto" : "clientes no han vuelto"}
            </strong>
            <span className="text-sm text-muted">
              {d.at_risk_15.length} sin venir 15–29 días · {d.at_risk_30.length} más de 30 días
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-warn px-3 py-1.5 text-sm font-bold text-white">Escribirles</span>
        </Link>
      )}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Indicadores">
        <Stat label="Clientes" value={formatNumber(d.total_customers)} trend={newTrend(d.new_this_week, prevNew.count)} />
        <Stat label="Visitas esta semana" value={formatNumber(d.visits_this_week)} trend={pctTrend(d.visits_this_week, prevVisits.count)} />
        <Stat label="Premios canjeados" value={formatNumber(d.redemptions_this_month)} hint="últimos 30 días" />
        <Stat
          label="Regresan"
          value={returnPct === null ? "—" : `${returnPct}%`}
          hint={returnPct === null ? "aún sin visitas" : "vinieron 2 veces o más"}
        />
      </section>

      <section className="panel">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-bold">Visitas por día</h2>
          {peakDay && <span className="text-sm text-muted">Tu mejor día: {WEEKDAYS_LONG[peakDay.day - 1].toLowerCase()}</span>}
        </div>
        <p className="mb-3 text-xs text-muted">Últimos {d.period_days} días · cada sello cuenta como una visita</p>
        <BarChart title="Visitas por día de la semana" bars={weekdayBars} />
      </section>

      <section className="panel">
        <h2 className="font-bold">Visitas por hora</h2>
        <p className="mb-3 text-xs text-muted">Últimos {d.period_days} días · hora local del negocio</p>
        <BarChart title="Visitas por hora del día" bars={hourBars} labelEvery={hourBars.length > 12 ? 3 : 1} />
      </section>

      <section className="panel">
        <h2 className="mb-3 font-bold">Top 20 clientes por visitas</h2>
        {d.top_customers.length === 0 ? (
          <p className="text-sm text-muted">Aún no hay visitas registradas.</p>
        ) : (
          <ol className="divide-y divide-line">
            {d.top_customers.map((c, i) => (
              <li key={c.id} className="flex items-center gap-3 py-2.5">
                <span className="w-6 shrink-0 text-right text-sm font-semibold text-muted">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="text-xs text-muted">
                    Última visita {timeAgo(c.last_visit_at)} · {plural(c.redemptions, "canje")}
                  </p>
                </div>
                <span className="shrink-0 text-right">
                  <strong className="block text-lg leading-none">{c.visits}</strong>
                  <span className="text-xs text-muted">visitas</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="panel">
        <h2 className="mb-3 font-bold">Actividad reciente</h2>
        {d.recent_activity.length === 0 ? (
          <p className="text-sm text-muted">Cuando tu equipo dé sellos, aparecerán aquí.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {d.recent_activity.map((a, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span
                    className={`mr-2 rounded-md px-1.5 py-0.5 text-xs font-semibold ${
                      a.kind === "canje" ? "bg-ok-bg text-ok" : "bg-crema-2 text-cafe"
                    }`}
                  >
                    {a.kind === "canje" ? "Canje" : "+1 sello"}
                  </span>
                  <span className="font-medium">{a.customer_name}</span>
                  <span className="text-muted"> · {a.staff_name}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{formatDateTime(a.created_at, business.timezone)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Límites de los últimos 7 días y de los 7 anteriores. */
function lastWeeks() {
  const now = Date.now();
  return { weekAgo: new Date(now - 7 * DAY).toISOString(), twoWeeksAgo: new Date(now - 14 * DAY).toISOString() };
}

type Trend = { text: string; tone: "up" | "down" | "flat" };

/** "▲ 12 esta semana": clientes nuevos de los últimos 7 días contra los 7 anteriores. */
function newTrend(thisWeek: number, prev: number | null): Trend {
  const tone = prev === null || thisWeek === prev ? "flat" : thisWeek > prev ? "up" : "down";
  return { text: `${thisWeek > 0 ? "+" : ""}${formatNumber(thisWeek)} esta semana`, tone: thisWeek === 0 ? "flat" : tone };
}

/** "▲ 18% vs. semana pasada"; sin semana pasada para comparar no inventa porcentaje. */
function pctTrend(thisWeek: number, prev: number | null): Trend {
  if (!prev) return { text: thisWeek > 0 ? "primera semana con visitas" : "sin visitas aún", tone: "flat" };
  const pct = Math.round(((thisWeek - prev) / prev) * 100);
  if (pct === 0) return { text: "igual que la semana pasada", tone: "flat" };
  return { text: `${Math.abs(pct)}% vs. semana pasada`, tone: pct > 0 ? "up" : "down" };
}

/** Saludo según la hora local del negocio. */
function greeting(timeZone: string) {
  const h = Number(new Intl.DateTimeFormat("es-MX", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date()));
  if (h >= 5 && h < 12) return "Buenos días ☀️";
  if (h >= 12 && h < 19) return "Buenas tardes 👋";
  return "Buenas noches 🌙";
}

function Stat({ label, value, hint, trend }: { label: string; value: string; hint?: string; trend?: Trend }) {
  return (
    <div className="panel p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
      {trend ? (
        <p
          className={`mt-0.5 text-xs font-semibold ${
            trend.tone === "up" ? "text-ok" : trend.tone === "down" ? "text-bad" : "text-muted"
          }`}
        >
          {trend.tone === "up" ? "▲ " : trend.tone === "down" ? "▼ " : ""}
          {trend.text}
        </p>
      ) : (
        hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}
