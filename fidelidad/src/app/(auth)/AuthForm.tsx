"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/FormMessage";
import { SubmitButton } from "@/components/SubmitButton";
import type { ActionState } from "@/lib/types";

export function AuthForm({
  action,
  submitLabel,
  pendingLabel,
  fields = ["email", "password"],
  passwordAutoComplete = "current-password",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  pendingLabel: string;
  fields?: ("email" | "password")[];
  passwordAutoComplete?: "current-password" | "new-password";
}) {
  const [state, formAction] = useActionState(action, null);
  if (state?.ok && state.message) return <FormMessage state={state} />;

  return (
    <form action={formAction} className="space-y-4">
      {fields.includes("email") && (
        <div>
          <label htmlFor="email" className="label">Correo</label>
          <input id="email" name="email" type="email" defaultValue={state?.fields?.email} required autoComplete="email" inputMode="email" className="input" />
        </div>
      )}
      {fields.includes("password") && (
        <div>
          <label htmlFor="password" className="label">Contraseña</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={passwordAutoComplete === "new-password" ? 8 : undefined}
            autoComplete={passwordAutoComplete}
            className="input"
          />
          {passwordAutoComplete === "new-password" && <p className="hint">Mínimo 8 caracteres.</p>}
        </div>
      )}
      <FormMessage state={state} />
      <SubmitButton pendingText={pendingLabel}>{submitLabel}</SubmitButton>
    </form>
  );
}
