"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { BusinessLogo } from "@/components/BusinessLogo";
import { CheckIcon, ChevronDownIcon, PlusIcon } from "@/components/icons";
import { switchBusiness } from "./actions";

type Item = { id: string; name: string; logo_url: string | null; color: string; niche: string };

/**
 * Nombre del negocio arriba del panel. Al tocarlo se despliegan los negocios de la cuenta
 * para cambiar entre ellos, y la opción de agregar otro.
 */
export function BusinessSwitcher({ current, businesses }: { current: Item; businesses: Item[] }) {
  const ref = useRef<HTMLDetailsElement>(null);

  // Al cambiar de negocio, el menú se cierra solo.
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [current.id]);

  // Cierra el menú al tocar fuera o con Escape.
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="group relative min-w-0 flex-1">
      <summary className="-mx-2 flex cursor-pointer list-none items-center gap-3 rounded-xl px-2 py-1 hover:bg-crema-2 [&::-webkit-details-marker]:hidden">
        <BusinessLogo name={current.name} logoUrl={current.logo_url} color={current.color} size={40} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1">
            <span className="truncate font-bold leading-tight">{current.name}</span>
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-180" />
          </span>
          <span className="block text-xs text-muted">
            {businesses.length > 1 ? `Panel del dueño · ${businesses.length} negocios` : "Panel del dueño"}
          </span>
        </span>
      </summary>

      <div className="absolute left-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-lg">
        <p className="px-4 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-muted">Tus negocios</p>
        <ul className="max-h-80 overflow-y-auto">
          {businesses.map((b) => (
            <li key={b.id}>
              {b.id === current.id ? (
                <div className="flex items-center gap-3 bg-crema px-4 py-2.5" aria-current="true">
                  <BusinessLogo name={b.name} logoUrl={b.logo_url} color={b.color} size={32} />
                  <Labels b={b} />
                  <CheckIcon className="h-5 w-5 shrink-0 text-cafe" />
                </div>
              ) : (
                <form action={switchBusiness.bind(null, b.id)}>
                  <SwitchButton>
                    <BusinessLogo name={b.name} logoUrl={b.logo_url} color={b.color} size={32} />
                    <Labels b={b} />
                  </SwitchButton>
                </form>
              )}
            </li>
          ))}
        </ul>
        <Link
          href="/bienvenida?nuevo=1"
          className="flex items-center gap-3 border-t border-line px-4 py-3 font-medium text-cafe hover:bg-crema-2"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full border border-dashed border-cafe/50">
            <PlusIcon className="h-4 w-4" />
          </span>
          Agregar otro negocio
        </Link>
      </div>
    </details>
  );
}

function Labels({ b }: { b: Item }) {
  return (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate text-sm font-semibold">{b.name}</span>
      <span className="block truncate text-xs text-muted">{b.niche}</span>
    </span>
  );
}

function SwitchButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full items-center gap-3 px-4 py-2.5 hover:bg-crema-2 disabled:opacity-60"
    >
      {children}
      {pending && <span className="text-xs text-muted">Abriendo…</span>}
    </button>
  );
}
