import Link from "next/link";
import { SellitoLogo } from "@/components/Logo";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-5 pb-16 pt-6">
      <Link href="/" className="inline-block" aria-label="Sellito, inicio">
        <SellitoLogo />
      </Link>
      <article className="mt-8 space-y-4 leading-relaxed text-ink [&_h1]:text-3xl [&_h1]:font-extrabold [&_h2]:pt-4 [&_h2]:text-lg [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1 [&_a]:font-semibold [&_a]:text-cafe [&_a]:underline">
        {children}
      </article>
    </main>
  );
}
