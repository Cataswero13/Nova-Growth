import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "../actions";
import { AuthForm } from "../AuthForm";

export const metadata: Metadata = { title: "Recuperar contraseña" };

export default function ResetPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
      <p className="mb-6 mt-1 text-muted">Te enviaremos un enlace a tu correo.</p>
      <AuthForm action={requestPasswordReset} fields={["email"]} submitLabel="Enviar enlace" pendingLabel="Enviando…" />
      <p className="mt-6 text-center text-sm">
        <Link href="/entrar" className="text-cafe underline">Volver a entrar</Link>
      </p>
    </>
  );
}
