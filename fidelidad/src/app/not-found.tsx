import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-6 text-center">
      <p className="text-5xl">🔎</p>
      <h1 className="mt-4 text-2xl font-bold">No encontramos esta página</h1>
      <p className="mt-2 text-muted">Revisa el enlace o vuelve a escanear el código QR del local.</p>
      <Link href="/" className="btn btn-primary mt-6">Ir al inicio</Link>
    </main>
  );
}
