import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getOwnerContext } from "@/lib/auth";
import { signIn } from "../actions";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Entrar" };

export default async function SignInPage({ searchParams }: PageProps<"/entrar">) {
  const { user } = await getOwnerContext();
  if (user) redirect("/panel");
  const { error } = await searchParams;

  return (
    <>
      <h1 className="text-2xl font-bold">Entrar al panel</h1>
      <p className="mb-6 mt-1 text-muted">Para dueños de negocio.</p>
      {error && <p className="mb-4 rounded-xl bg-bad-bg px-4 py-3 text-sm text-bad">El enlace no es válido o ya expiró.</p>}
      <AuthForm action={signIn} submitLabel="Entrar" pendingLabel="Entrando…" />
      <div className="mt-6 space-y-2 text-center text-sm">
        <p>
          <Link href="/recuperar" className="text-cafe underline">¿Olvidaste tu contraseña?</Link>
        </p>
        <p className="text-muted">
          ¿No tienes cuenta? <Link href="/registro" className="font-semibold text-cafe underline">Regístrate gratis</Link>
        </p>
        <p className="text-muted">
          ¿Eres barista? <Link href="/barista" className="text-cafe underline">Entra con tu PIN</Link>
        </p>
      </div>
    </>
  );
}
