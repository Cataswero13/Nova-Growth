/* Sitio de EJEMPLO ficticio: coach / marca personal. */
export default function CoachSite({ m = false }: { m?: boolean }) {
  const plum = "#3B2A5C";
  const accent = "#E9A46A";
  const days = ["L", "M", "M", "J", "V"];
  const slots = ["10:00", "12:00", "16:00", "18:00"];
  return (
    <div className="bg-[#FBF8F4] text-[#1F1A2B]">
      <div className={`flex items-center justify-between ${m ? "px-5 py-4" : "px-14 py-6"}`}>
        <span className="font-display text-[22px] font-semibold">
          elevar<span style={{ color: accent }}>·</span>
        </span>
        {!m && (
          <span className="flex gap-9 text-[15px] text-black/60">
            <span>Sesiones</span>
            <span>Curso</span>
            <span>Sobre mí</span>
            <span>Podcast</span>
          </span>
        )}
        <span className="rounded-full px-5 py-2.5 text-[14px] font-semibold text-white" style={{ background: plum }}>
          Agendar
        </span>
      </div>

      <div className={m ? "px-5 pb-12" : "grid grid-cols-[1.1fr_0.9fr] items-center gap-14 px-14 pb-20 pt-8"}>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.25em]" style={{ color: accent }}>
            Coaching de liderazgo
          </p>
          <div className={`mt-5 font-display font-semibold leading-[1.02] tracking-tight ${m ? "text-[44px]" : "text-[76px]"}`}>
            Lidera con claridad, no con cansancio.
          </div>
          <p className="mt-6 max-w-md text-[17px] text-black/60">Sesiones 1 a 1 y un programa de 6 semanas para líderes que quieren resultados sin quemarse.</p>
          <div className="mt-8 flex gap-3">
            <span className="rounded-full px-7 py-4 text-[15px] font-semibold text-white" style={{ background: plum }}>
              Sesión de descubrimiento
            </span>
          </div>
        </div>
        <div className={`relative ${m ? "mt-10 h-[300px]" : "h-[480px]"}`}>
          <div className="absolute inset-0 rounded-[40px]" style={{ background: `linear-gradient(160deg, ${plum}, #1a1229)` }} />
          <div className="absolute bottom-0 left-1/2 h-[78%] w-[62%] -translate-x-1/2 rounded-t-[200px]" style={{ background: "linear-gradient(180deg,#d8b49a,#a87b60)" }} />
          <div className="absolute left-1/2 top-[14%] h-[24%] w-[24%] -translate-x-1/2 rounded-full bg-[#c89b7f]" />
          <div className="absolute -left-4 bottom-10 rounded-2xl bg-white px-5 py-4 shadow-xl">
            <p className="text-[12px] text-black/50">Próxima sesión</p>
            <p className="text-[16px] font-semibold">Jueves · 16:00</p>
          </div>
        </div>
      </div>

      <div className={m ? "px-5 py-10" : "px-14 py-16"}>
        <div className={`grid gap-5 ${m ? "" : "grid-cols-2"}`}>
          <div className="rounded-3xl bg-white p-8 shadow-[0_20px_50px_-30px_rgba(0,0,0,.25)]">
            <p className="text-[13px] font-semibold uppercase tracking-widest" style={{ color: accent }}>
              Curso online
            </p>
            <div className="mt-3 font-display text-[30px] font-semibold">Liderazgo Sereno</div>
            <p className="mt-2 text-black/60">6 semanas · 18 lecciones · comunidad privada</p>
            <div className="mt-6 h-2 rounded-full bg-black/5">
              <div className="h-2 w-[62%] rounded-full" style={{ background: accent }} />
            </div>
            <p className="mt-2 text-[13px] text-black/50">Inscripciones abiertas</p>
            <span className="mt-6 inline-block rounded-full px-6 py-3 text-[15px] font-semibold text-white" style={{ background: plum }}>
              Inscribirme · $2,490
            </span>
          </div>
          <div className="rounded-3xl p-8 text-white" style={{ background: plum }}>
            <div className="font-display text-[26px] font-semibold">Agenda tu sesión</div>
            <div className="mt-6 grid grid-cols-5 gap-2">
              {days.map((d, i) => (
                <span key={i} className={`rounded-xl py-3 text-center text-[15px] ${i === 3 ? "font-bold text-[#1F1A2B]" : "bg-white/10"}`} style={i === 3 ? { background: accent } : {}}>
                  {d}
                </span>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {slots.map((s, i) => (
                <span key={s} className={`rounded-xl border py-3 text-center text-[15px] ${i === 2 ? "border-white bg-white text-[#1F1A2B]" : "border-white/20"}`}>
                  {s}
                </span>
              ))}
            </div>
            <span className="mt-6 block rounded-full bg-white py-3.5 text-center text-[15px] font-semibold" style={{ color: plum }}>
              Confirmar jueves 16:00
            </span>
          </div>
        </div>
      </div>
      <div className="px-14 py-8 text-center text-[13px] text-black/40">elevar · Concepto de ejemplo</div>
    </div>
  );
}
