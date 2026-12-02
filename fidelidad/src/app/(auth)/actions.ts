"use server";

import { redirect } from "next/navigation";
import { getSiteUrl } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";
import { formError, type ActionState } from "@/lib/types";

function authError(message: string | undefined): string {
  if (!message) return "Algo salió mal. Intenta de nuevo.";
  if (/invalid login credentials/i.test(message)) return "Correo o contraseña incorrectos.";
  if (/email not confirmed/i.test(message)) return "Confirma tu correo: te enviamos un enlace al registrarte.";
  if (/already registered|already exists/i.test(message)) return "Ese correo ya tiene cuenta. Inicia sesión.";
  if (/password/i.test(message) && /(least|short|characters)/i.test(message))
    return "La contraseña debe tener al menos 8 caracteres.";
  if (/rate limit|too many/i.test(message)) return "Demasiados intentos. Espera unos minutos.";
  return message;
}

function readCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { email, password } = readCredentials(formData);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return formError(authError(error.message), formData);
  redirect("/panel");
}

export async function signUp(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { email, password } = readCredentials(formData);
  if (password.length < 8) return formError("La contraseña debe tener al menos 8 caracteres.", formData);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${await getSiteUrl()}/auth/confirm?next=/bienvenida` },
  });
  if (error) return formError(authError(error.message), formData);

  // Con confirmación de correo desactivada, ya hay sesión.
  if (data.session) redirect("/bienvenida");
  return { ok: true, message: `Te enviamos un correo a ${email}. Abre el enlace para activar tu cuenta.` };
}

export async function requestPasswordReset(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { email } = readCredentials(formData);
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getSiteUrl()}/auth/confirm?next=/nueva-contrasena`,
  });
  // Misma respuesta exista o no la cuenta.
  return { ok: true, message: "Si el correo tiene cuenta, te llegará un enlace para crear una nueva contraseña." };
}

export async function updatePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { password } = readCredentials(formData);
  if (password.length < 8) return { ok: false, message: "La contraseña debe tener al menos 8 caracteres." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, message: authError(error.message) };
  redirect("/panel");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar");
}
