"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/FormMessage";
import { SubmitButton } from "@/components/SubmitButton";
import { readableTextOn } from "@/lib/color";
import type { ActionState } from "@/lib/types";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

export function PinPad({
  action,
  color,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  color: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const [pin, setPin] = useState("");

  const press = (k: string) => {
    if (k === "⌫") setPin((p) => p.slice(0, -1));
    else if (k) setPin((p) => (p.length < 6 ? p + k : p));
  };

  return (
    <form
      action={(fd) => {
        formAction(fd);
        setPin("");
      }}
      className="space-y-5"
    >
      <input type="hidden" name="pin" value={pin} />
      <div className="flex justify-center gap-3" aria-live="polite" aria-label={`${pin.length} dígitos escritos`}>
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full border-2 ${i >= 4 && pin.length <= i ? "opacity-40" : ""}`}
            style={{ borderColor: color, background: i < pin.length ? color : "transparent" }}
          />
        ))}
      </div>

      <div className="mx-auto grid max-w-xs grid-cols-3 gap-3">
        {KEYS.map((k, i) =>
          k ? (
            <button
              key={i}
              type="button"
              onClick={() => press(k)}
              className="h-16 rounded-2xl bg-white text-2xl font-semibold shadow-sm ring-1 ring-line active:bg-crema-2"
              aria-label={k === "⌫" ? "Borrar" : k}
            >
              {k}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>

      <FormMessage state={state} />

      <SubmitButton
        pendingText="Verificando…"
        disabled={pin.length < 4}
        className="btn w-full text-lg"
        style={{ background: color, color: readableTextOn(color) }}
      >
        Entrar
      </SubmitButton>
    </form>
  );
}
