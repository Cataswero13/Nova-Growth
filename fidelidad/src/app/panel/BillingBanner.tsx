"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TONES = {
  info: "border-amber-200 bg-amber-50 text-amber-900",
  warn: "border-amber-300 bg-amber-50 text-amber-900",
  danger: "border-red-200 bg-red-50 text-red-800",
};

export function BillingBanner({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  if (usePathname().startsWith("/panel/suscripcion")) return null;
  return (
    <Link href="/panel/suscripcion" className={`mb-4 block rounded-2xl border p-3 text-sm font-medium ${TONES[tone]}`}>
      {children}
    </Link>
  );
}
