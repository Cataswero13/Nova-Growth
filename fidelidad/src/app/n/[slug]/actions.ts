"use server";

import { errorMessage } from "@/lib/errors";
import { clientIp } from "@/lib/client-ip";
import { createServerOnlyClient } from "@/lib/supabase/server";
import { formError, type ActionState } from "@/lib/types";

export async function registerCustomer(slug: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const country = String(formData.get("country") ?? "52");
  const whatsapp = String(formData.get("whatsapp") ?? "");
  const birthday = String(formData.get("birthday") ?? "").trim();

  if (!name) return formError("Escribe tu nombre.", formData);
  if (whatsapp.replace(/\D/g, "").length < 7) return formError(errorMessage("whatsapp_invalido"), formData);
  if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) return formError(errorMessage("cumple_invalido"), formData);

  const { data, error } = await createServerOnlyClient().rpc("register_customer", {
    p_slug: slug,
    p_name: name,
    p_country_code: country,
    p_whatsapp: whatsapp,
    p_birthday: birthday || null,
    p_ip: await clientIp(),
  });

  if (error || !data?.ok) return formError(errorMessage(data?.error), formData);

  // Abrimos la tarjeta con una carga completa (no redirect interno): Safari en iPhone solo lee el manifest al
  // cargar la página, y al venir del registro guardaba en "Agregar a inicio" el de la página anterior, que abría
  // el panel de dueños. Tampoco guardamos aquí la cookie de la tarjeta (eso refrescaba esta página y su redirect
  // volvía a ser interno); la guarda la propia tarjeta al abrirse (CardLive).
  return {
    ok: true,
    message: "¡Listo! Abriendo tu tarjeta…",
    redirectTo: `/t/${data.public_id}${data.existing ? "?recuperada=1" : "?nueva=1"}`,
  };
}
