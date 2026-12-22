"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getOwnerContext, isSameBusiness, requireBusiness, SWITCHED_BUSINESS_MESSAGE } from "@/lib/auth";
import { isHexColor } from "@/lib/color";
import { ACTIVE_BUSINESS_COOKIE, COUNTRY_CODES, MAX_BUSINESSES_PER_OWNER, TIMEZONES } from "@/lib/constants";
import { SUPABASE_URL } from "@/lib/env";
import { errorMessage } from "@/lib/errors";
import { updateGoogleWalletBusiness } from "@/lib/integrations/wallet/google";
import { defaultWinback, getNiche, isNicheKey } from "@/lib/niches";
import { notifyNewBusiness } from "@/lib/integrations/email/aviso";
import { getSiteUrl } from "@/lib/site";
import { isValidSlug, slugify } from "@/lib/slug";
import { formError, MAX_MID_REWARDS, type ActionState, type MidReward } from "@/lib/types";

type BusinessResult = { ok: boolean; message?: string; id?: string };

function parseBusiness(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const color = String(formData.get("color") ?? "").toLowerCase();
  const stamps = Number(formData.get("stamps_required"));
  const reward = String(formData.get("reward_text") ?? "").trim();
  const timezone = String(formData.get("timezone") ?? "America/Mexico_City");
  const country = String(formData.get("country_code") ?? "52");
  const category = String(formData.get("category") ?? "cafeteria");
  const customLabel = String(formData.get("category_label") ?? "").trim().replace(/\s+/g, " ");
  let midRaw: unknown = [];
  try {
    midRaw = JSON.parse(String(formData.get("mid_rewards") ?? "[]"));
  } catch {
    return { error: "No se pudieron leer los regalos a mitad de la tarjeta." };
  }

  if (name.length < 2 || name.length > 80) return { error: "El nombre debe tener entre 2 y 80 caracteres." };
  if (!isValidSlug(slug)) return { error: "La dirección debe tener de 3 a 40 letras, números o guiones." };
  if (!isHexColor(color)) return { error: "Elige un color válido." };
  if (!Number.isInteger(stamps) || stamps < 3 || stamps > 20) return { error: "Los sellos deben ser entre 3 y 20." };
  if (reward.length < 2 || reward.length > 120) return { error: "Describe la recompensa (2 a 120 caracteres)." };
  if (!TIMEZONES.some((t) => t.value === timezone)) return { error: "Zona horaria no válida." };
  if (!COUNTRY_CODES.some((c) => c.code === country)) return { error: "Código de país no válido." };
  if (!isNicheKey(category)) return { error: "Elige el giro de tu negocio." };
  if (category === "otro" && (customLabel.length < 2 || customLabel.length > 40))
    return { error: "Escribe a qué se dedica tu negocio (2 a 40 caracteres)." };
  const mids = parseMidRewards(midRaw, stamps);
  if ("error" in mids) return { error: mids.error };

  return {
    values: {
      name,
      slug,
      color,
      stamps_required: stamps,
      reward_text: reward,
      mid_rewards: mids.value,
      timezone,
      country_code: country,
      category,
      category_label: category === "otro" ? customLabel : null,
    },
  };
}

/** Regalos a mitad de la tarjeta: sello entre 1 y el penúltimo, sin repetir, máximo 3. */
function parseMidRewards(raw: unknown, stamps: number): { value: MidReward[] } | { error: string } {
  if (!Array.isArray(raw)) return { error: "Regalos a mitad de la tarjeta no válidos." };
  const list = raw
    .map((r) => ({ at: Number(r?.at), text: String(r?.text ?? "").trim().replace(/\s+/g, " ") }))
    .filter((r) => r.text);
  if (list.length > MAX_MID_REWARDS) return { error: `Puedes poner hasta ${MAX_MID_REWARDS} regalos a mitad de la tarjeta.` };
  for (const r of list) {
    if (!Number.isInteger(r.at) || r.at < 1 || r.at >= stamps)
      return { error: `Cada regalo a mitad debe ir entre el sello 1 y el ${stamps - 1}.` };
    if (r.text.length < 2 || r.text.length > 80) return { error: "Describe cada regalo a mitad (2 a 80 caracteres)." };
  }
  if (new Set(list.map((r) => r.at)).size !== list.length) return { error: "Hay dos regalos en el mismo sello." };
  return { value: list.sort((a, b) => a.at - b.at) };
}

function dbError(code: string | undefined, message: string | undefined) {
  if (code === "23505") return "Esa dirección ya la usa otro negocio. Prueba con otra.";
  return message ?? "No se pudo guardar.";
}

/** Deja abierto en el panel este negocio (el dueño puede tener varios). */
async function setActiveBusiness(id: string) {
  (await cookies()).set(ACTIVE_BUSINESS_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });
}

/** Cambia el negocio abierto en el panel. Solo acepta negocios del propio dueño. */
export async function switchBusiness(businessId: string) {
  const { user, businesses } = await getOwnerContext();
  if (!user) redirect("/entrar");
  if (businesses.some((b) => b.id === businessId)) await setActiveBusiness(businessId);
  revalidatePath("/panel", "layout");
  redirect("/panel");
}

/** Crea un negocio: el primero (en /bienvenida) o uno más de la misma cuenta. Queda abierto en el panel. */
export async function createBusiness(formData: FormData): Promise<BusinessResult> {
  const { supabase, user, businesses } = await getOwnerContext();
  if (!user) return { ok: false, message: "Tu sesión expiró. Vuelve a entrar." };
  if (businesses.length >= MAX_BUSINESSES_PER_OWNER)
    return { ok: false, message: `Puedes tener hasta ${MAX_BUSINESSES_PER_OWNER} negocios por cuenta.` };

  const parsed = parseBusiness(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error };

  const { data, error } = await supabase
    .from("businesses")
    .insert({
      ...parsed.values,
      owner_id: user.id,
      winback_message: defaultWinback(getNiche(parsed.values.category).emoji),
    })
    .select("id")
    .single();
  if (error) return { ok: false, message: dbError(error.code, error.message) };
  await setActiveBusiness(data.id);

  const siteUrl = await getSiteUrl();
  after(() =>
    notifyNewBusiness({
      name: parsed.values.name,
      slug: parsed.values.slug,
      nicheLabel: getNiche(parsed.values.category, parsed.values.category_label).label,
      reward: parsed.values.reward_text,
      ownerEmail: user.email,
      siteUrl,
    }),
  );
  revalidatePath("/panel", "layout");
  return { ok: true, id: data.id };
}

export async function updateBusiness(formData: FormData): Promise<BusinessResult> {
  const { supabase, business } = await requireBusiness();
  if (!isSameBusiness(business, formData.get("business_id"))) return { ok: false, message: SWITCHED_BUSINESS_MESSAGE };
  const parsed = parseBusiness(formData);
  if ("error" in parsed) return { ok: false, message: parsed.error };

  // Si el mensaje de WhatsApp sigue siendo el predeterminado, cambia su emoji al del nuevo giro.
  const oldDefault = defaultWinback(getNiche(business.category).emoji);
  const winback =
    business.winback_message === oldDefault
      ? { winback_message: defaultWinback(getNiche(parsed.values.category).emoji) }
      : {};

  const { error } = await supabase
    .from("businesses")
    .update({ ...parsed.values, ...winback })
    .eq("id", business.id);
  if (error) return { ok: false, message: dbError(error.code, error.message) };

  const siteUrl = await getSiteUrl();
  after(() => updateGoogleWalletBusiness({ ...business, ...parsed.values }, siteUrl));
  revalidatePath("/panel", "layout");
  return { ok: true, id: business.id, message: "Cambios guardados." };
}

/** Guarda la URL del logo ya subido a Storage (desde el navegador). */
export async function setBusinessLogo(businessId: string, url: string | null): Promise<BusinessResult> {
  const { supabase, business } = await requireBusiness();
  if (!isSameBusiness(business, businessId)) return { ok: false, message: SWITCHED_BUSINESS_MESSAGE };
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/logos/${business.id}/`;
  if (url !== null && !url.startsWith(prefix)) return { ok: false, message: "Logo no válido." };

  const { error } = await supabase.from("businesses").update({ logo_url: url }).eq("id", business.id);
  if (error) return { ok: false, message: error.message };
  const siteUrl = await getSiteUrl();
  after(() => updateGoogleWalletBusiness({ ...business, logo_url: url }, siteUrl));
  revalidatePath("/panel", "layout");
  return { ok: true };
}

export async function saveWinbackMessage(businessId: string, text: string): Promise<ActionState> {
  const { supabase, business } = await requireBusiness();
  if (!isSameBusiness(business, businessId)) return { ok: false, message: SWITCHED_BUSINESS_MESSAGE };
  const message = text.trim().slice(0, 600);
  if (!message) return { ok: false, message: "El mensaje no puede estar vacío." };
  const { error } = await supabase.from("businesses").update({ winback_message: message }).eq("id", business.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/panel/riesgo");
  return { ok: true, message: "Mensaje guardado como predeterminado." };
}

/** Enlace de reseñas de Google. Solo se aceptan enlaces de Google (g.page, maps, search). */
export async function saveReviewUrl(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, business } = await requireBusiness();
  if (!isSameBusiness(business, formData.get("business_id"))) return formError(SWITCHED_BUSINESS_MESSAGE, formData);
  const raw = String(formData.get("review_url") ?? "").trim();
  let url: string | null = null;
  if (raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
      const host = u.hostname.replace(/^www\./, "");
      const isGoogle =
        host === "g.page" || host === "goo.gl" || host === "maps.app.goo.gl" || /^(google\.[a-z.]+|maps\.google\.[a-z.]+|search\.google\.com)$/.test(host);
      if (!isGoogle) return formError("Pega el enlace que te da Google (empieza con g.page, maps.app.goo.gl o google.com).", formData);
      u.protocol = "https:";
      url = u.toString();
    } catch {
      return formError("Ese enlace no es válido.", formData);
    }
    if (url.length > 300) return formError("El enlace es demasiado largo.", formData);
  }
  const { error } = await supabase.from("businesses").update({ review_url: url }).eq("id", business.id);
  if (error) return formError(error.message, formData);
  revalidatePath("/panel/ajustes");
  return {
    ok: true,
    message: url ? "Listo: tus clientes verán la invitación a partir de su 3er sello." : "Ya no se pedirán reseñas.",
  };
}

// ---------------------------------------------------------------- Equipo

export async function createStaff(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, business } = await requireBusiness();
  if (!isSameBusiness(business, formData.get("business_id"))) return formError(SWITCHED_BUSINESS_MESSAGE, formData);
  const name = String(formData.get("name") ?? "").trim();
  const pin = String(formData.get("pin") ?? "").trim();
  const { data, error } = await supabase.rpc("create_staff", { p_business_id: business.id, p_name: name, p_pin: pin });
  if (error || !data?.ok) return formError(errorMessage(data?.error), formData);
  revalidatePath("/panel/equipo");
  return { ok: true, message: `${name} ya puede entrar con su PIN.` };
}

export async function setStaffPin(staffId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireBusiness();
  const pin = String(formData.get("pin") ?? "").trim();
  const { data, error } = await supabase.rpc("set_staff_pin", { p_staff_id: staffId, p_pin: pin });
  if (error || !data?.ok) return { ok: false, message: errorMessage(data?.error) };
  return { ok: true, message: "PIN actualizado. Se cerraron sus sesiones abiertas." };
}

export async function setStaffActive(staffId: string, active: boolean) {
  const { supabase } = await requireBusiness();
  await supabase.from("staff").update({ active }).eq("id", staffId);
  revalidatePath("/panel/equipo");
}

export async function deleteStaff(staffId: string) {
  const { supabase } = await requireBusiness();
  // El historial conserva el nombre del empleado (stamps.staff_name).
  await supabase.from("staff").delete().eq("id", staffId);
  revalidatePath("/panel/equipo");
}
