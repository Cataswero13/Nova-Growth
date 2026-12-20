"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useTransition } from "react";
import { regalar } from "@/app/[negocio]/acciones";
import { Logo } from "@/components/marca/Logo";
import { Boton } from "@/components/ui/Boton";
import { IcCheck, IcCopiar, IcWhatsApp } from "@/components/ui/Iconos";
import { pesos } from "@/lib/reglas";
import { vibrar } from "@/lib/sentidos";

export function TarjetaRegalo({ monto, para, de, mensaje, codigo }: { monto: number; para: string; de: string; mensaje: string; codigo?: string }) {
  return (
    <div className="papel tarjeta-papel relative aspect-[1.62] w-full overflow-hidden rounded-[var(--radius-tarjeta)] bg-[radial-gradient(130%_100%_at_70%_0%,#2d231c_0%,#1a1512_45%,#0e0d0c_100%)] text-crema shadow-[var(--sombra-tarjeta)]">
      <div className="absolute inset-[3.2%] rounded-[14px] border border-cobre/80">
        <div className="reflejo" />
      </div>
      <div className="relative flex h-full flex-col p-[8%]">
        <div className="flex items-start justify-between">
          <Logo className="w-[34%]" />
          <span className="titulo cifras text-[clamp(28px,9vw,40px)] text-cobre">{pesos(monto)}</span>
        </div>
        <div className="mt-auto">
          <p className="text-[11px] uppercase tracking-[0.3em] text-cobre">Para {para || "…"}</p>
          <p className="titulo mt-1 line-clamp-2 text-[clamp(18px,5.4vw,24px)] leading-tight text-crema/95">
            {mensaje ? `“${mensaje}”` : "Un café, de mi parte."}
          </p>
          <p className="mt-2 flex justify-between text-[11px] uppercase tracking-[0.25em] text-crema/60">
            <span>De {de}</span>
            {codigo && <span className="cifras tracking-[0.15em] text-crema/80">{codigo}</span>}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Regalar(p: { slug: string; de: string; montos: number[]; enviados: { codigo: string; para: string; monto: number; saldo: number }[] }) {
  const [monto, setMonto] = useState(p.montos[1] ?? p.montos[0]);
  const [para, setPara] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState<{ codigo: string; enlace: string; whatsapp: string } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [enviando, start] = useTransition();

  return (
    <div>
      <motion.div layout>
        <TarjetaRegalo monto={monto} para={para} de={p.de} mensaje={mensaje} codigo={listo?.codigo} />
      </motion.div>

      <AnimatePresence mode="wait">
        {listo ? (
          <motion.div key="listo" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-acento text-sobre-acento">
              <IcCheck tam={28} />
            </span>
            <h2 className="titulo mt-4 text-[34px] text-tinta">Tu regalo está listo</h2>
            <p className="mt-1 text-[15px] text-tinta-2">
              Mándaselo a {para}. Lo usa en caja con el código {listo.codigo}.
            </p>
            <div className="mt-6 space-y-3">
              <a
                href={listo.whatsapp}
                target="_blank"
                rel="noopener"
                className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-acento font-medium text-sobre-acento"
              >
                <IcWhatsApp /> Enviar por WhatsApp
              </a>
              <Boton
                variante="secundario"
                tam="lg"
                className="w-full"
                onClick={async () => {
                  if (navigator.share) await navigator.share({ title: "Un café para ti", url: listo.enlace }).catch(() => {});
                  else {
                    await navigator.clipboard.writeText(listo.enlace);
                    setCopiado(true);
                  }
                }}
              >
                <IcCopiar /> {copiado ? "Enlace copiado" : "Compartir enlace"}
              </Boton>
              <button
                onClick={() => {
                  setListo(null);
                  setPara("");
                  setMensaje("");
                }}
                className="min-h-11 text-[15px] text-tinta-2 underline underline-offset-4"
              >
                Regalar otro
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            className="mt-6 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              setError(null);
              start(async () => {
                const r = await regalar(p.slug, monto, para, mensaje);
                if (!r.ok) return setError(r.error);
                vibrar([10, 40, 20]);
                setListo(r);
              });
            }}
          >
            <fieldset>
              <legend className="mb-2 text-[15px] font-medium text-tinta">Monto</legend>
              <div className="grid grid-cols-3 gap-2">
                {p.montos.map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => setMonto(m)}
                    aria-pressed={monto === m}
                    className={`cifras min-h-14 rounded-2xl border text-[18px] font-medium transition ${monto === m ? "border-acento bg-acento-tenue text-tinta" : "border-linea text-tinta-2"}`}
                  >
                    {pesos(m)}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block">
              <span className="mb-2 block text-[15px] font-medium text-tinta">¿Para quién?</span>
              <input value={para} onChange={(e) => setPara(e.target.value)} className="campo" placeholder="Su nombre" maxLength={40} required />
            </label>
            <label className="block">
              <span className="mb-2 block text-[15px] font-medium text-tinta">Tu mensaje</span>
              <textarea
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                className="campo resize-none"
                rows={3}
                maxLength={200}
                placeholder="Para que la mañana sepa mejor."
              />
            </label>
            <p className="rounded-2xl border border-dashed border-linea-fuerte px-4 py-3 text-[13.5px] text-tinta-2">
              Pago simulado en esta versión de prueba: no se hace ningún cobro.
            </p>
            {error && (
              <p role="alert" className="text-[15px] text-error">
                {error}
              </p>
            )}
            <Boton tam="lg" className="w-full" disabled={enviando}>
              {enviando ? "Preparando…" : `Regalar ${pesos(monto)}`}
            </Boton>
          </motion.form>
        )}
      </AnimatePresence>

      {p.enviados.length > 0 && (
        <section className="mt-10">
          <h2 className="versalitas mb-3 text-acento">Tus regalos</h2>
          <ul className="divide-y divide-linea rounded-3xl border border-linea">
            {p.enviados.map((t) => (
              <li key={t.codigo} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <span>
                  <span className="block text-[15px] text-tinta">Para {t.para}</span>
                  <span className="cifras block text-[12.5px] tracking-wider text-tinta-3">{t.codigo}</span>
                </span>
                <span className="cifras text-right text-[14px] text-tinta-2">
                  {pesos(t.saldo)} <span className="text-tinta-3">de {pesos(t.monto)}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
