"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createBusiness, setBusinessLogo, updateBusiness } from "@/app/panel/actions";
import { BusinessLogo } from "@/components/BusinessLogo";
import { FormMessage } from "@/components/FormMessage";
import { StampGrid } from "@/components/StampGrid";
import { readableTextOn } from "@/lib/color";
import { COUNTRY_CODES, TIMEZONES } from "@/lib/constants";
import { resizeImage } from "@/lib/image";
import { slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/client";
import type { ActionState, Business } from "@/lib/types";

const COLORS = ["#6f4e37", "#7c4a2d", "#a0522d", "#1f3a2e", "#2f4858", "#8a2846", "#b45309", "#1e3a8a", "#111827"];

type Initial = Pick<
  Business,
  "name" | "slug" | "color" | "stamps_required" | "reward_text" | "timezone" | "country_code" | "logo_url"
> & { id?: string };

const EMPTY: Initial = {
  name: "",
  slug: "",
  color: COLORS[0],
  stamps_required: 8,
  reward_text: "Un café gratis",
  timezone: "America/Mexico_City",
  country_code: "52",
  logo_url: null,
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
  const [logoPreview, setLogoPreview] = useState<string | null>(initial.logo_url);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const effectiveSlug = slugTouched ? slug : slugify(name);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.delete("logo");
    formData.set("slug", effectiveSlug);
    setState(null);

    startTransition(async () => {
      const res = mode === "create" ? await createBusiness(formData) : await updateBusiness(formData);
      if (!res.ok || !res.id) {
        setState({ ok: false, message: res.message });
        return;
      }

      if (logoFile) {
        try {
          const { blob, ext } = await resizeImage(logoFile);
          const supabase = createClient();
          const path = `${res.id}/logo-${Date.now()}.${ext}`;
          const up = await supabase.storage
            .from("logos")
            .upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
          if (up.error) throw up.error;
          const url = supabase.storage.from("logos").getPublicUrl(path).data.publicUrl;
          const saved = await setBusinessLogo(url);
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

  const removeLogo = () =>
    startTransition(async () => {
      setLogoFile(null);
      setLogoPreview(null);
      if (mode === "edit") {
        await setBusinessLogo(null);
        router.refresh();
      }
    });

  const onColor = readableTextOn(color);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Vista previa */}
      <div className="overflow-hidden rounded-3xl shadow-md" style={{ background: color, color: onColor }}>
        <div className="flex items-center gap-3 px-5 pt-5">
          <BusinessLogo name={name || "Tu café"} logoUrl={logoPreview} color={color} size={48} />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{name || "Tu cafetería"}</p>
            <p className="text-sm opacity-85">Vista previa de la tarjeta</p>
          </div>
        </div>
        <div className="mx-4 my-4 rounded-2xl bg-white p-4 text-ink">
          <StampGrid filled={Math.min(3, stamps)} total={stamps} color={color} size="sm" />
          <p className="mt-3 text-center text-sm text-muted">
            3 de {stamps} sellos · <strong className="text-ink">{reward || "tu recompensa"}</strong>
          </p>
        </div>
      </div>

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
            placeholder="Café La Esquina"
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
              placeholder="cafe-la-esquina"
            />
          </div>
          <p className="hint break-all">
            {siteUrl}/n/{effectiveSlug || "…"}
            {mode === "edit" && " · Si la cambias, los QR impresos dejarán de funcionar."}
          </p>
        </div>

        <div>
          <span className="label">Logo</span>
          <div className="flex items-center gap-3">
            <BusinessLogo name={name || "Tu café"} logoUrl={logoPreview} color={color} size={56} />
            <label className="btn btn-secondary btn-sm cursor-pointer">
              {logoPreview ? "Cambiar" : "Subir logo"}
              <input
                type="file"
                name="logo"
                accept="image/png,image/jpeg,image/webp"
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
          <p className="hint">PNG, JPG o WebP. Se ajusta solo a 512 px.</p>
        </div>

        <div>
          <span className="label">Color de la tarjeta</span>
          <div className="flex flex-wrap items-center gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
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
                onChange={(e) => setColor(e.target.value)}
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
              onChange={(e) => setStamps(Number(e.target.value))}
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
              onChange={(e) => setReward(e.target.value)}
              className="input"
              placeholder="Un café gratis"
            />
          </div>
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
