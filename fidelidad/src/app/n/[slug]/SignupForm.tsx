"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { FormMessage } from "@/components/FormMessage";
import { SubmitButton } from "@/components/SubmitButton";
import { readableTextOn } from "@/lib/color";
import { COUNTRY_CODES } from "@/lib/constants";
import type { ActionState } from "@/lib/types";

export function SignupForm({
  action,
  color,
  defaultCountry,
  businessName,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  color: string;
  defaultCountry: string;
  businessName: string;
}) {
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state?.redirectTo) window.location.replace(state.redirectTo);
  }, [state?.redirectTo]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="label">Tu nombre</label>
        <input id="name" name="name" defaultValue={state?.fields?.name} required maxLength={80} autoComplete="name" className="input" placeholder="Ej. Ana López" />
      </div>

      <div>
        <label htmlFor="whatsapp" className="label">WhatsApp</label>
        <div className="flex gap-2">
          <select
            name="country"
            defaultValue={state?.fields?.country ?? defaultCountry}
            aria-label="Código de país"
            className="input w-28 shrink-0 px-2"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
          <input
            id="whatsapp"
            name="whatsapp"
            defaultValue={state?.fields?.whatsapp}
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel-national"
            className="input"
            placeholder="55 1234 5678"
          />
        </div>
        <p className="hint">Si ya tenías tarjeta, escribe el mismo número y la recuperas.</p>
      </div>

      <div>
        <label htmlFor="birthday" className="label">
          Fecha de cumpleaños <span className="font-normal text-muted">(opcional)</span>
        </label>
        <input id="birthday" name="birthday" type="date" defaultValue={state?.fields?.birthday} max={today} min="1900-01-01" className="input" />
        <p className="hint">Para darte una sorpresa en tu mes 🎂</p>
      </div>

      <FormMessage state={state} />

      <SubmitButton
        pendingText="Creando tu tarjeta…"
        className="btn w-full text-lg"
        style={{ background: color, color: readableTextOn(color) }}
      >
        Obtener mi tarjeta
      </SubmitButton>

      <p className="text-center text-xs leading-relaxed text-muted">
        Al registrarte aceptas que {businessName} guarde estos datos para tu tarjeta de sellos y pueda escribirte por
        WhatsApp. No necesitas contraseña.{" "}
        <Link href="/privacidad" target="_blank" className="underline">
          Aviso de privacidad
        </Link>
      </p>
    </form>
  );
}
