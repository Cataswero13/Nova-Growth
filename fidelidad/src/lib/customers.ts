import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export type CustomerRow = {
  id: string;
  name: string;
  whatsapp: string;
  birthday: string | null;
  created_at: string;
  card: {
    public_id: string;
    code: string;
    stamps_count: number;
    total_stamps: number;
    total_redemptions: number;
    last_stamp_at: string | null;
  } | null;
};

const SELECT =
  "id, name, whatsapp, birthday, created_at, cards(public_id, code, stamps_count, total_stamps, total_redemptions, last_stamp_at)";

type RawRow = Omit<CustomerRow, "card"> & { cards: CustomerRow["card"] | CustomerRow["card"][] };

function normalize(rows: RawRow[]): CustomerRow[] {
  return rows.map(({ cards, ...rest }) => ({ ...rest, card: Array.isArray(cards) ? (cards[0] ?? null) : cards }));
}

/** Lista de clientes del negocio (RLS limita al negocio del dueño). */
export async function listCustomers(
  supabase: SupabaseClient,
  businessId: string,
  { search, from = 0, to = 99 }: { search?: string; from?: number; to?: number } = {},
) {
  let query = supabase
    .from("customers")
    .select(SELECT, { count: "exact" })
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .range(from, to);

  const q = search?.replace(/[^\p{L}\p{N} ]/gu, "").trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    query = digits.length >= 3 ? query.or(`name.ilike.%${q}%,whatsapp.ilike.%${digits}%`) : query.ilike("name", `%${q}%`);
  }

  const { data, error, count } = await query;
  if (error) throw new Error(error.message);
  return { rows: normalize((data ?? []) as unknown as RawRow[]), count: count ?? 0 };
}

/** Todos los clientes, en bloques de 1000 (para exportar). */
export async function listAllCustomers(supabase: SupabaseClient, businessId: string) {
  const all: CustomerRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { rows } = await listCustomers(supabase, businessId, { from, to: from + 999 });
    all.push(...rows);
    if (rows.length < 1000) break;
  }
  return all;
}
