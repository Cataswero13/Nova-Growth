/* Sitio de EJEMPLO ficticio: restaurante. */
export default function RestaurantSite({ m = false }: { m?: boolean }) {
  const terra = "#B5502F";
  const menu = [
    ["Tostada de atún", "Aguacate, chile serrano y ajonjolí", "$165"],
    ["Pulpo a las brasas", "Puré de papa ahumada y mole de chile pasilla", "$289"],
    ["Rib eye al carbón", "350 g, chimichurri de cilantro", "$420"],
    ["Pan de elote", "Helado de vainilla y cajeta", "$120"],
  ];
  const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };
  return (
    <div className="bg-[#F6F0E6] text-[#2A1E17]">
      <div className={`flex items-center justify-between ${m ? "px-5 py-4" : "px-14 py-6"}`}>
        <span className="text-[26px] italic" style={serif}>
          Casa Olivo
        </span>
        {!m && (
          <span className="flex gap-9 text-[15px] text-[#2A1E17]/70">
            <span>Menú</span>
            <span>Reservaciones</span>
            <span>Eventos</span>
            <span>Ubicación</span>
          </span>
        )}
        <span className="rounded-full px-5 py-2.5 text-[14px] font-semibold text-white" style={{ background: terra }}>
          Reservar
        </span>
      </div>

      <div className={m ? "px-5 pb-10" : "grid grid-cols-2 items-center gap-12 px-14 pb-20 pt-6"}>
        <div>
          <p className="text-[13px] uppercase tracking-[0.3em]" style={{ color: terra }}>
            Cocina mexicana de autor
          </p>
          <div className={`mt-5 leading-[1.02] ${m ? "text-[46px]" : "text-[84px]"}`} style={serif}>
            Sabores que
            <br />
            <em style={{ color: terra }}>se quedan</em>
          </div>
          <p className="mt-5 max-w-md text-[17px] text-[#2A1E17]/70">Ingredientes de temporada, fuego lento y una mesa esperándote.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full bg-[#25D366] px-6 py-4 text-[15px] font-semibold text-white">Pedir por WhatsApp</span>
            <span className="rounded-full border border-[#2A1E17]/25 px-6 py-4 text-[15px]">Ver menú</span>
          </div>
        </div>
        <div className={`relative overflow-hidden rounded-[32px] ${m ? "mt-10 h-[280px]" : "h-[500px]"}`} style={{ background: "linear-gradient(160deg,#4a2a1c,#1f130d)" }}>
          {/* plato abstracto */}
          <div className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#efe6d8] shadow-[0_30px_60px_rgba(0,0,0,.5)]" />
          <div className="absolute left-1/2 top-1/2 h-[48%] w-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "radial-gradient(circle at 40% 40%,#e0814f,#9d3b1f)" }} />
          <div className="absolute left-[46%] top-[40%] h-6 w-10 rounded-full bg-[#6f8f3a]" />
          <div className="absolute left-[55%] top-[52%] h-5 w-8 rounded-full bg-[#8aab4b]" />
        </div>
      </div>

      <div className={`bg-white ${m ? "px-5 py-12" : "px-14 py-20"}`}>
        <div className="flex items-end justify-between">
          <div className={m ? "text-[34px]" : "text-[52px]"} style={serif}>
            Menú
          </div>
          <span className="text-[14px]" style={{ color: terra }}>
            Ver completo →
          </span>
        </div>
        <div className={`mt-8 grid ${m ? "gap-6" : "grid-cols-2 gap-x-16 gap-y-8"}`}>
          {menu.map(([n, d, p]) => (
            <div key={n} className="flex items-baseline gap-4 border-b border-dashed border-[#2A1E17]/20 pb-5">
              <div className="flex-1">
                <p className="text-[20px]" style={serif}>
                  {n}
                </p>
                <p className="mt-1 text-[14px] text-[#2A1E17]/60">{d}</p>
              </div>
              <span className="text-[18px] font-semibold">{p}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={m ? "px-5 py-12" : "px-14 py-20"}>
        <div className={`rounded-[28px] p-8 text-white ${m ? "" : "flex items-center justify-between p-12"}`} style={{ background: terra }}>
          <div>
            <div className={m ? "text-[30px]" : "text-[42px]"} style={serif}>
              Reserva tu mesa
            </div>
            <p className="mt-2 text-white/80">Confirmación inmediata por WhatsApp.</p>
          </div>
          <div className={`flex gap-3 ${m ? "mt-6 flex-col" : ""}`}>
            {["Sáb 14", "20:30", "4 personas"].map((x) => (
              <span key={x} className="rounded-xl bg-white/15 px-5 py-3 text-[15px]">
                {x}
              </span>
            ))}
            <span className="rounded-xl bg-white px-6 py-3 text-[15px] font-semibold" style={{ color: terra }}>
              Confirmar
            </span>
          </div>
        </div>
      </div>
      <div className="px-14 py-8 text-center text-[13px] text-[#2A1E17]/50">Casa Olivo · Concepto de ejemplo</div>
    </div>
  );
}
