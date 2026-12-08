import Link from "next/link";
import { SellitoLogo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <Link href="/" className="mb-8 self-center" aria-label="Sellito, inicio">
        <SellitoLogo />
      </Link>
      {children}
    </main>
  );
}
