"use client";
import { motion, useAnimationControls } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { entrarBarra } from "@/app/[negocio]/barra/acciones";
import { Logo } from "@/components/marca/Logo";
import { IcAtras } from "@/components/ui/Iconos";
import { prepararAudio, sonar, vibrar } from "@/lib/sentidos";

/** Teclado de PIN grande para la barra (y para el panel del dueño). */
export function PinPad({ slug, titulo, destino, pista }: { slug: string; titulo: string; destino?: string; pista?: string | null }) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, start] = useTransition();
  const sacudir = useAnimationControls();

  const enviar = (valor: string) =>
    start(async () => {
      const r = await entrarBarra(slug, valor);
      if (!r.ok) {
        setError(r.error);
        setPin("");
        vibrar([40, 40, 40]);
        sonar("error");
        void sacudir.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: 0.4 } });
        return;
      }
      router.replace(destino ?? (r.rol === "dueno" ? `/${slug}/panel` : `/${slug}/barra`));
      router.refresh();
    });

  const tecla = (d: string) => {
    prepararAudio();
    setError(null);
    if (d === "borrar") return setPin((p) => p.slice(0, -1));
    if (pin.length >= 4) return;
    const nuevo = pin + d;
    setPin(nuevo);
    vibrar(6);
    if (nuevo.length === 4) enviar(nuevo);
  };

  return (
    <main className="pt-seguro pb-seguro mx-auto grid min-h-dvh max-w-sm place-items-center px-6">
      <div className="w-full">
        <Logo className="mx-auto w-40 text-tinta" />
        <h1 className="titulo mt-8 text-center text-[40px] text-tinta">{titulo}</h1>
        <p className="mt-1 text-center text-[15px] text-tinta-2">Escribe tu PIN</p>
        <motion.div animate={sacudir} className="mt-6 flex justify-center gap-4" aria-live="polite" aria-label={`${pin.length} dígitos escritos`}>
          {Array.from({ length: 4 }, (_, i) => (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border transition ${i < pin.length ? "scale-110 border-acento bg-acento" : "border-linea-fuerte"}`}
            />
          ))}
        </motion.div>
        <p className="mt-4 h-6 text-center text-[15px] text-error" role="alert">
          {error}
        </p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "borrar"].map((d, i) =>
            d === "" ? (
              <span key={i} />
            ) : (
              <button
                key={i}
                onClick={() => tecla(d)}
                disabled={pendiente}
                aria-label={d === "borrar" ? "Borrar" : d}
                className="cifras grid h-[72px] place-items-center rounded-3xl border border-linea bg-sup text-[28px] text-tinta transition active:scale-95 active:bg-acento-tenue disabled:opacity-50"
              >
                {d === "borrar" ? <IcAtras /> : d}
              </button>
            ),
          )}
        </div>
        {pista && <p className="mt-6 text-center text-[13.5px] text-tinta-3">{pista}</p>}
      </div>
    </main>
  );
}
