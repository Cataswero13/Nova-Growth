"use client";
import { useState, useTransition } from "react";
import { cobrarRegalo, consultarRegalo } from "@/app/[negocio]/barra/acciones";
import { TarjetaRegalo } from "@/components/cliente/Regalar";
import { Boton } from "@/components/ui/Boton";
import { IcCheck } from "@/components/ui/Iconos";
import { pesos } from "@/lib/reglas";
import { sonar, vibrar } from "@/lib/sentidos";

type Regalo = { codigo: string; saldo: number; monto: number; para: string; de: string };

/** Cobra con tarjeta de regalo: código → saldo → monto → confirmar. */
export function CobrarRegalo({ slug, avisar }: { slug: string; avisar: (t: string) => void }) {
  const [codigo, setCodigo] = useState("");
  const [regalo, setRegalo] = useState<Regalo | null>(null);
  const [monto, setMonto] = useState("");
  const [confirmar, setConfirmar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cobrado, setCobrado] = useState<{ monto: number; saldo: number } | null>(null);
  const [pendiente, start] = useTransition();
  const valor = Number(monto.replace(",", "."));
  const montoValido = valor > 0 && regalo !== null && valor <= regalo.saldo;

  const limpiar = () => {
    setCodigo("");
    setRegalo(null);
    setMonto("");
    setConfirmar(false);
    setError(null);
    setCobrado(null);
  };

  const consultar = () =>
    start(async () => {
      setError(null);
      const r = await consultarRegalo(slug, codigo);
      if (r.ok) setRegalo(r);
      else {
        setError(r.error);
        sonar("error");
      }
    });

  const cobrar = () =>
    start(async () => {
      if (!regalo) return;
      const r = await cobrarRegalo(slug, regalo.codigo, valor);
      setConfirmar(false);
      if (!r.ok) {
        setError(r.error);
        sonar("error");
        return;
      }
      vibrar([12, 40, 28]);
      sonar("sello");
      setCobrado({ monto: valor, saldo: r.saldo });
      setRegalo({ ...regalo, saldo: r.saldo });
      avisar(`Cobraste ${pesos(valor)} con tarjeta de regalo`);
    });

  return (
    <section className="mx-auto max-w-xl">
      <h2 className="titulo text-[44px] leading-none text-tinta">Tarjeta de regalo</h2>
      <p className="mt-2 text-[17px] text-tinta-2">Escribe el código que aparece en la tarjeta del cliente.</p>

      {!regalo ? (
        <form
          className="mt-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (codigo.trim()) consultar();
          }}
        >
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="LC-XXXX-XXXX"
            aria-label="Código de la tarjeta de regalo"
            autoComplete="off"
            autoCapitalize="characters"
            className="campo cifras h-16 text-center text-[24px] tracking-[0.18em]"
            maxLength={16}
          />
          {error && (
            <p className="text-[16px] text-error" role="alert">
              {error}
            </p>
          )}
          <Boton tam="xl" className="w-full" disabled={!codigo.trim() || pendiente}>
            Consultar saldo
          </Boton>
        </form>
      ) : (
        <div className="mt-6 space-y-5">
          <TarjetaRegalo monto={regalo.monto} para={regalo.para} de={regalo.de} mensaje="" codigo={regalo.codigo} />
          <div className="flex items-baseline justify-between rounded-3xl border border-linea bg-sup px-6 py-5">
            <span className="text-[18px] text-tinta-2">Saldo disponible</span>
            <span className="titulo cifras text-[44px] text-acento">{pesos(regalo.saldo)}</span>
          </div>

          {cobrado ? (
            <div className="rounded-3xl border border-exito/40 p-6 text-center" role="status">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-exito/15 text-exito">
                <IcCheck className="h-8 w-8" />
              </span>
              <p className="mt-3 text-[22px] text-tinta">Cobraste {pesos(cobrado.monto)}</p>
              <p className="text-[16px] text-tinta-2">Le quedan {pesos(cobrado.saldo)}.</p>
              <Boton tam="lg" className="mt-5 w-full" onClick={limpiar}>
                Listo
              </Boton>
            </div>
          ) : regalo.saldo <= 0 ? (
            <div className="space-y-3">
              <p className="text-[17px] text-tinta">Esta tarjeta ya no tiene saldo.</p>
              <Boton variante="secundario" tam="lg" className="w-full" onClick={limpiar}>
                Otra tarjeta
              </Boton>
            </div>
          ) : (
            <>
              <label className="block">
                <span className="text-[18px] text-tinta">¿Cuánto vas a cobrar?</span>
                <div className="relative mt-2">
                  <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[28px] text-tinta-3">$</span>
                  <input
                    value={monto}
                    onChange={(e) => {
                      setMonto(e.target.value.replace(/[^\d.,]/g, ""));
                      setConfirmar(false);
                      setError(null);
                    }}
                    inputMode="decimal"
                    placeholder="0"
                    className="campo cifras h-20 pl-12 text-[36px]"
                  />
                </div>
              </label>
              {valor > regalo.saldo && <p className="text-[16px] text-error">Es más que el saldo. Cobra {pesos(regalo.saldo)} y el resto en caja.</p>}
              {error && (
                <p className="text-[16px] text-error" role="alert">
                  {error}
                </p>
              )}
              {confirmar ? (
                <div className="flex gap-3">
                  <Boton variante="secundario" tam="xl" className="flex-1" onClick={() => setConfirmar(false)}>
                    No
                  </Boton>
                  <Boton tam="xl" className="flex-[2]" onClick={cobrar} disabled={pendiente}>
                    Sí, cobrar {pesos(valor)}
                  </Boton>
                </div>
              ) : (
                <Boton tam="xl" className="w-full" disabled={!montoValido} onClick={() => setConfirmar(true)}>
                  Cobrar {montoValido ? pesos(valor) : ""}
                </Boton>
              )}
              <button onClick={limpiar} className="min-h-12 w-full text-[16px] text-tinta-2 hover:text-tinta">
                Usar otra tarjeta
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
