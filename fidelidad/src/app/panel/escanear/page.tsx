import type { Metadata } from "next";
import { Scanner } from "@/app/barista/Scanner";
import { requireBusiness } from "@/lib/auth";
import { getNiche } from "@/lib/niches";

export const metadata: Metadata = { title: "Escanear tarjeta" };

export default async function OwnerScanPage() {
  const { business } = await requireBusiness();
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Escanear tarjeta</h1>
        <p className="text-sm text-muted">
          Como dueño puedes dar los sellos que quieras de una vez, sin esperar entre sellos y aunque la tarjeta ya esté
          completa.
        </p>
      </div>
      <Scanner
        key={business.id}
        slug={business.slug}
        ownerBusinessId={business.id}
        color={business.color}
        icon={getNiche(business.category, business.category_label).icon}
        baristaLoginUrl="/entrar"
      />
    </div>
  );
}
