import type { ReactNode } from "react";
import { contact } from "@/content";
import { DEFAULT_MESSAGE } from "@/lib/whatsapp";
import { WhatsApp } from "./Icons";

type Props = {
  children: ReactNode;
  message?: string;
  source: string; // para analítica: de qué botón vino el clic
  variant?: "gold" | "outline" | "ghost" | "navy";
  className?: string;
  icon?: boolean;
  ariaLabel?: string;
};

export const btnStyles = {
  gold: "bg-gold text-night hover:bg-gold-light shadow-[0_8px_30px_-8px_rgb(212_175_55/0.6)]",
  outline: "border border-white/25 text-white hover:border-gold hover:text-gold-light",
  ghost: "text-white/90 hover:text-gold-light",
  navy: "bg-navy text-white hover:bg-night",
};

export const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[0.95rem] font-semibold transition-all duration-300 active:scale-[0.98] cursor-pointer";

/**
 * Enlace real a WhatsApp (funciona incluso sin JavaScript).
 * Al hacer clic, ClientEffects le agrega los UTM y registra el evento en Meta/GA4.
 */
export default function WhatsAppButton({
  children,
  message = DEFAULT_MESSAGE,
  source,
  variant = "gold",
  className = "",
  icon = true,
  ariaLabel,
}: Props) {
  return (
    <a
      href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`}
      data-wa-message={message}
      data-wa-source={source}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={`${btnBase} ${btnStyles[variant]} ${className}`}
    >
      {icon && <WhatsApp className="h-5 w-5" />}
      {children}
    </a>
  );
}
