import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOwnerContext } from "@/lib/auth";
import { updatePassword } from "../actions";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Nueva contraseña" };

export default async function NewPasswordPage() {
  const { user } = await getOwnerContext();
  if (!user) redirect("/entrar?error=enlace");
  return (
    <>
      <h1 className="text-2xl font-bold">Nueva contraseña</h1>
      <p className="mb-6 mt-1 text-muted">{user.email}</p>
      <AuthForm
        action={updatePassword}
        fields={["password"]}
        submitLabel="Guardar contraseña"
        pendingLabel="Guardando…"
        passwordAutoComplete="new-password"
      />
    </>
  );
}
