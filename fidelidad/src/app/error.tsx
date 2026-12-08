"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[60dvh] max-w-sm flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold">Algo salió mal</h1>
      <p className="mt-2 text-muted">Revisa tu conexión e intenta de nuevo.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">Reintentar</button>
    </main>
  );
}
