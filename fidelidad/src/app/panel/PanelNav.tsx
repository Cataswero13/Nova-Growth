"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertIcon, CameraIcon, HomeIcon, QrIcon, SettingsIcon, TeamIcon, UsersIcon } from "@/components/icons";

const ITEMS = [
  { href: "/panel", label: "Resumen", Icon: HomeIcon },
  { href: "/panel/escanear", label: "Escanear", Icon: CameraIcon },
  { href: "/panel/riesgo", label: "En riesgo", Icon: AlertIcon },
  { href: "/panel/clientes", label: "Clientes", Icon: UsersIcon },
  { href: "/panel/equipo", label: "Equipo", Icon: TeamIcon },
  { href: "/panel/qr", label: "QR", Icon: QrIcon },
  { href: "/panel/ajustes", label: "Ajustes", Icon: SettingsIcon },
];

export function PanelNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/panel" ? pathname === href : pathname.startsWith(href));

  return (
    <nav
      aria-label="Panel"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur print:hidden md:static md:border-0 md:bg-transparent md:pb-0"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-7 md:flex md:gap-1">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium md:flex-row md:gap-2 md:rounded-lg md:px-3 md:text-sm ${
                  active ? "text-cafe md:bg-white md:shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <Icon className="h-6 w-6 md:h-4 md:w-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
