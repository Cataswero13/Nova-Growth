import Link from "next/link";
import type { ReactNode } from "react";
import Logo from "./ui/Logo";
import Footer from "./Footer";

export default function LegalLayout({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <header className="border-b border-white/10 bg-night">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5">
          <Link href="/" aria-label="Volver al inicio">
            <Logo />
          </Link>
          <Link href="/" className="text-sm text-white/70 hover:text-gold-light">
            ← Volver
          </Link>
        </div>
      </header>
      <main className="bg-mist text-navy">
        <article className="mx-auto max-w-3xl px-5 py-16 sm:py-24 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_li]:mt-2 [&_p]:mt-4 [&_p]:leading-relaxed [&_p]:text-slate-ng [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:text-slate-ng">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">{title}</h1>
          <p className="!mt-3 text-sm">Última actualización: {updated}</p>
          <div className="mt-6 rounded-2xl border border-gold-dark/30 bg-white p-4 text-sm text-gold-dark">
            Versión base para revisión. Te recomendamos validarla con un abogado antes de publicarla.
          </div>
          {children}
        </article>
      </main>
      <Footer />
    </>
  );
}
