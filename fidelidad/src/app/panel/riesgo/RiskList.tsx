"use client";

import { useState, useTransition } from "react";
import { saveWinbackMessage } from "@/app/panel/actions";
import { FormMessage } from "@/components/FormMessage";
import { WhatsAppIcon } from "@/components/icons";
import { formatDate, formatPhone, plural } from "@/lib/format";
import { TEMPLATE_PLACEHOLDERS, buildWhatsAppLink, fillTemplate } from "@/lib/integrations/messaging";
import type { ActionState, RiskCustomer } from "@/lib/types";

type Group = "15" | "30";

export function RiskList({
  groups,
  template: initialTemplate,
  business,
}: {
  groups: Record<Group, RiskCustomer[]>;
  template: string;
  business: { id: string; name: string; stamps_required: number; reward_text: string; timezone: string };
}) {
  const [tab, setTab] = useState<Group>("15");
  const [template, setTemplate] = useState(initialTemplate);
  const [openId, setOpenId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [contacted, setContacted] = useState<Set<string>>(new Set());
  const [saveState, setSaveState] = useState<ActionState>(null);
  const [saving, startSaving] = useTransition();

  const personalize = (c: RiskCustomer) =>
    fillTemplate(template, {
      nombre: c.name.split(" ")[0],
      negocio: business.name,
      sellos: Math.min(c.stamps_count, business.stamps_required),
      faltan: Math.max(0, business.stamps_required - c.stamps_count),
      recompensa: business.reward_text,
    });

  const list = groups[tab];

  return (
    <div className="space-y-4">
      <details className="panel group">
        <summary className="cursor-pointer list-none font-semibold">
          ✏️ Mensaje prellenado <span className="text-sm font-normal text-muted">(toca para editar)</span>
        </summary>
        <div className="mt-3 space-y-3">
          <textarea
            value={template}
            onChange={(e) => {
              setTemplate(e.target.value);
              setDrafts({});
            }}
            rows={4}
            maxLength={600}
            className="input h-auto py-3 leading-relaxed"
            aria-label="Plantilla del mensaje"
          />
          <p className="text-xs text-muted">
            Puedes usar: {TEMPLATE_PLACEHOLDERS.join(" ")}. Cada mensaje se puede ajustar antes de enviarlo.
          </p>
          <FormMessage state={saveState} />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={saving}
            onClick={() => startSaving(async () => setSaveState(await saveWinbackMessage(business.id, template)))}
          >
            {saving ? "Guardando…" : "Guardar como predeterminado"}
          </button>
        </div>
      </details>

      <div role="tablist" className="grid grid-cols-2 gap-1 rounded-xl bg-crema-2 p-1">
        {(["15", "30"] as Group[]).map((g) => (
          <button
            key={g}
            role="tab"
            type="button"
            aria-selected={tab === g}
            onClick={() => setTab(g)}
            className={`rounded-lg py-2 text-sm font-semibold ${tab === g ? "bg-white shadow-sm" : "text-muted"}`}
          >
            {g === "15" ? "15–29 días" : "30+ días"} ({groups[g].length})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="panel text-center text-muted">
          {tab === "15" ? "Nadie lleva entre 15 y 29 días sin venir. 🙌" : "Nadie lleva más de 30 días sin venir. 🙌"}
        </p>
      ) : (
        <ul className="space-y-2">
          {list.map((c) => {
            const open = openId === c.id;
            const text = drafts[c.id] ?? personalize(c);
            return (
              <li key={c.id} className="panel p-4">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {c.name} {contacted.has(c.id) && <span className="text-xs text-ok">· contactado</span>}
                    </p>
                    <p className="text-xs text-muted">
                      {c.days_since} días sin venir · {Math.min(c.stamps_count, business.stamps_required)}/
                      {business.stamps_required} sellos · {plural(c.visits, "visita")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : c.id)}
                    className="btn btn-sm shrink-0 bg-[#1f7a4d] text-white hover:bg-[#17603c]"
                    aria-expanded={open}
                  >
                    <WhatsAppIcon className="h-4 w-4" /> {open ? "Cerrar" : "Escribir"}
                  </button>
                </div>
                {open && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs text-muted">
                      {formatPhone(c.whatsapp)} · última visita {formatDate(c.last_visit_at, business.timezone)}
                    </p>
                    <textarea
                      value={text}
                      onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: e.target.value }))}
                      rows={4}
                      className="input h-auto py-3 leading-relaxed"
                      aria-label={`Mensaje para ${c.name}`}
                    />
                    <a
                      href={buildWhatsAppLink(c.whatsapp, text)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setContacted((s) => new Set(s).add(c.id))}
                      className="btn w-full bg-[#1f7a4d] text-white hover:bg-[#17603c]"
                    >
                      <WhatsAppIcon className="h-5 w-5" /> Abrir WhatsApp
                    </a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
