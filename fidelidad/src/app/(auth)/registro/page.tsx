import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getOwnerContext } from "@/lib/auth";
import { signUp } from "../actions";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function SignUpPage() {
  const { user } = await getOwnerContext();
  if (user) redirect("/panel");
  return (
    <>
      <h1 className="text-2xl font-bold">Crea tu cuenta</h1>
      <p className="mb-6 mt-1 text-muted">En el siguiente paso configuras tu cafetería y tu tarjeta.</p>
      <AuthForm action={signUp} submitLabel="Crear cuenta" pendingLabel="Creando…" passwordAutoComplete="new-password" />
      <p className="mt-4 text-center text-xs leading-relaxed text-muted">
        Al crear tu cuenta aceptas los{" "}
        <Link href="/terminos" target="_blank" className="underline">Términos de uso</Link> y el{" "}
        <Link href="/privacidad" target="_blank" className="underline">Aviso de privacidad</Link>.
      </p>
      <p className="mt-6 text-center text-sm text-muted">
        ¿Ya tienes cuenta? <Link href="/entrar" className="font-semibold text-cafe underline">Entra aquí</Link>
      </p>
    </>
  );
}
