import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BusinessLogo } from "@/components/BusinessLogo";
import { QrCode } from "@/components/QrCode";
import { StampGrid } from "@/components/StampGrid";
import { cleanMidRewards, nextReward, pendingMidRewards } from "@/lib/rewards";
import { GiftIcon, WalletIcon } from "@/components/icons";
import { readableTextOn } from "@/lib/color";
import { formatDate } from "@/lib/format";
import { getNiche } from "@/lib/niches";
import { getEnabledWalletProviders } from "@/lib/integrations/wallet";
import { getSiteUrl } from "@/lib/site";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicCard } from "@/lib/types";
import { CardLive } from "./CardLive";
import { IosSaveHint } from "./IosSaveHint";
import { ReviewPrompt } from "./ReviewPrompt";

const getCard = cache(async (id: string) => {
  const { data } = await createAnonClient().rpc("get_card", { p_public_id: id });
  return (data as PublicCard | null) ?? null;
});

export async function generateMetadata({ params }: PageProps<"/t/[id]">): Promise<Metadata> {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) return { title: "Tarjeta no encontrada", robots: { index: false, follow: false } };
  return {
    title: `Mi tarjeta · ${card.business.name}`,
    robots: { index: false, follow: false },
    // Al agregarla a la pantalla de inicio se ve con el logo y nombre del negocio.
    manifest: `/t/${id}/manifest.webmanifest`,
    icons: { apple: `/t/${id}/icono?s=180` },
    appleWebApp: { capable: true, title: card.business.name },
  };
}

export default async function CardPage({ params, searchParams }: PageProps<"/t/[id]">) {
  const { id } = await params;
  const { nueva, recuperada } = await searchParams;
  const card = await getCard(id);
  if (!card) notFound();

  const { business } = card;
  const onColor = readableTextOn(business.color);
  const required = business.stamps_required;
  const isFull = card.stamps_count >= required;
  const mids = cleanMidRewards(business.mid_rewards, required);
  const next = nextReward(card.stamps_count, required, mids, business.reward_text);
  const readyMids = pendingMidRewards(card.stamps_count, mids, card.mid_redeemed);
  const niche = getNiche(business.category, business.category_label);
  const cardUrl = `${await getSiteUrl()}/t/${card.public_id}`;
  // Google Wallet no existe en iPhone y Apple Wallet no existe en Android: solo mostramos el que sirve.
  const ua = (await headers()).get("user-agent") ?? "";
  const isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua);
  const wallets = getEnabledWalletProviders().filter((w) => (w.id === "google" ? !isApple : isApple));

  return (
    <main className="mx-auto min-h-dvh max-w-md pb-10">
      <CardLive
        slug={business.slug}
        publicId={card.public_id}
        stamps={card.stamps_count}
        redemptions={card.total_redemptions}
        required={required}
        color={business.color}
        textColor={onColor}
        emoji={niche.emoji}
        mids={mids}
      />

      <section className="px-4 pt-5">
        {nueva && (
          <p className="mb-4 rounded-2xl bg-ok-bg px-4 py-3 text-sm text-ok">
            ¡Listo, {card.first_name}! Esta es tu tarjeta. Guarda esta página (agrégala a tu pantalla de inicio) o vuelve a
            escanear el QR del local.
          </p>
        )}
        <IosSaveHint color={business.color} textColor={onColor} />
        {recuperada && (
          <p className="mb-4 rounded-2xl bg-ok-bg px-4 py-3 text-sm text-ok">
            Encontramos tu tarjeta, {card.first_name}. ¡Tus sellos siguen aquí!
          </p>
        )}

        {/* Tarjeta */}
        <div className="overflow-hidden rounded-3xl shadow-lg" style={{ background: business.color, color: onColor }}>
          <div className="flex items-center gap-3 px-5 pt-5">
            <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={52} />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold leading-tight">{business.name}</p>
              <p className="text-sm opacity-85">Tarjeta de {card.first_name}</p>
            </div>
          </div>

          <div className="mx-4 my-5 rounded-2xl bg-white p-4 text-ink">
            <StampGrid
              filled={card.stamps_count}
              total={required}
              color={business.color}
              highlightLast
              icon={niche.icon}
              giftsAt={mids.map((m) => m.at)}
            />
            <p className="mt-4 text-center text-2xl font-bold">
              {Math.min(card.stamps_count, required)} <span className="text-base font-medium text-muted">de {required} sellos</span>
            </p>
            <p className="mt-1 text-center text-sm text-muted">
              {isFull ? (
                <span className="font-semibold text-ok">¡Completaste tu tarjeta!</span>
              ) : (
                <>
                  Te {next.missing === 1 ? "falta" : "faltan"} <strong className="text-ink">{next.missing}</strong> para{" "}
                  <strong className="text-ink">{next.text}</strong>
                </>
              )}
            </p>
          </div>
        </div>

        {mids.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {mids.map((m) => (
              <li key={m.at} className="flex items-center gap-2">
                <span style={{ color: business.color }}><GiftIcon className="h-4 w-4 shrink-0" /></span>
                <span>
                  Sello {m.at}: <strong className="text-ink">{m.text}</strong>
                  {(card.mid_redeemed ?? []).includes(m.at) && " · ya canjeado"}
                </span>
              </li>
            ))}
            <li className="flex items-center gap-2">
              <span style={{ color: business.color }}><GiftIcon className="h-4 w-4 shrink-0" /></span>
              <span>
                Sello {required}: <strong className="text-ink">{business.reward_text}</strong>
              </span>
            </li>
          </ul>
        )}

        {readyMids.map((m) => (
          <div key={m.at} className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-dashed p-4" style={{ borderColor: business.color }}>
            <GiftIcon className="h-8 w-8 shrink-0" />
            <p className="text-sm">
              <strong className="block text-base">Tu regalo del sello {m.at} está listo: {m.text}</strong>
              Muestra este código a quien te atiende para canjearlo. Tus sellos siguen sumando.
            </p>
          </div>
        ))}

        {isFull && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-dashed p-4" style={{ borderColor: business.color }}>
            <GiftIcon className="h-8 w-8 shrink-0" />
            <p className="text-sm">
              <strong className="block text-base">Tu recompensa está lista: {business.reward_text}</strong>
              Muestra este código a quien te atiende para canjearla.
            </p>
          </div>
        )}

        {/* QR para quien da los sellos */}
        <div className="panel mt-4 text-center">
          <p className="text-sm font-medium text-muted">Muestra este código al pedir</p>
          <QrCode value={cardUrl} label="Código QR de tu tarjeta" className="mx-auto mt-3 aspect-square w-full max-w-[240px]" />
          <p className="mt-3 text-xs text-muted">Si no se puede escanear, dicta este código:</p>
          <p className="font-mono text-2xl font-bold tracking-[0.3em]">{card.code}</p>
        </div>

        {business.review_url && (card.stamps_count >= 3 || card.total_redemptions > 0) && (
          <ReviewPrompt
            slug={business.slug}
            url={business.review_url}
            businessName={business.name}
            color={business.color}
            textColor={onColor}
          />
        )}

        {wallets.length > 0 && (
          <div className="mt-4 grid gap-2">
            {wallets.map((w) => (
              <a
                key={w.id}
                href={`/api/wallet/${w.id}/${card.public_id}`}
                className="btn w-full gap-2 rounded-full bg-black text-white hover:bg-neutral-800"
              >
                <WalletIcon className="h-5 w-5" />
                {w.label}
              </a>
            ))}
          </div>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-3 text-center text-sm">
          <div className="panel p-3">
            <dt className="text-muted">Recompensas canjeadas</dt>
            <dd className="text-xl font-bold">{card.total_redemptions}</dd>
          </div>
          <div className="panel p-3">
            <dt className="text-muted">Último sello</dt>
            <dd className="text-base font-semibold">{formatDate(card.last_stamp_at)}</dd>
          </div>
        </dl>

        <p className="mt-6 text-center text-xs text-muted">
          Máximo 1 sello por visita (cada 60 minutos).{" "}
          <Link href={`/n/${business.slug}?nuevo=1`} className="underline">
            Registrar a otra persona
          </Link>
        </p>
        <p className="mt-3 text-center text-xs text-muted">
          <Link href="/privacidad" className="underline">Aviso de privacidad</Link> · Tarjeta creada con WinkCard
        </p>
      </section>
    </main>
  );
}
