import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FormularioAcceso } from "@/components/cliente/FormularioAcceso";
import { Logo } from "@/components/marca/Logo";
import { IcAtras } from "@/components/ui/Iconos";
import { miembroActual, obtenerNegocio } from "@/lib/club";

export const metadata = { title: "Entrar" };

export default async function Entrar({ params, searchParams }: PageProps<"/[negocio]/entrar">) {
  const { negocio: slug } = await params;
  const { error } = await searchParams;
  const n = await obtenerNegocio(slug);
  if (!n) notFound();
  if (await miembroActual(n)) redirect(`/${slug}`);
  return (
    <main className="py-4">
      <Link href={`/${slug}/bienvenida`} className="-ml-2 inline-flex min-h-11 items-center gap-1 pr-3 text-tinta-2">
        <IcAtras tam={20} /> Volver
      </Link>
      <div className="mb-8 mt-4">
        <Logo className="mb-8 w-36 text-tinta" logoUrl={n.config.marca.logoUrl} />
        <h1 className="titulo text-[44px] text-tinta">Qué gusto verte</h1>
        <p className="mt-2 text-[15px] text-tinta-2">Escribe tu WhatsApp y te mandamos un código para entrar.</p>
        {error === "enlace" && <p className="mt-3 text-[15px] text-error">Ese enlace ya se usó o venció. Pide uno nuevo.</p>}
      </div>
      <FormularioAcceso slug={slug} modo="entrar" />
      <p className="mt-8 text-center text-[15px] text-tinta-2">
        ¿Primera vez?{" "}
        <Link href={`/${slug}/unirme`} className="text-acento underline underline-offset-4">
          Únete al club
        </Link>
      </p>
    </main>
  );
}
