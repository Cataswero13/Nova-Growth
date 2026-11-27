/* Sitio de EJEMPLO ficticio: estudio fitness. Todo hecho con HTML/CSS. */
export default function GymSite({ m = false }: { m?: boolean }) {
  const lime = "#C8F135";
  const classes = [
    ["06:00", "Funcional", "Ana", "8 lugares"],
    ["07:30", "Spinning", "Luis", "3 lugares"],
    ["18:00", "HIIT", "Carla", "Lleno"],
    ["19:30", "Yoga Flow", "Sofía", "10 lugares"],
  ];
  const plans = [
    ["Básico", "$599", ["Acceso a sala", "2 clases por semana"]],
    ["Ilimitado", "$899", ["Todas las clases", "App de reservas", "Evaluación física"]],
    ["Premium", "$1,290", ["Todo lo anterior", "Coach personal", "Plan de nutrición"]],
  ] as const;
  return (
    <div className="bg-[#0A0A0B] font-sans text-white">
      <div className={`flex items-center justify-between ${m ? "px-5 py-4" : "px-14 py-6"}`}>
        <span className="font-display text-[22px] font-bold tracking-tight">
          PULSO<span style={{ color: lime }}>.</span>
        </span>
        {!m && (
          <span className="flex gap-9 text-[15px] text-white/70">
            <span>Clases</span>
            <span>Horarios</span>
            <span>Membresías</span>
            <span>Coaches</span>
          </span>
        )}
        <span className="rounded-full px-5 py-2.5 text-[14px] font-bold text-black" style={{ background: lime }}>
          Reservar
        </span>
      </div>

      <div className={`relative overflow-hidden ${m ? "px-5 pb-12 pt-6" : "px-14 pb-24 pt-16"}`}>
        <div className="absolute -right-20 top-0 h-[520px] w-[520px] rounded-full opacity-60 blur-[90px]" style={{ background: `radial-gradient(circle, ${lime}55, transparent 70%)` }} />
        <div className={`relative ${m ? "" : "grid grid-cols-[1.2fr_1fr] items-center gap-10"}`}>
          <div>
            <span className="rounded-full border border-white/20 px-3 py-1 text-[12px] uppercase tracking-[0.2em] text-white/70">Primera clase gratis</span>
            <div className={`mt-6 font-display font-bold leading-[0.92] tracking-[-0.03em] ${m ? "text-[52px]" : "text-[104px]"}`}>
              ENTRENA
              <br />
              CON <span style={{ color: lime }}>PROPÓSITO</span>
            </div>
            <p className={`mt-6 text-white/65 ${m ? "text-[15px]" : "max-w-md text-[18px]"}`}>Clases grupales con coaches certificados. Reserva tu lugar en 10 segundos.</p>
            <div className="mt-8 flex gap-3">
              <span className="rounded-full px-7 py-4 text-[15px] font-bold text-black" style={{ background: lime }}>
                Reservar clase
              </span>
              <span className="rounded-full border border-white/25 px-7 py-4 text-[15px]">Ver horarios</span>
            </div>
          </div>
          {/* "foto" abstracta */}
          <div className={`relative ${m ? "mt-10 h-[260px]" : "h-[440px]"} overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1d1f24] to-[#0f1012]`}>
            <div className="absolute inset-x-10 bottom-0 top-14 rounded-t-[200px] bg-gradient-to-b from-[#2a2d33] to-[#141518]" />
            <div className="absolute left-1/2 top-[22%] h-24 w-24 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#3a3e46] to-[#22252a]" />
            <div className="absolute bottom-10 left-8 h-3 w-[40%] rounded-full" style={{ background: lime }} />
            <div className="absolute bottom-6 right-6 rounded-2xl bg-black/60 px-4 py-3 backdrop-blur">
              <p className="text-[11px] text-white/60">Hoy</p>
              <p className="text-[18px] font-bold">
                128 <span className="text-[12px] font-normal text-white/60">reservas</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={m ? "px-5 py-10" : "px-14 py-16"}>
        <div className={`font-display font-bold ${m ? "text-[28px]" : "text-[44px]"}`}>Clases de hoy</div>
        <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
          {classes.map(([h, c, coach, s]) => (
            <div key={h} className={`flex items-center justify-between border-b border-white/10 ${m ? "px-4 py-4" : "px-8 py-5"} last:border-0`}>
              <span className="w-16 font-display text-[18px] font-bold" style={{ color: lime }}>
                {h}
              </span>
              <span className="flex-1 text-[16px] font-semibold">
                {c}
                {!m && <span className="ml-3 text-[14px] font-normal text-white/50">con {coach}</span>}
              </span>
              <span className={`rounded-full px-4 py-2 text-[13px] font-semibold ${s === "Lleno" ? "bg-white/10 text-white/40" : "text-black"}`} style={s === "Lleno" ? {} : { background: lime }}>
                {s === "Lleno" ? "Lleno" : "Reservar"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={m ? "px-5 pb-14" : "px-14 pb-20"}>
        <div className={`font-display font-bold ${m ? "text-[28px]" : "text-[44px]"}`}>Membresías</div>
        <div className={`mt-6 grid gap-4 ${m ? "" : "grid-cols-3"}`}>
          {plans.map(([name, price, feats], i) => (
            <div key={name} className={`rounded-3xl p-7 ${i === 1 ? "text-black" : "border border-white/10 bg-white/[0.03]"}`} style={i === 1 ? { background: lime } : {}}>
              <p className="text-[15px] font-semibold opacity-70">{name}</p>
              <p className="mt-2 font-display text-[44px] font-bold">
                {price}
                <span className="text-[15px] font-normal opacity-60">/mes</span>
              </p>
              <ul className="mt-4 grid gap-2 text-[14px]">
                {feats.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 px-14 py-8 text-center text-[13px] text-white/40">PULSO Studio · Concepto de ejemplo</div>
    </div>
  );
}
