"use client";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { refrescarQr } from "@/app/[negocio]/acciones";
import { IcRegalo } from "@/components/ui/Iconos";
import { Monograma } from "@/components/marca/Logo";

const VIGENCIA = 30; // segundos entre cada QR nuevo

/**
 * QR grande para que el barista lo escanee. Cambia cada 30 s (una captura vieja no sirve),
 * mantiene la pantalla encendida y usa fondo blanco puro para que la cámara lo lea al instante.
 * Nota: el navegador no permite subir el brillo; por eso maximizamos el contraste.
 */
export function CodigoMiembro(p: {
  slug: string;
  nombre: string;
  nivel: string;
  codigoCorto: string;
  qrInicial: string;
  enTarjeta: number;
  porTarjeta: number;
  yaSelloHoy: boolean;
  premios: string[];
}) {
  const [qr, setQr] = useState(p.qrInicial);
  const [svg, setSvg] = useState<string>("");
  const [restante, setRestante] = useState(VIGENCIA);

  useEffect(() => {
    let vivo = true;
    QRCode.toString(qr, { type: "svg", errorCorrectionLevel: "H", margin: 0, color: { dark: "#0e0d0c", light: "#ffffff" } }).then((s) => vivo && setSvg(s));
    return () => {
      vivo = false;
    };
  }, [qr]);

  const segundos = useRef(0);
  useEffect(() => {
    const t = setInterval(() => {
      segundos.current += 1;
      if (segundos.current >= VIGENCIA) {
        segundos.current = 0;
        refrescarQr(p.slug).then((x) => x && setQr(x.qr));
      }
      setRestante(VIGENCIA - segundos.current);
    }, 1000);
    return () => clearInterval(t);
  }, [p.slug]);

  // Pantalla siempre encendida mientras se muestra el código.
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const pedir = async () => {
      try {
        lock =
          (await (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request(
            "screen",
          )) ?? null;
      } catch {}
    };
    void pedir();
    const alVolver = () => document.visibilityState === "visible" && void pedir();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      document.removeEventListener("visibilitychange", alVolver);
      void lock?.release().catch(() => {});
    };
  }, []);

  return (
    <main className="pt-4">
      <p className="versalitas text-center text-acento">Muéstralo en la barra</p>
      <h1 className="titulo mt-2 text-center text-[40px] text-tinta">{p.nombre}</h1>
      <p className="mt-1 text-center text-[14px] text-tinta-2">
        Nivel {p.nivel} · {p.enTarjeta} de {p.porTarjeta} sellos
      </p>

      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto mt-6 w-full max-w-[340px] rounded-[32px] bg-white p-6 shadow-[0_0_80px_-10px_rgb(255_255_255/0.35)]"
      >
        <div className="relative aspect-square w-full" aria-label="Código QR de miembro" role="img">
          {svg ? (
            <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
          ) : (
            <div className="h-full w-full animate-pulse rounded-xl bg-neutral-100" />
          )}
          <div className="absolute left-1/2 top-1/2 grid h-[19%] w-[19%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0e0d0c] ring-[6px] ring-white">
            <Monograma className="h-[64%] w-[64%] text-[#c9a488]" />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 text-[#0e0d0c]">
          <span className="cifras text-[26px] font-semibold tracking-[0.28em]">{p.codigoCorto}</span>
          <span className="relative grid h-10 w-10 place-items-center" aria-label={`El código se renueva en ${restante} segundos`}>
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
              <circle cx="20" cy="20" r="17" fill="none" stroke="#eadfd3" strokeWidth="3" />
              <circle
                cx="20"
                cy="20"
                r="17"
                fill="none"
                stroke="#8a5a3b"
                strokeWidth="3"
                strokeDasharray={106.8}
                strokeDashoffset={106.8 * (1 - restante / VIGENCIA)}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
            </svg>
            <span className="cifras text-[12px] font-semibold">{restante}</span>
          </span>
        </div>
      </motion.div>

      <p className="mx-auto mt-5 max-w-[32ch] text-center text-[14px] text-tinta-2">
        {p.yaSelloHoy
          ? "Ya sumaste tu sello de hoy. Igual puedes usar tu código para canjear premios."
          : "Pide un café mediano o jumbo y el barista escanea tu código. Si no se puede escanear, dile tus 6 letras."}
      </p>

      {p.premios.length > 0 && (
        <div className="mt-6 rounded-3xl border border-acento/60 p-4">
          <p className="flex items-center gap-2 text-[15px] font-medium text-tinta">
            <IcRegalo className="text-acento" /> Tienes {p.premios.length === 1 ? "un premio" : `${p.premios.length} premios`} para canjear
          </p>
          <p className="mt-1 text-[14px] text-tinta-2">{p.premios.join(" · ")}. Pídeselo al barista al mostrar tu código.</p>
        </div>
      )}
    </main>
  );
}
