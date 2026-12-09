import type { Metadata } from "next";
import { BusinessLogo } from "@/components/BusinessLogo";
import { QrCode } from "@/components/QrCode";
import { StampGrid } from "@/components/StampGrid";
import { getNiche } from "@/lib/niches";
import { requireBusiness } from "@/lib/auth";
import { readableTextOn } from "@/lib/color";
import { getSiteUrl } from "@/lib/site";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = { title: "Cartel para imprimir" };

export default async function PrintPosterPage() {
  const { business } = await requireBusiness();
  const url = `${await getSiteUrl()}/n/${business.slug}`;
  const onColor = readableTextOn(business.color);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted print:hidden">Tamaño carta o A4. Activa “gráficos de fondo” al imprimir para conservar el color.</p>
      <article
        className="mx-auto max-w-[540px] overflow-hidden rounded-3xl border border-line bg-white text-center shadow-md print:max-w-none print:rounded-none print:border-0 print:shadow-none"
        style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
      >
        <div className="px-8 py-8" style={{ background: business.color, color: onColor }}>
          <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={96} className="mx-auto" />
          <h1 className="mt-4 text-3xl font-extrabold">{business.name}</h1>
          <p className="mt-2 text-xl">
            Junta {business.stamps_required} sellos y llévate <strong>{business.reward_text}</strong>
          </p>
        </div>
        <div className="space-y-5 px-8 py-8">
          <p className="text-2xl font-bold">📱 Escanea y obtén tu tarjeta</p>
          <QrCode value={url} label={`QR de ${business.name}`} className="mx-auto aspect-square w-72" />
          <div className="mx-auto max-w-[260px]">
            <StampGrid
              filled={0}
              total={business.stamps_required}
              color={business.color}
              size="sm"
              icon={getNiche(business.category, business.category_label).icon}
            />
          </div>
          <p className="text-muted">Sin apps ni contraseñas · Gratis</p>
          <p className="break-all text-xs text-muted">{url}</p>
        </div>
      </article>
      <div className="mx-auto max-w-[540px]">
        <PrintButton />
      </div>
    </div>
  );
}
