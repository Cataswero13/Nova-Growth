"use client";

import { useActionState, useState, useTransition } from "react";
import { createStaff, deleteStaff, setStaffActive, setStaffPin } from "@/app/panel/actions";
import { FormMessage } from "@/components/FormMessage";
import { SubmitButton } from "@/components/SubmitButton";

type Staff = { id: string; name: string; active: boolean; created_at: string };

const pinInputProps = {
  name: "pin",
  required: true,
  inputMode: "numeric" as const,
  pattern: "[0-9]{4,6}",
  minLength: 4,
  maxLength: 6,
  autoComplete: "off",
  className: "input font-mono tracking-[0.3em]",
};

export function NewStaffForm({ businessId }: { businessId: string }) {
  const [state, action] = useActionState(createStaff, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="business_id" value={businessId} />
      <div className="grid grid-cols-[1fr_8rem] gap-2">
        <div>
          <label htmlFor="staff-name" className="label">Nombre</label>
          <input id="staff-name" name="name" defaultValue={state?.fields?.name} required maxLength={40} className="input" placeholder="Ana" />
        </div>
        <div>
          <label htmlFor="staff-pin" className="label">PIN</label>
          <input id="staff-pin" {...pinInputProps} placeholder="••••" />
        </div>
      </div>
      <p className="hint">PIN de 4 a 6 números, distinto para cada persona: así sabrás quién dio cada sello.</p>
      <FormMessage state={state} />
      <SubmitButton pendingText="Agregando…">Agregar al equipo</SubmitButton>
    </form>
  );
}

function PinForm({ staffId, onDone }: { staffId: string; onDone: () => void }) {
  const [state, action] = useActionState(setStaffPin.bind(null, staffId), null);
  return (
    <form action={action} className="mt-3 space-y-2">
      <div className="flex gap-2">
        <input {...pinInputProps} aria-label="Nuevo PIN" placeholder="Nuevo PIN" />
        <SubmitButton className="btn btn-primary shrink-0" pendingText="…">Guardar</SubmitButton>
        <button type="button" onClick={onDone} className="btn btn-ghost shrink-0">✕</button>
      </div>
      <FormMessage state={state} />
    </form>
  );
}

export function StaffList({ staff }: { staff: Staff[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (staff.length === 0) return <p className="text-sm text-muted">Todavía no agregas a nadie.</p>;

  return (
    <ul className="divide-y divide-line">
      {staff.map((s) => (
        <li key={s.id} className="py-3">
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <p className={`truncate font-medium ${s.active ? "" : "text-muted line-through"}`}>{s.name}</p>
              <p className="text-xs text-muted">{s.active ? "Activo" : "Sin acceso"}</p>
            </div>
            <button type="button" onClick={() => setEditing(editing === s.id ? null : s.id)} className="btn btn-ghost btn-sm">
              PIN
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => startTransition(() => setStaffActive(s.id, !s.active))}
              className="btn btn-secondary btn-sm"
            >
              {s.active ? "Pausar" : "Activar"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (confirm(`¿Eliminar a ${s.name}? Su historial de sellos se conserva.`))
                  startTransition(() => deleteStaff(s.id));
              }}
              className="btn btn-ghost btn-sm text-bad"
              aria-label={`Eliminar a ${s.name}`}
            >
              ✕
            </button>
          </div>
          {editing === s.id && <PinForm staffId={s.id} onDone={() => setEditing(null)} />}
        </li>
      ))}
    </ul>
  );
}
