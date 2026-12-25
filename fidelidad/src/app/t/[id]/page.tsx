import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BusinessLogo } from "@/components/BusinessLogo";
import { QrCode } from "@/components/QrCode";
import { cleanMidRewards, nextReward, pendingMidRewards } from "@/lib/rewards";
import { CheckIcon, GiftIcon, WalletIcon } from "@/components/icons";
import { readableTextOn } from "@/lib/color";
import { formatDate } from "@/lib/format";
import { getNiche } from "@/lib/niches";
import { getEnabledWalletProviders } from "@/lib/integrations/wallet";
import { getSiteUrl } from "@/lib/site";
import { createAnonClient } from "@/lib/supabase/server";
import type { MidReward, PublicCard } from "@/lib/types";
import { CardLive } from "./CardLive";
import { CodeSheet } from "./CodeSheet";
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

/** Anillo de progreso de la tarjeta (sellos de la vuelta actual). */
function ProgressRing({ value, total }: { value: number; total: number }) {
  const r = 41;
  const len = 2 * Math.PI * r;
  const shown = Math.min(value, total);
  return (
    <svg viewBox="0 0 96 96" className="h-24 w-24 shrink-0" role="img" aria-label={`${shown} de ${total} sellos`}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={9} />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - shown / total)}
        transform="rotate(-90 48 48)"
      />
      <text x="48" y="55" textAnchor="middle" fill="currentColor" fontSize={total >= 10 ? 22 : 26} fontWeight={800}>
        {shown}/{total}
      </text>
    </svg>
  );
}

type Step = { at: number; text: string; state: "canjeado" | "listo" | "falta"; missing: number };

/** Escalera de premios: regalos intermedios y el final, con su estado en esta vuelta. */
function rewardSteps(count: number, required: number, mids: MidReward[], redeemed: number[], finalText: string): Step[] {
  const steps = [...mids, { at: required, text: finalText }];
  return steps.map((m) => ({
    ...m,
    missing: Math.max(0, m.at - count),
    state: m.at < required && redeemed.includes(m.at) ? "canjeado" : count >= m.at ? "listo" : "falta",
  }));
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
  const steps = rewardSteps(card.stamps_count, required, mids, card.mid_redeemed ?? [], business.reward_text);
  const shown = Math.min(card.stamps_count, required);
  const giftAt = new Set(steps.map((st) => st.at));
  const niche = getNiche(business.category, business.category_label);
  const cardUrl = `${await getSiteUrl()}/t/${card.public_id}`;
  // Google Wallet no existe en iPhone y Apple Wallet no existe en Android: solo mostramos el que sirve.
  const ua = (await headers()).get("user-agent") ?? "";
  const isApple = /iPhone|iPad|iPod|Macintosh/i.test(ua);
  const wallets = getEnabledWalletProviders().filter((w) => (w.id === "google" ? !isApple : isApple));

  return (
    <main className="mx-auto min-h-dvh max-w-md pb-32">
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

        <header className="mb-4 flex items-center gap-3">
          <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={44} />
          <div className="min-w-0">
            <p className="truncate font-bold leading-tight">{business.name}</p>
            <p className="text-sm text-muted">Hola, {card.first_name} 👋</p>
          </div>
        </header>

        {/* Tarjeta tipo cartera */}
        <div
          className="tarjeta-cartera relative overflow-hidden rounded-[26px] p-5 shadow-[0_18px_40px_rgba(31,21,16,0.28)]"
          style={{
            background: business.color,
            backgroundImage: `radial-gradient(120% 90% at 100% 0%, rgba(255,255,255,0.18), transparent 55%), linear-gradient(150deg, ${business.color}, color-mix(in srgb, ${business.color} 72%, #000))`,
            color: onColor,
          }}
        >
          <div className="flex items-center justify-between text-[13px] font-medium tracking-wide opacity-85">
            <span>TARJETA DE LEALTAD</span>
            <span className="font-mono">{card.code}</span>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing value={card.stamps_count} total={required} />
            <div className="min-w-0">
              {isFull ? (
                <>
                  <p className="text-2xl font-extrabold leading-tight">¡Tarjeta completa!</p>
                  <p className="mt-1 text-[15px] opacity-85">Ya puedes pedir: {business.reward_text}</p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-extrabold leading-tight">
                    ¡Te {next.missing === 1 ? "falta 1 sello" : `faltan ${next.missing} sellos`}!
                  </p>
                  <p className="mt-1 text-[15px] opacity-85">para {next.text}</p>
                </>
              )}
            </div>
          </div>
          <div className="mt-5 flex gap-1.5" aria-hidden>
            {Array.from({ length: required }, (_, i) => {
              const filled = i < shown;
              const gift = giftAt.has(i + 1);
              return (
                <i
                  key={i}
                  className={`h-2 flex-1 rounded-full ${filled && i === shown - 1 ? "sello-nuevo" : ""}`}
                  style={{
                    background: filled ? "currentColor" : gift ? "rgba(242,184,75,0.55)" : "currentColor",
                    opacity: filled || gift ? 1 : 0.22,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-2.5 flex justify-between text-xs opacity-80">
            <span>Último sello: {card.last_stamp_at ? formatDate(card.last_stamp_at) : "todavía no"}</span>
            <span>
              {card.total_redemptions} {card.total_redemptions === 1 ? "premio ganado" : "premios ganados"}
            </span>
          </div>
        </div>

        {/* Premios listos para pedir */}
        {[...readyMids.map((m) => ({ key: `m${m.at}`, title: `Tu regalo del sello ${m.at} está listo`, text: m.text, extra: "Tus sellos siguen sumando." })),
          ...(isFull ? [{ key: "final", title: "Tu recompensa está lista", text: business.reward_text, extra: "" }] : [])].map((r) => (
          <div key={r.key} className="mt-4 flex items-center gap-3 rounded-2xl bg-[#fff4df] p-4 text-ink ring-1 ring-[#f2b84b]/60">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#f2b84b] text-ink">
              <GiftIcon className="h-6 w-6" />
            </span>
            <p className="text-sm">
              <strong className="block text-base">
                {r.title}: {r.text}
              </strong>
              Toca «Mostrar mi código» y enséñalo para canjearlo. {r.extra}
            </p>
          </div>
        ))}

        {/* Escalera de premios */}
        <h2 className="mb-2 mt-6 text-[13px] font-bold uppercase tracking-wider text-muted">Tus premios</h2>
        <ol className="panel divide-y divide-line px-4 py-1">
          {steps.map((st) => (
            <li key={st.at} className="flex items-center gap-3 py-3">
              <span
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${
                  st.state === "canjeado" ? "bg-ok-bg text-ok" : st.state === "listo" ? "bg-[#f2b84b] text-ink" : "bg-crema-2 text-muted"
                }`}
              >
                {st.at}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{st.text}</p>
                <p className="text-[13px] text-muted">
                  {st.state === "canjeado"
                    ? "Ya lo canjeaste en esta tarjeta"
                    : st.state === "listo"
                      ? "¡Listo para pedir!"
                      : `Te ${st.missing === 1 ? "falta 1 sello" : `faltan ${st.missing} sellos`}`}
                </p>
              </div>
              {st.state === "canjeado" ? (
                <span className="flex items-center gap-1 rounded-full bg-ok-bg px-2.5 py-1 text-xs font-bold text-ok">
                  <CheckIcon className="h-3.5 w-3.5" /> Canjeado
                </span>
              ) : st.state === "listo" ? (
                <span className="rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white">Pídelo</span>
              ) : null}
            </li>
          ))}
        </ol>

        <CodeSheet code={card.code}>
          <QrCode value={cardUrl} label="Código QR de tu tarjeta" className="aspect-square w-full" />
        </CodeSheet>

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
