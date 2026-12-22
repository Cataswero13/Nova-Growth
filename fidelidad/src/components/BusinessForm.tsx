"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createBusiness, setBusinessLogo, updateBusiness } from "@/app/panel/actions";
import { BusinessLogo } from "@/components/BusinessLogo";
import { NicheIcon } from "@/components/NicheIcon";
import { FormMessage } from "@/components/FormMessage";
import { StampGrid } from "@/components/StampGrid";
import { cleanMidRewards } from "@/lib/rewards";
import { readableTextOn } from "@/lib/color";
import { COUNTRY_CODES, TIMEZONES } from "@/lib/constants";
import { suggestLogoFit } from "@/lib/image";
import { uploadLogo } from "@/lib/logo-upload";
import { getNiche, NICHES, OTHER_NICHE } from "@/lib/niches";
import { slugify } from "@/lib/slug";
import { MAX_MID_REWARDS, type ActionState, type Business, type MidReward } from "@/lib/types";

const COLORS = ["#6f4e37", "#7c4a2d", "#a0522d", "#1f3a2e", "#2f4858", "#8a2846", "#b45309", "#1e3a8a", "#111827"];

type Initial = Pick<
  Business,
  | "name"
  | "slug"
  | "color"
  | "stamps_required"
  | "reward_text"
  | "timezone"
  | "country_code"
  | "logo_url"
  | "category"
  | "category_label"
> & { id?: string; mid_rewards?: MidReward[] };

const EMPTY: Initial = {
  name: "",
  slug: "",
  color: COLORS[0],
  stamps_required: 8,
  reward_text: "",
  timezone: "America/Mexico_City",
  country_code: "52",
  logo_url: null,
  category: "",
  category_label: null,
};

export function BusinessForm({
  mode,
  initial = EMPTY,
  siteUrl,
}: {
  mode: "create" | "edit";
  initial?: Initial;
  siteUrl: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<ActionState>(null);
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [color, setColor] = useState(initial.color);
  const [stamps, setStamps] = useState(initial.stamps_required);
  const [reward, setReward] = useState(initial.reward_text);
  const [mids, setMids] = useState<MidReward[]>(initial.mid_rewards ?? []);
  const [logoPreview, setLogoPreview] = useState<string | null>(initial.logo_url);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [category, setCategory] = useState(initial.category);
  const [customLabel, setCustomLabel] = useState(initial.category_label ?? "");
  // Al crear, elegir un giro rellena color, sellos y recompensa sugeridos hasta que la persona los cambie.
  const [touched, setTouched] = useState({ color: mode === "edit", stamps: mode === "edit", reward: mode === "edit" });
  const niche = getNiche(category, customLabel);

  const pickNiche = (key: string) => {
    setCategory(key);
    const n = getNiche(key);
    if (!touched.color) setColor(n.color);
    if (!touched.stamps) setStamps(n.stamps);
    if (!touched.reward) setReward(n.reward);
  };

  const effectiveSlug = slugTouched ? slug : slugify(name);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.delete("logo");
    formData.set("slug", effectiveSlug);
    setState(null);
    if (!category) {
      setState({ ok: false, message: "Elige a qué se dedica tu negocio." });
      return;
    }

    startTransition(async () => {
      const res = mode === "create" ? await createBusiness(formData) : await updateBusiness(formData);
      if (!res.ok || !res.id) {
        setState({ ok: false, message: res.message });
        return;
      }

      if (logoFile) {
        try {
          const url = await uploadLogo(res.id, logoFile, await suggestLogoFit(logoFile));
          const saved = await setBusinessLogo(res.id, url);
          if (!saved.ok) throw new Error(saved.message);
          setLogoFile(null);
        } catch (err) {
          setState({
            ok: false,
            message: `Se guardó el negocio, pero no el logo: ${err instanceof Error ? err.message : "error"}.`,
          });
          if (mode === "create") router.push("/panel/ajustes");
          return;
        }
      }

      if (mode === "create") {
        router.push("/panel?bienvenida=1");
      } else {
        setState({ ok: true, message: res.message ?? "Cambios guardados." });
        router.refresh();
      }
    });
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
  };

  const onColor = readableTextOn(color);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Vista previa */}
      <div className="overflow-hidden rounded-3xl shadow-md" style={{ background: color, color: onColor }}>
        <div className="flex items-center gap-3 px-5 pt-5">
          <BusinessLogo
            name={name || "Tu negocio"}
            logoUrl={mode === "edit" ? initial.logo_url : logoPreview}
            color={color}
            size={48}
          />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{name || "Tu negocio"}</p>
            <p className="text-sm opacity-85">Vista previa de la tarjeta</p>
          </div>
        </div>
        <div className="mx-4 my-4 rounded-2xl bg-white p-4 text-ink">
          <StampGrid
            filled={Math.min(3, stamps)}
            total={stamps}
            color={color}
            size="sm"
            icon={niche.icon}
            giftsAt={cleanMidRewards(mids, stamps).map((m) => m.at)}
          />
          <p className="mt-3 text-center text-sm text-muted">
            3 de {stamps} sellos · <strong className="text-ink">{reward || "tu recompensa"}</strong>
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="label">¿A qué se dedica tu negocio?</legend>
        <input type="hidden" name="category" value={category} />
        {initial.id && <input type="hidden" name="business_id" value={initial.id} />}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {[...NICHES, OTHER_NICHE].map((n) => {
            const active = category === n.key;
            return (
              <button
                key={n.key}
                type="button"
                onClick={() => pickNiche(n.key)}
                aria-pressed={active}
                title={n.hint}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2.5 text-center text-xs font-medium leading-tight transition ${
                  active ? "border-transparent text-white shadow-sm" : "border-line bg-white text-ink hover:border-cafe/40"
                }`}
                style={active ? { background: color, color: onColor } : undefined}
              >
                <NicheIcon icon={n.icon} className="h-6 w-6" />
                {n.label}
              </button>
            );
          })}
        </div>
        {category === "otro" ? (
          <div className="mt-3">
            <label htmlFor="category_label" className="label">Escribe tu giro</label>
            <input
              id="category_label"
              name="category_label"
              required
              minLength={2}
              maxLength={40}
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              className="input"
              placeholder="Ej. Tatuajes, óptica, papelería…"
            />
          </div>
        ) : (
          category && <p className="hint">{niche.hint}</p>
        )}
      </fieldset>

      <fieldset className="space-y-4">
        <div>
          <label htmlFor="name" className="label">Nombre del negocio</label>
          <input
            id="name"
            name="name"
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Como lo conocen tus clientes"
          />
        </div>

        <div>
          <label htmlFor="slug" className="label">Dirección de tu página</label>
          <div className="flex items-center overflow-hidden rounded-xl border border-line bg-white focus-within:border-cafe focus-within:ring-2 focus-within:ring-cafe/20">
            <span className="shrink-0 pl-4 text-sm text-muted">/n/</span>
            <input
              id="slug"
              value={effectiveSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
              }}
              required
              minLength={3}
              maxLength={40}
              className="h-12 w-full bg-transparent pr-4 text-base outline-none"
              autoCapitalize="none"
              placeholder="mi-negocio"
            />
          </div>
          <p className="hint break-all">
            {siteUrl}/n/{effectiveSlug || "…"}
            {mode === "edit" && " · Si la cambias, los QR impresos dejarán de funcionar."}
          </p>
        </div>

        {mode === "create" && (
          <div>
            <span className="label">Logo (opcional)</span>
            <div className="flex items-center gap-3">
              <BusinessLogo name={name || "Tu negocio"} logoUrl={logoPreview} color={color} size={56} />
              <label className="btn btn-secondary btn-sm cursor-pointer">
                {logoPreview ? "Cambiar" : "Subir logo"}
                <input
                  type="file"
                  name="logo"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setLogoFile(file);
                    if (file) setLogoPreview(URL.createObjectURL(file));
                  }}
                />
              </label>
              {logoPreview && (
                <button type="button" onClick={removeLogo} className="btn btn-ghost btn-sm">
                  Quitar
                </button>
              )}
            </div>
            <p className="hint">Tómale foto o elige una imagen. Lo puedes cambiar después en Ajustes.</p>
          </div>
        )}

        <div>
          <span className="label">Color de la tarjeta</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setColor(c);
                  setTouched((t) => ({ ...t, color: true }));
                }}
                aria-label={`Color ${c}`}
                aria-pressed={color === c}
                className={`h-9 w-9 rounded-full ring-offset-2 ${color === c ? "ring-2 ring-ink" : ""}`}
                style={{ background: c }}
              />
            ))}
            <label
              className={`relative grid h-9 w-9 cursor-pointer place-items-center rounded-full ring-offset-2 ${
                COLORS.includes(color) ? "" : "ring-2 ring-ink"
              }`}
              style={{ background: "conic-gradient(#e11d48, #f59e0b, #16a34a, #0ea5e9, #7c3aed, #e11d48)" }}
              title="Otro color"
            >
              <span className="h-5 w-5 rounded-full border-2 border-white" style={{ background: color }} />
              <input
                type="color"
                name="color"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  setTouched((t) => ({ ...t, color: true }));
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Elegir otro color"
              />
            </label>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <div className="grid grid-cols-[7rem_1fr] gap-3">
          <div>
            <label htmlFor="stamps_required" className="label">Sellos</label>
            <select
              id="stamps_required"
              name="stamps_required"
              value={stamps}
              onChange={(e) => {
                const n = Number(e.target.value);
                setStamps(n);
                // Un regalo intermedio no puede quedar en el último sello o después.
                setMids((list) => list.map((m) => (m.at >= n ? { ...m, at: n - 1 } : m)));
                setTouched((t) => ({ ...t, stamps: true }));
              }}
              className="input"
            >
              {Array.from({ length: 18 }, (_, i) => i + 3).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="reward_text" className="label">Recompensa</label>
            <input
              id="reward_text"
              name="reward_text"
              required
              maxLength={120}
              value={reward}
              onChange={(e) => {
                setReward(e.target.value);
                setTouched((t) => ({ ...t, reward: true }));
              }}
              className="input"
              placeholder={niche.reward}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-line p-3">
          <p className="font-medium">🎁 Regalos a mitad de la tarjeta <span className="font-normal text-muted">(opcional)</span></p>
          <p className="hint mt-0.5">
            Ej. con 10 sellos: un regalo en el sello 5 y la recompensa de arriba en el 10. Los sellos siguen sumando aunque
            el cliente no lo pida en ese momento.
          </p>
          <input type="hidden" name="mid_rewards" value={JSON.stringify(cleanMidRewards(mids, stamps))} />
          <ul className="mt-3 space-y-2">
            {mids.map((m, i) => (
              <li key={i} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-2">
                <select
                  aria-label="Sello del regalo"
                  value={m.at}
                  onChange={(e) => setMids((list) => list.map((x, j) => (j === i ? { ...x, at: Number(e.target.value) } : x)))}
                  className="input px-2"
                >
                  {Array.from({ length: Math.max(0, stamps - 1) }, (_, k) => k + 1).map((n) => (
                    <option key={n} value={n}>Sello {n}</option>
                  ))}
                </select>
                <input
                  aria-label="Regalo"
                  value={m.text}
                  maxLength={80}
                  onChange={(e) => setMids((list) => list.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                  className="input"
                  placeholder="Ej. Un pan dulce"
                />
                <button
                  type="button"
                  onClick={() => setMids((list) => list.filter((_, j) => j !== i))}
                  className="btn btn-ghost btn-sm text-bad"
                  aria-label="Quitar regalo"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          {mids.length < MAX_MID_REWARDS && stamps > 2 && (
            <button
              type="button"
              onClick={() =>
                setMids((list) => {
                  const used = new Set(list.map((m) => m.at));
                  const half = Math.floor(stamps / 2);
                  const at = [half, ...Array.from({ length: stamps - 1 }, (_, k) => k + 1)].find((n) => n >= 1 && !used.has(n)) ?? 1;
                  return [...list, { at, text: "" }];
                })
              }
              className="btn btn-secondary btn-sm mt-3"
            >
              + Agregar regalo a mitad
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="timezone" className="label">Zona horaria</label>
            <select id="timezone" name="timezone" defaultValue={initial.timezone} className="input px-3">
              {TIMEZONES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="country_code" className="label">Lada de clientes</label>
            <select id="country_code" name="country_code" defaultValue={initial.country_code} className="input px-3">
              {COUNTRY_CODES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>
      </fieldset>

      <FormMessage state={state} />

      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Guardando…" : mode === "create" ? "Crear mi tarjeta" : "Guardar cambios"}
      </button>
    </form>
  );
}
