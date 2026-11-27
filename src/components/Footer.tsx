import Link from "next/link";
import { contact, footer, nav, site } from "@/content";
import Logo from "./ui/Logo";
import { Facebook, Instagram, Mail, Pin, TikTok, WhatsApp } from "./ui/Icons";

const socials = [
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "tiktok", label: "TikTok", Icon: TikTok },
  { key: "facebook", label: "Facebook", Icon: Facebook },
] as const;

export default function Footer() {
  const year = 2026;
  return (
    <footer className="border-t border-white/10 bg-ink pb-28 pt-16 text-white sm:pb-12">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-haze">{footer.blurb}</p>
          <ul className="mt-6 flex gap-3">
            {socials.map(({ key, label, Icon }) => {
              const s = contact.social[key];
              return (
                <li key={key}>
                  <a
                    href={s.url || "#"}
                    target={s.url ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    aria-label={`${label} ${s.handle}`}
                    title={s.handle}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/75 transition hover:border-gold hover:text-gold"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <nav aria-label="Pie de página">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Navegación</p>
          <ul className="mt-5 grid gap-3 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={`/${n.href}`} className="text-white/70 hover:text-white">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Contacto</p>
          <ul className="mt-5 grid gap-3 text-sm text-white/70">
            <li>
              <a href={`https://wa.me/${contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 hover:text-white">
                <WhatsApp className="h-4 w-4 text-gold" /> {contact.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={contact.email.startsWith("[") ? "#" : `mailto:${contact.email}`} className="inline-flex items-center gap-2.5 hover:text-white">
                <Mail className="h-4 w-4 text-gold" /> {contact.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-2.5">
              <Pin className="h-4 w-4 text-gold" /> {contact.city}, {contact.country}
            </li>
            <li className="text-white/50">{contact.hours}</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-14 flex max-w-7xl flex-col gap-4 border-t border-white/10 px-5 pt-8 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {year} {site.name}. Todos los derechos reservados.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/aviso-de-privacidad" className="hover:text-white">
            Aviso de privacidad
          </Link>
          <Link href="/terminos" className="hover:text-white">
            Términos y condiciones
          </Link>
          <span className="text-gold/80">{footer.madeIn}</span>
        </div>
      </div>
    </footer>
  );
}
