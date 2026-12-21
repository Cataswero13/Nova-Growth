import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FormularioAcceso } from "@/components/cliente/FormularioAcceso";
import { Logo } from "@/components/marca/Logo";
import { IcAtras } from "@/components/ui/Iconos";
import { miembroActual, obtenerNegocio } from "@/lib/club";

export const metadata = { title: "Únete al club" };

export default async function Unirme({ params, searchParams }: PageProps<"/[negocio]/unirme">) {
  const { negocio: slug } = await params;
  const sp = await searchParams;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  if (await miembroActual(n)) redirect(`/${slug}`);
  const verificado = sp.verificado === "1";
  const invita = typeof sp.invita === "string" ? sp.invita : null;
  return (
    <main className="py-4">
      <Link href={`/${slug}/bienvenida`} className="-ml-2 inline-flex min-h-11 items-center gap-1 pr-3 text-tinta-2">
        <IcAtras tam={20} /> Volver
      </Link>
      <div className="mb-8 mt-4">
        <Logo className="mb-8 w-36 text-tinta" logoUrl={n.config.marca.logoUrl} />
        <p className="versalitas text-acento">{n.config.nombreClub}</p>
        <h1 className="titulo mt-2 text-[44px] text-tinta">{verificado ? "Ya casi" : "Tu tarjeta en 20 segundos"}</h1>
        <p className="mt-2 text-[15px] text-tinta-2">
          {verificado ? "Confirmamos tu WhatsApp. Solo dinos tu nombre." : "Y ganas tu primer sello de bienvenida."}
        </p>
      </div>
      <FormularioAcceso slug={slug} modo={verificado ? "completar" : "unirme"} invita={invita} />
      {!verificado && (
        <p className="mt-8 text-center text-[15px] text-tinta-2">
          ¿Ya eres miembro?{" "}
          <Link href={`/${slug}/entrar`} className="text-acento underline underline-offset-4">
            Entra aquí
          </Link>
        </p>
      )}
    </main>
  );
}
