"use client";

import { useActionState } from "react";
import { saveReviewUrl } from "@/app/panel/actions";
import { FormMessage } from "@/components/FormMessage";
import { SubmitButton } from "@/components/SubmitButton";

export function ReviewLinkForm({ businessId, initial }: { businessId: string; initial: string | null }) {
  const [state, action] = useActionState(saveReviewUrl, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="business_id" value={businessId} />
      <div>
        <label htmlFor="review_url" className="label">Enlace para dejar reseña</label>
        <input
          id="review_url"
          name="review_url"
          type="url"
          inputMode="url"
          defaultValue={state?.fields?.review_url ?? initial ?? ""}
          className="input"
          placeholder="https://g.page/r/…/review"
          autoCapitalize="none"
        />
        <p className="hint">
          Cómo obtenerlo: busca tu negocio en Google (con la cuenta dueña del perfil) → <strong>Pedir reseñas</strong> →
          copia el enlace. Déjalo vacío para no pedir reseñas.
        </p>
      </div>
      <FormMessage state={state} />
      <SubmitButton pendingText="Guardando…">Guardar enlace</SubmitButton>
    </form>
  );
}
