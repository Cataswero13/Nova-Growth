import Link from "next/link";
import { BusinessLogo } from "@/components/BusinessLogo";
import { ExternalIcon } from "@/components/icons";
import { isAppAdmin } from "@/lib/admin";
import { requireBusiness } from "@/lib/auth";
import { PanelNav } from "./PanelNav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { business } = await requireBusiness();
  const admin = await isAppAdmin();

  return (
    <div className="min-h-dvh pb-24 md:pb-10">
      <header className="border-b border-line bg-white print:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={40} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold leading-tight">{business.name}</p>
            <p className="text-xs text-muted">Panel del dueño</p>
          </div>
          {admin && (
            <Link href="/admin" className="btn btn-secondary btn-sm">
              Admin
            </Link>
          )}
          <Link href={`/n/${business.slug}?nuevo=1`} target="_blank" className="btn btn-ghost btn-sm">
            Ver página <ExternalIcon className="h-4 w-4" />
          </Link>
        </div>
        <div className="mx-auto hidden max-w-3xl px-3 pb-2 md:block">
          <PanelNav />
        </div>
      </header>
      <div className="md:hidden">
        <PanelNav />
      </div>
      <main className="mx-auto max-w-3xl px-4 py-5">{children}</main>
    </div>
  );
}
