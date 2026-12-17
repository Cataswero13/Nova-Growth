"use client";

import { useState, useId } from "react";
import Link from "next/link";
import { form as copy } from "@/content";
import { openWhatsApp } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { Arrow, Check, Shield, WhatsApp } from "./ui/Icons";

type Data = {
  name: string;
  phone: string;
  email: string;
  business: string;
  industry: string;
  web: string;
  start: string;
  interests: string[];
  day: string;
  time: string;
};

const empty: Data = { name: "", phone: "", email: "", business: "", industry: "", web: "", start: "", interests: [], day: "", time: "" };

type Errors = Partial<Record<keyof Data, string>>;

function validateStep1(d: Data): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = "Escribe tu nombre";
  if (d.phone.replace(/\D/g, "").length < 10) e.phone = "Escribe tu WhatsApp a 10 dígitos";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = "Escribe un correo válido";
  if (d.business.trim().length < 2) e.business = "¿Cómo se llama tu negocio?";
  if (!d.industry) e.industry = "Elige el giro de tu negocio";
  return e;
}

function validateStep2(d: Data): Errors {
  const e: Errors = {};
  if (!d.start) e.start = "Elige cómo quieres empezar";
  if (!d.interests.length) e.interests = "Elige al menos una opción";
  if (!d.day) e.day = "Elige un día";
  if (!d.time) e.time = "Elige un horario";
  return e;
}

export function buildMessage(d: Data): string {
  return [
    `Hola Nova Growth, quiero empezar con: ${d.start}.`,
    `Nombre: ${d.name.trim()}`,
    `WhatsApp: ${d.phone.trim()}`,
    `Correo: ${d.email.trim()}`,
    `Negocio: ${d.business.trim()}`,
    `Giro: ${d.industry}`,
    `Web/Instagram: ${d.web.trim() || "No tengo / no aplica"}`,
    `Me interesa: ${d.interests.join(", ")}`,
    `Horario preferido: ${d.day}, ${d.time}`,
  ].join("\n");
}

const inputCls =
  "w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-[15px] text-white placeholder:text-white/40 outline-none transition focus:border-gold/70 focus:bg-white/[0.07] aria-[invalid=true]:border-red-400/70";

function Field({
  label,
  error,
  children,
  id,
  optional,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  id: string;
  optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-white/80">
        {label} {optional && <span className="text-white/45">(opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

function Chip({
  checked,
  onChange,
  label,
  type,
  name,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  type: "checkbox" | "radio";
  name: string;
}) {
  return (
    <label
      className={`relative flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-[13.5px] transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
        checked ? "border-gold/80 bg-gold/12 text-white" : "border-white/12 bg-white/[0.03] text-white/75 hover:border-white/30"
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span
        className={`grid h-4 w-4 shrink-0 place-items-center ${type === "radio" ? "rounded-full" : "rounded"} border ${
          checked ? "border-gold bg-gold text-night" : "border-white/30"
        }`}
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      {label}
    </label>
  );
}

export default function BookingForm() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [data, setData] = useState<Data>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const uid = useId();

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const next = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validateStep1(data);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`${uid}-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    setStep(2);
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validateStep2(data);
    setErrors(e);
    if (Object.keys(e).length) return;
    track("form_submit", { industry: data.industry, start: data.start, interests: data.interests.join(",") });
    openWhatsApp(buildMessage(data), "formulario");
    setStep(3);
  };

  const id = (k: string) => `${uid}-${k}`;
  const err = (k: keyof Data) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${id(k)}-err` : undefined,
  });

  return (
    <>
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/12 bg-gradient-to-b from-navy/90 to-night/95 p-6 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.8)] backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative">
          <h2 className="font-display text-2xl font-semibold text-white">{copy.title}</h2>
          <p className="mt-1 text-sm text-haze">{copy.subtitle}</p>

          {/* Progreso */}
          <ol className="mt-5 flex items-center gap-3" aria-label="Progreso">
            {copy.steps.map((label, i) => {
              const n = i + 1;
              const done = step > n;
              const current = step === n;
              return (
                <li key={label} className="flex flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
                      done || current ? "bg-gold text-night" : "border border-white/20 text-white/50"
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : n}
                  </span>
                  <span className={`text-xs font-medium ${current ? "text-white" : "text-white/50"}`}>{label}</span>
                  {i === 0 && <span className="h-px flex-1 bg-white/15" />}
                </li>
              );
            })}
          </ol>

          <div className="mt-6">
            
              {step === 1 && (
                <form key="s1"
                  onSubmit={next}
                  noValidate
                  className="step-in grid gap-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nombre" id={id("name")} error={errors.name}>
                      <input id={id("name")} className={inputCls} autoComplete="name" placeholder="Tu nombre" value={data.name} onChange={(e) => set("name", e.target.value)} {...err("name")} />
                    </Field>
                    <Field label="WhatsApp" id={id("phone")} error={errors.phone}>
                      <input id={id("phone")} className={inputCls} type="tel" inputMode="tel" autoComplete="tel" placeholder="55 1234 5678" value={data.phone} onChange={(e) => set("phone", e.target.value)} {...err("phone")} />
                    </Field>
                  </div>
                  <Field label="Correo" id={id("email")} error={errors.email}>
                    <input id={id("email")} className={inputCls} type="email" inputMode="email" autoComplete="email" placeholder="tu@correo.com" value={data.email} onChange={(e) => set("email", e.target.value)} {...err("email")} />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nombre del negocio" id={id("business")} error={errors.business}>
                      <input id={id("business")} className={inputCls} autoComplete="organization" placeholder="Mi negocio" value={data.business} onChange={(e) => set("business", e.target.value)} {...err("business")} />
                    </Field>
                    <Field label="Giro" id={id("industry")} error={errors.industry}>
                      <select
                        id={id("industry")}
                        className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23D4AF37%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10 ${data.industry ? "" : "text-white/40"}`}
                        value={data.industry}
                        onChange={(e) => set("industry", e.target.value)}
                        {...err("industry")}
                      >
                        <option value="" disabled>
                          Elige uno
                        </option>
                        {copy.industries.map((i) => (
                          <option key={i} value={i} className="bg-night text-white">
                            {i}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <Field label="Web o Instagram" id={id("web")} optional>
                    <input id={id("web")} className={inputCls} placeholder="@tunegocio o tunegocio.com" value={data.web} onChange={(e) => set("web", e.target.value)} />
                  </Field>
                  <button type="submit" className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 font-semibold text-night transition hover:bg-gold-light active:scale-[0.98]">
                    Continuar <Arrow className="h-4 w-4" />
                  </button>
                </form>
              )}

              {step === 2 && (
                <form key="s2"
                  onSubmit={submit}
                  noValidate
                  className="step-in grid gap-5"
                >
                  <fieldset>
                    <legend className="mb-2 text-[13px] font-medium text-white/80">¿Cómo quieres empezar? (sin costo)</legend>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {copy.starts.map((o) => (
                        <Chip key={o} type="radio" name="start" label={o} checked={data.start === o} onChange={() => set("start", o)} />
                      ))}
                    </div>
                    {errors.start && <p role="alert" className="mt-1.5 text-xs text-red-300">{errors.start}</p>}
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-[13px] font-medium text-white/80">¿Qué te interesa?</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {copy.interests.map((i) => (
                        <Chip
                          key={i}
                          type="checkbox"
                          name="interests"
                          label={i}
                          checked={data.interests.includes(i)}
                          onChange={() =>
                            set("interests", data.interests.includes(i) ? data.interests.filter((x) => x !== i) : [...data.interests, i])
                          }
                        />
                      ))}
                    </div>
                    {errors.interests && <p role="alert" className="mt-1.5 text-xs text-red-300">{errors.interests}</p>}
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-[13px] font-medium text-white/80">Día preferido para hablar</legend>
                    <div className="grid grid-cols-3 gap-2">
                      {copy.days.map((d) => (
                        <Chip key={d} type="radio" name="day" label={d} checked={data.day === d} onChange={() => set("day", d)} />
                      ))}
                    </div>
                    {errors.day && <p role="alert" className="mt-1.5 text-xs text-red-300">{errors.day}</p>}
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-[13px] font-medium text-white/80">Horario</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {copy.times.map((t) => (
                        <Chip key={t} type="radio" name="time" label={t} checked={data.time === t} onChange={() => set("time", t)} />
                      ))}
                    </div>
                    {errors.time && <p role="alert" className="mt-1.5 text-xs text-red-300">{errors.time}</p>}
                  </fieldset>
                  <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button type="button" onClick={() => setStep(1)} className="rounded-full border border-white/20 px-5 py-3.5 text-sm font-semibold text-white/80 transition hover:border-white/40">
                      Atrás
                    </button>
                    <button type="submit" className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 font-semibold text-night transition hover:bg-gold-light active:scale-[0.98]">
                      <WhatsApp className="h-5 w-5" /> {copy.submit}
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <div key="s3" className="step-in py-6 text-center" role="status">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold/15 text-gold">
                    <Check className="h-7 w-7" />
                  </span>
                  <p className="mt-4 font-display text-xl font-semibold text-white">¡Listo, {data.name.split(" ")[0]}!</p>
                  <p className="mt-2 text-sm text-haze">
                    Se abrió WhatsApp con tus datos. Solo presiona <strong className="text-white">Enviar</strong> y te confirmamos por ahí.
                  </p>
                  <button
                    type="button"
                    onClick={() => openWhatsApp(buildMessage(data), "formulario-reintento")}
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-3 text-sm font-semibold text-gold-light hover:bg-gold/10"
                  >
                    <WhatsApp className="h-4 w-4" /> ¿No se abrió? Abrir WhatsApp
                  </button>
                </div>
              )}
            
          </div>

          <p className="mt-5 flex items-start gap-2 text-[12px] leading-relaxed text-white/55">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-gold/80" />
            <span>
              {copy.privacyNote}{" "}
              <Link href="/aviso-de-privacidad" className="underline underline-offset-2 hover:text-white">
                Ver aviso
              </Link>
            </span>
          </p>
        </div>
      </div>
    </>
  );
}
