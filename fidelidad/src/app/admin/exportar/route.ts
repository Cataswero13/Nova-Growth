import { businessStatus, isAppAdmin, STATUS_LABEL, type AdminOverview } from "@/lib/admin";
import { STATUS_TEXT } from "@/lib/billing";
import { getNiche } from "@/lib/niches";
import { createClient } from "@/lib/supabase/server";

/** Descarga de todos los negocios en CSV (abre directo en Excel o Google Sheets). */
export async function GET() {
  if (!(await isAppAdmin())) return new Response("No encontrado", { status: 404 });

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_overview");
  if (error || !data) return new Response("No se pudo generar el archivo.", { status: 500 });
  const overview = data as AdminOverview;
  const now = new Date(overview.generated_at).getTime();

  const header = [
    "Negocio", "Página", "Giro", "Estado", "Correo del dueño", "Fecha de registro", "Clientes",
    "Clientes nuevos (7 días)", "Sellos (7 días)", "Sellos (30 días)", "Sellos totales", "Premios canjeados",
    "Equipo", "Último sello", "Último acceso del dueño", "Recompensa", "Sellos para premio", "Reseñas Google",
    "Suscripción", "Fin de prueba", "Siguiente cobro",
  ];
  const rows = overview.businesses.map((b) => [
    b.name, `/n/${b.slug}`, getNiche(b.category, b.category_label).label, STATUS_LABEL[businessStatus(b, now)],
    b.owner_email, day(b.created_at), b.customers, b.customers_7d, b.stamps_7d, b.stamps_30d, b.stamps_total,
    b.redemptions, b.staff, day(b.last_stamp_at), day(b.owner_last_sign_in), b.reward_text, b.stamps_required,
    b.has_review ? "Sí" : "No",
    b.billing_exempt ? "Cortesía" : b.subscription_status ? STATUS_TEXT[b.subscription_status] : "Sin tarjeta",
    day(b.trial_ends_at), day(b.current_period_end),
  ]);

  // BOM para que Excel respete los acentos.
  const csv = "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="winkcard-negocios-${overview.generated_at.slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

function cell(v: string | number) {
  let s = String(v);
  // Evita que Excel interprete el texto como fórmula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
