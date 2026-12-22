"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setBusinessLogo } from "@/app/panel/actions";
import { BusinessLogo } from "@/components/BusinessLogo";
import { suggestLogoFit, type LogoFit } from "@/lib/image";
import { deleteLogoFile, uploadLogo } from "@/lib/logo-upload";

type Status = { ok: boolean; text: string } | null;

/** Logo del negocio: se guarda en cuanto se elige la foto, sin tener que oprimir "Guardar". */
export function LogoUploader({
  businessId,
  name,
  color,
  initialUrl,
}: {
  businessId: string;
  name: string;
  color: string;
  initialUrl: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [url, setUrl] = useState(initialUrl);
  const [file, setFile] = useState<File | null>(null);
  const [fit, setFit] = useState<LogoFit>("cover");
  const [status, setStatus] = useState<Status>(null);

  const save = (f: File, nextFit: LogoFit) =>
    startTransition(async () => {
      setStatus(null);
      const previous = url;
      try {
        const newUrl = await uploadLogo(businessId, f, nextFit);
        const saved = await setBusinessLogo(businessId, newUrl);
        if (!saved.ok) {
          await deleteLogoFile(newUrl);
          throw new Error(saved.message);
        }
        setUrl(newUrl);
        setFile(f);
        setFit(nextFit);
        setStatus({
          ok: true,
          text: "Logo guardado. Ya aparece en tu tarjeta y en tu QR.",
        });
        await deleteLogoFile(previous);
        router.refresh();
      } catch (err) {
        setStatus({
          ok: false,
          text: err instanceof Error ? err.message : "No se pudo guardar el logo.",
        });
      }
    });

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.type && !f.type.startsWith("image/")) {
      setStatus({ ok: false, text: "Elige una imagen (foto, JPG o PNG)." });
      return;
    }
    let suggested: LogoFit = "cover";
    try {
      suggested = await suggestLogoFit(f);
    } catch (err) {
      setStatus({
        ok: false,
        text: err instanceof Error ? err.message : "No pudimos leer esa imagen.",
      });
      return;
    }
    save(f, suggested);
  };

  const remove = () =>
    startTransition(async () => {
      setStatus(null);
      const previous = url;
      const res = await setBusinessLogo(businessId, null);
      if (!res.ok) {
        setStatus({
          ok: false,
          text: res.message ?? "No se pudo quitar el logo.",
        });
        return;
      }
      setUrl(null);
      setFile(null);
      setStatus({
        ok: true,
        text: "Logo quitado. Se mostrarán tus iniciales.",
      });
      await deleteLogoFile(previous);
      router.refresh();
    });

  return (
    <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
      <div className="relative">
        <BusinessLogo name={name} logoUrl={url} color={color} size={112} className="shadow-md" />
        {pending && (
          <span className="absolute inset-0 grid place-items-center rounded-full bg-white/75 text-sm font-medium text-ink">
            Guardando…
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h2 className="font-bold">Logo de tu negocio</h2>
          <p className="text-sm text-muted">
            Aparece en la tarjeta de tus clientes, en Google Wallet y en tu QR. Puedes tomarle foto o elegir una imagen.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
          >
            {url ? "Cambiar logo" : "📷 Subir foto del logo"}
          </button>
          {url && (
            <button type="button" className="btn btn-ghost btn-sm" disabled={pending} onClick={remove}>
              Quitar
            </button>
          )}
          <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={onPick} tabIndex={-1} />
        </div>

        {file && url && (
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm sm:justify-start">
            <span className="text-muted">¿Se ve cortado?</span>
            <div className="inline-flex rounded-full bg-crema-2 p-1" role="group" aria-label="Ajuste del logo">
              {(
                [
                  ["cover", "Llenar círculo"],
                  ["contain", "Mostrar completo"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  disabled={pending}
                  aria-pressed={fit === value}
                  onClick={() => fit !== value && save(file, value)}
                  className={`rounded-full px-3 py-1 font-medium ${fit === value ? "bg-white text-ink shadow-sm" : "text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        <p role="status" aria-live="polite" className={`text-sm ${status?.ok === false ? "text-bad" : "text-ok"}`}>
          {status?.text}
        </p>
      </div>
    </div>
  );
}
