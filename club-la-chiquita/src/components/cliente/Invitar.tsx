"use client";
import { useState } from "react";
import { Monograma } from "@/components/marca/Logo";
import { Boton } from "@/components/ui/Boton";
import { IcCopiar, IcWhatsApp } from "@/components/ui/Iconos";

export function Invitar({ codigo, enlace, whatsapp, invitados }: { codigo: string; enlace: string; whatsapp: string; invitados: number }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div>
      <div className="papel relative overflow-hidden rounded-[28px] border border-linea-fuerte bg-sup p-8 text-center">
        <Monograma className="mx-auto h-14 w-14 text-acento" />
        <p className="versalitas mt-4 text-tinta-2">Tu código</p>
        <p className="cifras mt-2 text-[34px] font-semibold tracking-[0.18em] text-tinta">{codigo}</p>
        <p className="mt-3 text-[14px] text-tinta-2">
          {invitados === 0
            ? "Aún no invitas a nadie."
            : invitados === 1
              ? "Ya invitaste a 1 persona. ¡Gracias!"
              : `Ya invitaste a ${invitados} personas. ¡Gracias!`}
        </p>
      </div>
      <div className="mt-6 space-y-3">
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener"
          className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-acento font-medium text-sobre-acento"
        >
          <IcWhatsApp /> Invitar por WhatsApp
        </a>
        <Boton
          variante="secundario"
          tam="lg"
          className="w-full"
          onClick={async () => {
            await navigator.clipboard.writeText(enlace).catch(() => {});
            setCopiado(true);
          }}
        >
          <IcCopiar /> {copiado ? "Enlace copiado" : "Copiar enlace"}
        </Boton>
      </div>
      <ol className="mt-8 space-y-3 text-[15px] text-tinta-2">
        {["Comparte tu código o tu enlace.", "Tu amigo se une al club con él.", "Los dos ganan un sello en su tarjeta."].map((t, i) => (
          <li key={t} className="flex items-center gap-3">
            <span className="cifras grid h-8 w-8 shrink-0 place-items-center rounded-full border border-linea-fuerte text-[13px] text-acento">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
    </div>
  );
}
