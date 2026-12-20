"use client";
import { Logo } from "@/components/marca/Logo";

export default function ErrorNegocio({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <Logo className="mx-auto w-36 text-tinta" />
        <h1 className="titulo mt-10 text-[40px] text-tinta">Algo se nos derramó</h1>
        <p className="mt-2 text-[16px] text-tinta-2">No es tu culpa. Intenta de nuevo en un momento.</p>
        <button onClick={reset} className="mt-8 inline-flex min-h-14 items-center rounded-full bg-acento px-8 font-medium text-sobre-acento">
          Intentar de nuevo
        </button>
      </div>
    </main>
  );
}
