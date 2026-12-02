/* Sitio de EJEMPLO ficticio: negocio local (clínica dental). */
export default function LocalBusinessSite({ m = false }: { m?: boolean }) {
  const blue = "#1E5BD8";
  const soft = "#EAF1FF";
  const services = [
    ["Limpieza dental", "Desde $650"],
    ["Blanqueamiento", "Desde $2,900"],
    ["Ortodoncia", "Valoración gratis"],
    ["Urgencias", "Mismo día"],
  ];
  const hours = [
    ["Lunes a viernes", "9:00 – 20:00"],
    ["Sábado", "9:00 – 14:00"],
    ["Domingo", "Cerrado"],
  ];
  return (
    <div className="bg-white text-[#0B1B3A]">
      <div className="py-2 text-center text-[13px] text-white" style={{ background: blue }}>
        Agenda por WhatsApp · Estacionamiento gratuito
      </div>
      <div className={`flex items-center justify-between ${m ? "px-5 py-4" : "px-14 py-5"}`}>
        <span className="font-display text-[22px] font-bold">
          Sonríe<span style={{ color: blue }}>+</span>
        </span>
        {!m && (
          <span className="flex gap-8 text-[15px] text-black/60">
            <span>Servicios</span>
            <span>Precios</span>
            <span>Ubicación</span>
            <span>Preguntas</span>
          </span>
        )}
        <span className="rounded-full bg-[#25D366] px-5 py-2.5 text-[14px] font-semibold text-white">WhatsApp</span>
      </div>

      <div className={`${m ? "mx-5 p-7" : "mx-14 grid grid-cols-[1.1fr_0.9fr] items-center gap-10 p-14"} rounded-[32px]`} style={{ background: soft }}>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em]" style={{ color: blue }}>
            Clínica dental en tu colonia
          </p>
          <div className={`mt-4 font-display font-bold leading-[1.02] tracking-tight ${m ? "text-[40px]" : "text-[66px]"}`}>Tu sonrisa, en buenas manos.</div>
          <p className="mt-5 max-w-md text-[17px] text-black/60">Atención cercana, precios claros y citas el mismo día.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <span className="rounded-full px-7 py-4 text-[15px] font-semibold text-white" style={{ background: blue }}>
              Agendar cita
            </span>
            <span className="rounded-full border border-black/15 bg-white px-7 py-4 text-[15px] font-semibold">Cómo llegar</span>
          </div>
        </div>
        <div className={`relative ${m ? "mt-8 h-[220px]" : "h-[360px]"}`}>
          <div className="absolute inset-0 rounded-[28px]" style={{ background: `linear-gradient(160deg, #6fa0ff, ${blue})` }} />
          <div className="absolute bottom-0 left-1/2 h-[72%] w-[50%] -translate-x-1/2 rounded-t-[160px] bg-white/90" />
          <div className="absolute left-1/2 top-[16%] h-[22%] w-[20%] -translate-x-1/2 rounded-full bg-[#f0c9a8]" />
          <div className="absolute -left-3 bottom-8 rounded-2xl bg-white px-5 py-4 shadow-xl">
            <p className="text-[12px] text-black/50">Próxima cita disponible</p>
            <p className="text-[16px] font-semibold">Hoy · 17:30</p>
          </div>
        </div>
      </div>

      <div className={m ? "px-5 py-10" : "px-14 py-16"}>
        <div className={`font-display font-bold ${m ? "text-[26px]" : "text-[38px]"}`}>Servicios y precios</div>
        <div className={`mt-6 grid gap-4 ${m ? "grid-cols-2" : "grid-cols-4"}`}>
          {services.map(([t, p]) => (
            <div key={t} className="rounded-2xl border border-black/[0.07] p-5">
              <div className="h-10 w-10 rounded-xl" style={{ background: soft }} />
              <p className="mt-4 text-[16px] font-semibold">{t}</p>
              <p className="mt-1 text-[14px] font-semibold" style={{ color: blue }}>
                {p}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className={m ? "px-5 pb-12" : "grid grid-cols-2 gap-5 px-14 pb-20"}>
        <div className={`relative overflow-hidden rounded-3xl bg-[#E8EEF5] ${m ? "h-[220px]" : "h-[300px]"}`}>
          <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "linear-gradient(#cfd9e6 2px, transparent 2px), linear-gradient(90deg, #cfd9e6 2px, transparent 2px)", backgroundSize: "56px 56px" }} />
          <div className="absolute left-[30%] top-0 h-full w-5 rotate-12 bg-white" />
          <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full rounded-br-none rotate-45 shadow-lg" style={{ background: blue }} />
        </div>
        <div className={`rounded-3xl p-7 text-white ${m ? "mt-5" : ""}`} style={{ background: "#0B1B3A" }}>
          <div className="font-display text-[24px] font-semibold">Horarios</div>
          {hours.map(([d, h]) => (
            <div key={d} className="mt-4 flex justify-between border-b border-white/10 pb-3 text-[15px]">
              <span className="text-white/70">{d}</span>
              <span className="font-semibold">{h}</span>
            </div>
          ))}
          <span className="mt-6 block rounded-full bg-[#25D366] py-3.5 text-center text-[15px] font-semibold">Escríbenos por WhatsApp</span>
        </div>
      </div>
      <div className="px-14 py-8 text-center text-[13px] text-black/40">Sonríe+ · Concepto de ejemplo</div>
    </div>
  );
}
