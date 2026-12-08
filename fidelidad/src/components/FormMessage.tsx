import type { ActionState } from "@/lib/types";

export function FormMessage({ state }: { state: ActionState }) {
  if (!state?.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`rounded-xl px-4 py-3 text-sm ${state.ok ? "bg-ok-bg text-ok" : "bg-bad-bg text-bad"}`}
    >
      {state.message}
    </p>
  );
}
