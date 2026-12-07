import Link from "next/link";
import { StampGrid } from "@/components/StampGrid";
import { CameraIcon, QrIcon, UsersIcon } from "@/components/icons";
import { SellitoLogo } from "@/components/Logo";
import { APP_TAGLINE } from "@/lib/app";

const STEPS = [
  { Icon: QrIcon, title: "Imprime tu QR", text: "Tus clientes lo escanean y reciben su tarjeta al instante. Sin apps ni contraseñas." },
  { Icon: CameraIcon, title: "Tu equipo da sellos", text: "El barista escanea la tarjeta con la cámara del celular y toca “+1 sello”." },
  { Icon: UsersIcon, title: "Haz que regresen", text: "Ve quién dejó de venir y escríbele por WhatsApp con un clic." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-md px-5 pb-12 pt-6">
      <header className="flex items-center justify-between">
        <SellitoLogo />
        <Link href="/entrar" className="btn btn-ghost btn-sm">Entrar</Link>
      </header>

      <section className="pt-10 text-center">
        <h1 className="text-3xl font-extrabold leading-tight">
          La tarjeta de sellos de tu cafetería, ahora en el celular
        </h1>
        <p className="mt-3 text-muted">{APP_TAGLINE}. Lista en 5 minutos.</p>

        <div className="mx-auto mt-8 max-w-[280px] rotate-[-2deg] rounded-3xl bg-cafe p-4 shadow-xl">
          <p className="mb-3 text-left font-bold text-white">Café La Esquina</p>
          <div className="rounded-2xl bg-white p-3">
            <StampGrid filled={5} total={8} color="#6f4e37" size="sm" />
            <p className="mt-2 text-sm font-semibold">5 de 8 sellos</p>
          </div>
        </div>

        <div className="mt-10 grid gap-3">
          <Link href="/registro" className="btn btn-primary w-full text-lg">Crear la tarjeta de mi café</Link>
          <Link href="/barista" className="btn btn-secondary w-full">Soy barista</Link>
        </div>
      </section>

      <section className="mt-12 space-y-3">
        {STEPS.map(({ Icon, title, text }) => (
          <div key={title} className="panel flex gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-crema-2 text-cafe">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="text-sm text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>

      <footer className="mt-12 flex justify-center gap-4 text-xs text-muted">
        <Link href="/privacidad" className="underline">Aviso de privacidad</Link>
        <Link href="/terminos" className="underline">Términos de uso</Link>
      </footer>
    </main>
  );
}
