"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";

type Detector = { detect: (s: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/**
 * Lector de QR con la cámara trasera. Usa BarcodeDetector cuando existe (Chrome/Android)
 * y jsQR como respaldo (iPad, Safari). Muestra un marco cobre con la línea de escaneo.
 */
export function Escaner({ alLeer, alCerrar }: { alLeer: (texto: string) => void; alCerrar: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const leer = useEffectEvent(alLeer);

  useEffect(() => {
    let flujo: MediaStream | null = null;
    let vivo = true;
    let ultimo = "";
    let cuadro = 0;
    const lienzo = document.createElement("canvas");
    const ctx = lienzo.getContext("2d", { willReadFrequently: true });

    (async () => {
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
      } catch {
        if (vivo) setError("No pudimos abrir la cámara. Da permiso en el navegador o busca al cliente por nombre.");
        return;
      }
      if (!vivo || !video.current) return flujo.getTracks().forEach((t) => t.stop());
      video.current.srcObject = flujo;
      await video.current.play().catch(() => {});

      const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
      const detector = BD ? new BD({ formats: ["qr_code"] }) : null;
      const jsQR = detector ? null : (await import("jsqr")).default;

      const ciclo = async () => {
        if (!vivo || !video.current) return;
        const v = video.current;
        if (v.readyState >= 2 && v.videoWidth) {
          let texto: string | null = null;
          if (detector) {
            const r = await detector.detect(v).catch(() => []);
            texto = r[0]?.rawValue ?? null;
          } else if (jsQR && ctx) {
            const escala = Math.min(1, 640 / v.videoWidth);
            lienzo.width = v.videoWidth * escala;
            lienzo.height = v.videoHeight * escala;
            ctx.drawImage(v, 0, 0, lienzo.width, lienzo.height);
            const img = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
            texto = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" })?.data ?? null;
          }
          if (texto && texto !== ultimo) {
            ultimo = texto;
            leer(texto);
            return;
          }
        }
        cuadro = requestAnimationFrame(() => void ciclo());
      };
      void ciclo();
    })();

    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      flujo?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-linea bg-black">
      <video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover opacity-90" />
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="relative aspect-square w-[58%]">
          {[
            "left-0 top-0 border-l-2 border-t-2 rounded-tl-2xl",
            "right-0 top-0 border-r-2 border-t-2 rounded-tr-2xl",
            "left-0 bottom-0 border-l-2 border-b-2 rounded-bl-2xl",
            "right-0 bottom-0 border-r-2 border-b-2 rounded-br-2xl",
          ].map((c) => (
            <span key={c} className={`absolute h-10 w-10 border-acento ${c}`} />
          ))}
          <span className="escaneo absolute inset-x-3 h-px bg-acento shadow-[0_0_14px_2px_var(--c-acento)]" />
        </div>
      </div>
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-fondo/90 p-8 text-center text-[17px] text-tinta">
          <p>{error}</p>
        </div>
      )}
      <button onClick={alCerrar} className="absolute right-4 top-4 min-h-12 rounded-full bg-black/60 px-5 text-[15px] font-medium text-white backdrop-blur">
        Cerrar cámara
      </button>
    </div>
  );
}
