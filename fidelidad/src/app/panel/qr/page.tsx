import type { Metadata } from "next";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { QrCode } from "@/components/QrCode";
import { requireBusiness } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site";
import { QrDownloads } from "./QrDownloads";

export const metadata: Metadata = { title: "Tu QR" };

export default async function QrPage() {
  const { business } = await requireBusiness();
  const url = `${await getSiteUrl()}/n/${business.slug}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Tu código QR</h1>
        <p className="text-sm text-muted">
          Ponlo en el mostrador, las mesas o el empaque. Al escanearlo, tus clientes crean su tarjeta.
        </p>
      </div>

      <section className="panel space-y-4">
        <QrCode value={url} label={`QR de ${business.name}`} className="mx-auto aspect-square w-full max-w-xs" />
        <div className="flex items-center gap-2 rounded-xl bg-crema-2 p-2 pl-3">
          <code className="min-w-0 flex-1 truncate text-sm">{url}</code>
          <CopyButton text={url} />
        </div>
        <QrDownloads url={url} slug={business.slug} />
        <Link href="/panel/qr/imprimir" className="btn btn-secondary w-full">
          🖨️ Cartel listo para imprimir
        </Link>
      </section>
    </div>
  );
}
