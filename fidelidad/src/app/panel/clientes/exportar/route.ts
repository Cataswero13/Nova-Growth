import { getOwnerContext } from "@/lib/auth";
import { listAllCustomers } from "@/lib/customers";
import { getSiteUrl } from "@/lib/site";

/** Evita que Excel interprete una celda como fórmula (inyección CSV). */
function cell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function localDateTime(iso: string | null | undefined, timeZone: string) {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

export async function GET() {
  const { supabase, user, business } = await getOwnerContext();
  if (!user || !business) return new Response("No autorizado", { status: 401 });

  const site = await getSiteUrl();
  const rows = await listAllCustomers(supabase, business.id);
  const header = [
    "Nombre",
    "WhatsApp (con lada)",
    "Cumpleaños",
    "Registro",
    "Sellos actuales",
    "Sellos para recompensa",
    "Visitas totales",
    "Recompensas canjeadas",
    "Última visita",
    "Código",
    "Enlace de la tarjeta",
    "Abrir WhatsApp",
  ];
  const lines = rows.map((r) =>
    [
      r.name,
      r.whatsapp,
      r.birthday ?? "",
      localDateTime(r.created_at, business.timezone),
      r.card?.stamps_count ?? 0,
      business.stamps_required,
      r.card?.total_stamps ?? 0,
      r.card?.total_redemptions ?? 0,
      localDateTime(r.card?.last_stamp_at, business.timezone),
      r.card?.code ?? "",
      r.card ? `${site}/t/${r.card.public_id}` : "",
      `https://wa.me/${r.whatsapp}`,
    ]
      .map(cell)
      .join(","),
  );

  // BOM para que Excel abra bien los acentos.
  const csv = "﻿" + [header.join(","), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clientes-${business.slug}-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
