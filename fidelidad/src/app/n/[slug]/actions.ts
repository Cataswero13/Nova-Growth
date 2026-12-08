"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CARD_COOKIE_MAX_AGE, cardCookieName } from "@/lib/constants";
import { errorMessage } from "@/lib/errors";
import { createAnonClient } from "@/lib/supabase/server";
import { formError, type ActionState } from "@/lib/types";

export async function registerCustomer(slug: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const country = String(formData.get("country") ?? "52");
  const whatsapp = String(formData.get("whatsapp") ?? "");
  const birthday = String(formData.get("birthday") ?? "").trim();

  if (!name) return formError("Escribe tu nombre.", formData);
  if (whatsapp.replace(/\D/g, "").length < 7) return formError(errorMessage("whatsapp_invalido"), formData);
  if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return formError(errorMessage("cumple_invalido"), formData);

  const { data, error } = await createAnonClient().rpc("register_customer", {
    p_slug: slug,
    p_name: name,
    p_country_code: country,
    p_whatsapp: whatsapp,
    p_birthday: birthday || null,
  });

  if (error || !data?.ok) return formError(errorMessage(data?.error), formData);

  (await cookies()).set(cardCookieName(slug), data.public_id, {
    maxAge: CARD_COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  redirect(`/t/${data.public_id}${data.existing ? "?recuperada=1" : "?nueva=1"}`);
}
