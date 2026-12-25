"use client";

import jsQR from "jsqr";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { StampGrid } from "@/components/StampGrid";
import { CameraIcon, CheckIcon, GiftIcon } from "@/components/icons";
import { readableTextOn } from "@/lib/color";
import type { NicheIconKey } from "@/lib/niches";
import { plural } from "@/lib/format";
import type { StaffCardState } from "@/lib/types";
import { ownerAddStamps, ownerLookupCard, ownerRedeem } from "@/app/panel/escanear/actions";
import { addStamp, lookupCard, redeemReward, type CardActionResult } from "./actions";

type Notice = { tone: "ok" | "bad"; text: string };
type Phase =
  | { kind: "scan" }
  | { kind: "loading" }
  | { kind: "card"; card: StaffCardState; notice?: Notice }
  | { kind: "error"; message: string; sessionExpired?: boolean };

type Detector = { detect(source: CanvasImageSource): Promise<{ rawValue: string }[]> };
type DetectorCtor = new (opts: { formats: string[] }) => Detector;

/** Extrae el id de la tarjeta de lo que traiga el QR (URL .../t/ID) o un código tecleado. */
function parseRef(text: string): string | null {
  const t = text.trim();
  const fromUrl = /\/t\/([A-Za-z0-9_-]{4,64})/.exec(t);
  if (fromUrl) return fromUrl[1];
  return /^[A-Za-z0-9_-]{4,64}$/.test(t) ? t : null;
}

/** Iniciales del cliente para su avatar. */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function Scanner({
  slug,
  color,
  icon,
  baristaLoginUrl,
  ownerBusinessId,
}: {
  slug: string;
  /** Modo dueño (panel): varios sellos a la vez, sin espera ni tope de tarjeta. */
  ownerBusinessId?: string;
  color: string;
  icon: NicheIconKey;
  baristaLoginUrl: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scanningRef = useRef(true);
  // Última tarjeta atendida: se ignora unos segundos al volver a escanear
  // (el teléfono del cliente suele seguir frente a la cámara).
  const lastRef = useRef<{ ref: string; at: number } | null>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "scan" });
  const [camera, setCamera] = useState<"starting" | "on" | "error">("starting");
  const [cameraAttempt, setCameraAttempt] = useState(0);
  const [manual, setManual] = useState("");
  /** Canje que espera el segundo toque: "final" o el sello del regalo intermedio. */
  const [confirmRedeem, setConfirmRedeem] = useState<"final" | number | null>(null);
  const [pending, startTransition] = useTransition();
  const onColor = readableTextOn(color);
  const isOwner = Boolean(ownerBusinessId);
  /** Sellos a dar de una vez (solo dueño). */
  const [count, setCount] = useState(1);

  // El equipo usa su sesión de PIN; el dueño, su sesión del panel.
  const api = ownerBusinessId
    ? {
        stamp: (cardId: string, n: number) => ownerAddStamps(ownerBusinessId, cardId, n),
        redeem: (cardId: string, at?: number) => ownerRedeem(ownerBusinessId, cardId, at),
      }
    : {
        stamp: (cardId: string) => addStamp(slug, cardId),
        redeem: (cardId: string, at?: number) => redeemReward(slug, cardId, at),
      };

  const showResult = useCallback((res: CardActionResult, okNotice?: (card: StaffCardState) => string) => {
    if (res.error === "sesion_invalida") {
      setPhase({ kind: "error", message: res.message ?? "Tu sesión terminó.", sessionExpired: true });
      return;
    }
    if (!res.card) {
      setPhase({ kind: "error", message: res.message ?? "No encontramos esa tarjeta." });
      return;
    }
    const card = res.card;
    const notice: Notice | undefined = res.ok
      ? okNotice
        ? { tone: "ok", text: okNotice(card) }
        : undefined
      : { tone: "bad", text: res.message ?? "No se pudo completar." };
    if (res.ok && okNotice) navigator.vibrate?.([40, 60, 40]);
    setPhase({ kind: "card", card, notice });
  }, []);

  const handleRef = useCallback(
    (raw: string) => {
      const ref = parseRef(raw);
      const last = lastRef.current;
      if (ref && last && ref.toUpperCase() === last.ref.toUpperCase() && Date.now() - last.at < 4000) return;
      lastRef.current = ref ? { ref, at: Date.now() } : null;
      scanningRef.current = false;
      setConfirmRedeem(null);
      if (!ref) {
        setPhase({ kind: "error", message: "Ese QR no es una tarjeta de este negocio." });
        return;
      }
      navigator.vibrate?.(60);
      setPhase({ kind: "loading" });
      setCount(1);
      startTransition(async () => showResult(await (ownerBusinessId ? ownerLookupCard(ownerBusinessId, ref) : lookupCard(slug, ref))));
    },
    [showResult, slug, ownerBusinessId],
  );

  // Cámara + lectura del QR (BarcodeDetector nativo si existe; si no, jsQR).
  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    let last = 0;
    let busy = false;
    let stream: MediaStream | null = null;

    const Ctor = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
    let detector: Detector | null = null;
    try {
      detector = Ctor ? new Ctor({ formats: ["qr_code"] }) : null;
    } catch {
      detector = null;
    }

    const decode = async (video: HTMLVideoElement): Promise<string | null> => {
      if (detector) {
        try {
          const codes = await detector.detect(video);
          return codes[0]?.rawValue ?? null;
        } catch {
          detector = null; // algunos navegadores lo anuncian pero fallan: usamos jsQR
        }
      }
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (!w || !h) return null;
      const scale = Math.min(1, 720 / Math.max(w, h));
      const cw = Math.round(w * scale);
      const ch = Math.round(h * scale);
      const canvas = (canvasRef.current ??= document.createElement("canvas"));
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(video, 0, 0, cw, ch);
      const img = ctx.getImageData(0, 0, cw, ch);
      return jsQR(img.data, cw, ch, { inversionAttempts: "dontInvert" })?.data ?? null;
    };

    const loop = (now: number) => {
      if (cancelled) return;
      raf = requestAnimationFrame(loop);
      const video = videoRef.current;
      if (!video || busy || !scanningRef.current || now - last < 150 || video.readyState < 2) return;
      last = now;
      busy = true;
      decode(video)
        .then((text) => {
          if (text && scanningRef.current && !cancelled) handleRef(text);
        })
        .finally(() => {
          busy = false;
        });
    };

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setCamera("on");
        raf = requestAnimationFrame(loop);
      } catch {
        if (!cancelled) setCamera("error");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [handleRef, cameraAttempt]);

  const scanAgain = () => {
    if (lastRef.current) lastRef.current.at = Date.now();
    setPhase({ kind: "scan" });
    setConfirmRedeem(null);
    setManual("");
    scanningRef.current = true;
    videoRef.current?.play().catch(() => {});
  };

  const onStamp = (card: StaffCardState) =>
    startTransition(async () =>
      showResult(await api.stamp(card.card_id, count), (c) =>
        isOwner
          ? `${count === 1 ? "Sello agregado" : `${count} sellos agregados`}: ${Math.min(c.stamps_count, c.stamps_required)} de ${c.stamps_required}${
              c.stamps_count > c.stamps_required ? ` (+${c.stamps_count - c.stamps_required} para la siguiente)` : ""
            }.${
              (c.pending_mid ?? []).length ? ` Tiene ${(c.pending_mid ?? []).map((m) => m.text).join(", ")} por entregar.` : ""
            }${c.can_redeem ? ` Ya puede canjear ${c.reward_text}.` : ""}`
          : c.can_redeem
          ? `Sello agregado. ¡Tarjeta completa! Ya puede canjear ${c.reward_text}.`
          : (c.pending_mid ?? []).some((m) => m.at === c.stamps_count)
            ? `Sello agregado: ${c.stamps_count} de ${c.stamps_required}. ¡Ganó ${(c.pending_mid ?? []).find((m) => m.at === c.stamps_count)?.text}!`
            : `Sello agregado: ${c.stamps_count} de ${c.stamps_required}.`,
      ),
    );

  const onRedeem = (card: StaffCardState) => {
    if (confirmRedeem !== "final") return setConfirmRedeem("final");
    setConfirmRedeem(null);
    startTransition(async () =>
      showResult(await api.redeem(card.card_id), (c) => `Recompensa canjeada. Entrega: ${c.reward_text}.`),
    );
  };

  const onRedeemMid = (card: StaffCardState, at: number, text: string) => {
    if (confirmRedeem !== at) return setConfirmRedeem(at);
    setConfirmRedeem(null);
    startTransition(async () =>
      showResult(await api.redeem(card.card_id, at), () => `Regalo entregado: ${text}.`),
    );
  };

  const showingCamera = phase.kind === "scan";

  return (
    <div className="space-y-4">
      {/* El video se mantiene montado para no pedir la cámara en cada escaneo. */}
      <div className={showingCamera ? "" : "hidden"}>
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-ink">
          <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-[14%] rounded-3xl border-4 border-white/85 shadow-[0_0_0_999px_rgba(0,0,0,0.35)]" />
          {camera !== "on" && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center text-white">
              {camera === "starting" ? (
                <p>Activando cámara…</p>
              ) : (
                <div className="space-y-3">
                  <CameraIcon className="mx-auto h-10 w-10" />
                  <p>No pudimos usar la cámara. Revisa el permiso del navegador o escribe el código abajo.</p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setCamera("starting");
                      setCameraAttempt((n) => n + 1);
                    }}
                  >
                    Reintentar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <p className="mt-3 text-center text-sm text-muted">Apunta al QR de la tarjeta del cliente</p>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (manual.trim()) handleRef(manual);
          }}
        >
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value.toUpperCase())}
            placeholder="Código (ej. K7M2QX)"
            aria-label="Código de la tarjeta"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={64}
            className="input font-mono tracking-widest"
          />
          <button type="submit" className="btn btn-secondary shrink-0">
            Buscar
          </button>
        </form>
      </div>

      {phase.kind === "loading" && <div className="panel text-center text-muted">Buscando tarjeta…</div>}

      {phase.kind === "error" && (
        <div className="panel space-y-4 text-center">
          <p className="rounded-xl bg-bad-bg px-4 py-3 text-bad">{phase.message}</p>
          {phase.sessionExpired ? (
            <a href={baristaLoginUrl} className="btn btn-primary w-full">
              {isOwner ? "Entrar de nuevo" : "Ingresar PIN"}
            </a>
          ) : (
            <button type="button" onClick={scanAgain} className="btn btn-primary w-full">
              Escanear de nuevo
            </button>
          )}
        </div>
      )}

      {phase.kind === "card" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span
              className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-extrabold"
              style={{ background: `${color}1f`, color }}
              aria-hidden
            >
              {initials(phase.card.customer_name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[22px] font-extrabold leading-tight tracking-tight">{phase.card.customer_name}</p>
              <p className="text-sm text-muted">
                {plural(phase.card.total_stamps, "visita")} · {plural(phase.card.total_redemptions, "canje")} · {phase.card.code}
              </p>
            </div>
            {phase.card.is_birthday_month && (
              <span className="shrink-0 rounded-full bg-warn-bg px-3 py-1 text-sm font-semibold text-warn">🎂 Cumple</span>
            )}
          </div>

          {phase.notice && (
            <p
              role="status"
              className={`aviso-empleado flex items-center gap-3 rounded-2xl px-4 py-4 text-[17px] font-bold leading-snug text-white ${
                phase.notice.tone === "ok" ? "bg-ok shadow-[0_10px_24px_rgba(35,112,74,0.3)]" : "bg-bad"
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/20">
                {phase.notice.tone === "ok" ? <CheckIcon className="h-5 w-5" /> : <span className="text-lg">!</span>}
              </span>
              {phase.notice.text}
            </p>
          )}

          <div className="panel p-4">
            <StampGrid
              filled={phase.card.stamps_count}
              total={phase.card.stamps_required}
              color={color}
              size="sm"
              icon={icon}
              giftsAt={(phase.card.mid_rewards ?? []).map((m) => m.at)}
            />
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="shrink-0 whitespace-nowrap text-muted">
                <strong className="text-base text-ink">
                  {Math.min(phase.card.stamps_count, phase.card.stamps_required)} de {phase.card.stamps_required}
                </strong>{" "}
                sellos
              </span>
              <span className="min-w-0 truncate text-muted">Premio: {phase.card.reward_text}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-crema-2">
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{
                  width: `${Math.min(100, (phase.card.stamps_count / phase.card.stamps_required) * 100)}%`,
                  background: color,
                }}
              />
            </div>
            {phase.card.stamps_count > phase.card.stamps_required && (
              <p className="mt-1 text-sm font-medium text-muted">
                +{phase.card.stamps_count - phase.card.stamps_required} para la siguiente tarjeta
              </p>
            )}
          </div>

          {(phase.card.pending_mid ?? []).map((m) => (
            <button
              key={m.at}
              type="button"
              disabled={pending}
              onClick={() => onRedeemMid(phase.card, m.at, m.text)}
              className="btn h-14 w-full rounded-2xl border-2 text-base"
              style={
                confirmRedeem === m.at
                  ? { background: "var(--color-ok)", borderColor: "var(--color-ok)", color: "#fff" }
                  : { borderColor: color, color }
              }
            >
              <GiftIcon className="h-5 w-5" />
              {pending ? "Entregando…" : confirmRedeem === m.at ? "Toca otra vez para confirmar" : `Entregar regalo: ${m.text}`}
            </button>
          ))}

          {isOwner && (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-3" role="group" aria-label="Sellos a dar">
                <button
                  type="button"
                  onClick={() => setCount((n) => Math.max(1, n - 1))}
                  disabled={pending || count <= 1}
                  className="btn btn-secondary h-12 w-12 text-2xl"
                  aria-label="Un sello menos"
                >
                  −
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={50}
                  value={count}
                  onChange={(e) => setCount(Math.min(50, Math.max(1, Math.trunc(Number(e.target.value)) || 1)))}
                  aria-label="Cantidad de sellos"
                  className="input h-12 w-20 text-center text-xl font-bold"
                />
                <button
                  type="button"
                  onClick={() => setCount((n) => Math.min(50, n + 1))}
                  disabled={pending || count >= 50}
                  className="btn btn-secondary h-12 w-12 text-2xl"
                  aria-label="Un sello más"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => onStamp(phase.card)}
                className="btn h-16 w-full rounded-2xl text-xl"
                style={{ background: color, color: onColor }}
              >
                {pending ? "Guardando…" : count === 1 ? "Dar 1 sello" : `Dar ${count} sellos`}
              </button>
            </div>
          )}

          {isOwner && !phase.card.can_redeem ? null : phase.card.can_redeem ? (
            <div className="space-y-2">
              <button
                type="button"
                disabled={pending}
                onClick={() => onRedeem(phase.card)}
                className="btn h-16 w-full rounded-2xl text-lg"
                style={{
                  background: confirmRedeem === "final" ? "var(--color-ok)" : color,
                  color: confirmRedeem === "final" ? "#fff" : onColor,
                }}
              >
                <GiftIcon className="h-6 w-6" />
                {pending ? "Canjeando…" : confirmRedeem === "final" ? "Toca otra vez para confirmar" : `Canjear: ${phase.card.reward_text}`}
              </button>
              {!isOwner && (
                <p className="text-center text-xs text-muted">Para dar más sellos, primero canjea la recompensa.</p>
              )}
            </div>
          ) : (
            phase.card.minutes_to_next_stamp > 0 ? (
              <p className="flex h-16 items-center justify-center gap-2 rounded-2xl bg-crema-2 px-4 text-center font-bold text-muted">
                <span aria-hidden>⏱</span> Siguiente sello en {phase.card.minutes_to_next_stamp} min
              </p>
            ) : (
              <button
                type="button"
                disabled={pending}
                onClick={() => onStamp(phase.card)}
                className="btn h-16 w-full rounded-2xl text-xl"
                style={{ background: color, color: onColor }}
              >
                {pending ? "Guardando…" : "+1 sello"}
              </button>
            )
          )}

          <button
            type="button"
            onClick={scanAgain}
            className="btn h-16 w-full gap-2 rounded-2xl bg-ink text-lg text-white hover:bg-ink/90"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2M4 12h16" />
            </svg>
            Escanear otra tarjeta
          </button>
        </div>
      )}
    </div>
  );
}
