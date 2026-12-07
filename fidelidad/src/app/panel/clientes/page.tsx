import type { Metadata } from "next";
import Link from "next/link";
import { DownloadIcon, WhatsAppIcon } from "@/components/icons";
import { requireBusiness } from "@/lib/auth";
import { listCustomers } from "@/lib/customers";
import { formatBirthday, formatNumber, formatPhone, plural, timeAgo } from "@/lib/format";
import { buildWhatsAppLink } from "@/lib/integrations/messaging";

export const metadata: Metadata = { title: "Clientes" };

const PAGE_SIZE = 50;

export default async function CustomersPage({ searchParams }: PageProps<"/panel/clientes">) {
  const { supabase, business } = await requireBusiness();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Math.max(1, Number(sp.pagina) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const { rows, count } = await listCustomers(supabase, business.id, { search: q, from, to: from + PAGE_SIZE - 1 });
  const thisMonth = new Date().toLocaleString("en-CA", { timeZone: business.timezone, month: "2-digit" });
  const pages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const pageHref = (p: number) => `/panel/clientes?${new URLSearchParams({ ...(q ? { q } : {}), pagina: String(p) })}`;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Clientes</h1>
          <p className="text-sm text-muted">{formatNumber(count)} {q ? "encontrados" : "registrados"}</p>
        </div>
        <a href="/panel/clientes/exportar" className="btn btn-secondary btn-sm shrink-0" download>
          <DownloadIcon className="h-4 w-4" /> Exportar CSV
        </a>
      </div>

      <form className="flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre o teléfono" className="input" aria-label="Buscar cliente" />
        <button className="btn btn-secondary shrink-0">Buscar</button>
      </form>

      {rows.length === 0 ? (
        <p className="panel text-center text-muted">
          {q ? "Sin resultados." : "Aún no tienes clientes. Comparte tu QR para empezar."}
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((c) => {
            const birthdayMonth = c.birthday?.slice(5, 7) === thisMonth;
            return (
              <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {c.name} {birthdayMonth && <span title="Cumple este mes">🎂</span>}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {formatPhone(c.whatsapp)}
                    {c.birthday && ` · cumple ${formatBirthday(c.birthday)}`}
                  </p>
                  <p className="text-xs text-muted">
                    {plural(c.card?.total_stamps ?? 0, "visita")} · {Math.min(c.card?.stamps_count ?? 0, business.stamps_required)}/
                    {business.stamps_required} sellos · última {timeAgo(c.card?.last_stamp_at ?? c.created_at)}
                  </p>
                </div>
                <a
                  href={buildWhatsAppLink(c.whatsapp, `¡Hola ${c.name.split(" ")[0]}! `)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-[#1f7a4d] hover:bg-ok-bg"
                  aria-label={`Escribir a ${c.name} por WhatsApp`}
                >
                  <WhatsAppIcon className="h-5 w-5" />
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-between text-sm" aria-label="Páginas">
          {page > 1 ? <Link href={pageHref(page - 1)} className="btn btn-secondary btn-sm">← Anterior</Link> : <span />}
          <span className="text-muted">Página {page} de {pages}</span>
          {page < pages ? <Link href={pageHref(page + 1)} className="btn btn-secondary btn-sm">Siguiente →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
