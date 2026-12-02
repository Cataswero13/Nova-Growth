import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { BARISTA_COOKIE } from "@/lib/constants";
import { createAnonClient } from "@/lib/supabase/server";
import type { StaffSession } from "@/lib/types";

export async function getBaristaToken() {
  return (await cookies()).get(BARISTA_COOKIE)?.value ?? null;
}

/** Sesión del barista validada contra la base de datos (o null). */
export const getBaristaSession = cache(async (): Promise<StaffSession | null> => {
  const token = await getBaristaToken();
  if (!token) return null;
  const { data } = await createAnonClient().rpc("staff_session_info", { p_token: token });
  return (data as StaffSession | null) ?? null;
});
