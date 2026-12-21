// Íconos de línea propios (trazo 1.6, esquinas redondas). Sin librerías ni emojis.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { tam?: number };
const base = ({ tam = 24, ...p }: P) => ({
  width: tam,
  height: tam,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

export const IcInicio = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
    <circle cx="8.5" cy="12" r="1.8" />
    <circle cx="13.5" cy="12" r="1.8" />
    <path d="M18 10.5v3" />
  </svg>
);
export const IcTaza = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 9.5h12c0 5-2 8-6 8s-6-3-6-8Z" />
    <path d="M16.5 10.5c2.6 0 2.6 4-.6 4.3" />
    <path d="M3.5 20h15" />
    <path d="M9 6.5c-1-1 1-2 0-3.5M12.5 6.5c-1-1 1-2 0-3.5" />
  </svg>
);
export const IcQr = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="6" height="6" rx="1" />
    <rect x="14" y="4" width="6" height="6" rx="1" />
    <rect x="4" y="14" width="6" height="6" rx="1" />
    <path d="M14 14h2v2h-2zM18 14h2M14 18v2M17 17h3v3h-3z" />
  </svg>
);
export const IcCampana = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15L6 16.5Z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </svg>
);
export const IcEstrella = (p: P) => (
  <svg {...base(p)}>
    <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z" />
  </svg>
);
export const IcRegalo = (p: P) => (
  <svg {...base(p)}>
    <rect x="4.5" y="9.5" width="15" height="10.5" rx="1.2" />
    <rect x="3.5" y="7" width="17" height="3" rx="1" />
    <path d="M12 7v13" />
    <path d="M12 7c-1.2-2.5-4.8-3.5-5.2-1.5S9.8 7 12 7c2.2 0 5.6.5 5.2-1.5S13.2 4.5 12 7Z" />
  </svg>
);
export const IcUsuario = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8.5" r="3.8" />
    <path d="M4.5 20c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" />
  </svg>
);
export const IcCorona = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 17.5 3 8l5 4 4-6 4 6 5-4-1 9.5H4Z" />
    <path d="M4.5 20.5h15" />
  </svg>
);
export const IcFlecha = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IcAtras = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5.5 8.5 12l6.5 6.5" />
  </svg>
);
export const IcCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const IcX = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const IcMas = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IcMenos = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 12h14" />
  </svg>
);
export const IcBuscar = (p: P) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </svg>
);
export const IcCamara = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2L9 5h6l1.3 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
export const IcReloj = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
export const IcAjustes = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);
export const IcGrafica = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 20V4M4 20h16" />
    <path d="M8 16v-4M12 16V8M16 16v-6" />
  </svg>
);
export const IcMegafono = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 10v4a1 1 0 0 0 1 1h2l8 4.5v-15L7 9H5a1 1 0 0 0-1 1Z" />
    <path d="M18.5 9.5a3.5 3.5 0 0 1 0 5" />
    <path d="M8 15l1 4.5" />
  </svg>
);
export const IcPersonas = (p: P) => (
  <svg {...base(p)}>
    <circle cx="9" cy="9" r="3.2" />
    <path d="M3 19c.9-3 3.2-4.5 6-4.5s5.1 1.5 6 4.5" />
    <path d="M15.5 6a3 3 0 0 1 0 6M17 14.7c2 .4 3.4 1.8 4 4.3" />
  </svg>
);
export const IcSalir = (p: P) => (
  <svg {...base(p)}>
    <path d="M10 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H10" />
    <path d="M14 8l4 4-4 4M18 12H9.5" />
  </svg>
);
export const IcSol = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </svg>
);
export const IcLuna = (p: P) => (
  <svg {...base(p)}>
    <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />
  </svg>
);
export const IcWallet = (p: P) => (
  <svg {...base(p)}>
    <rect x="3.5" y="6" width="17" height="13" rx="2.5" />
    <path d="M3.5 10h17M15.5 14.5h2" />
  </svg>
);
export const IcCompartir = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 15V4M8 7.5 12 3.5l4 4" />
    <path d="M7 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1" />
  </svg>
);
export const IcCopiar = (p: P) => (
  <svg {...base(p)}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
    <path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" />
  </svg>
);
export const IcWhatsApp = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6l-3.9.9Z" />
    <path d="M9.2 8.6c.2-.4.5-.4.8-.4h.4c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.7 2.6l.6-.6c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5v.4c0 .4-.3.9-.8 1.1-.7.3-1.6.2-2.7-.3a8.6 8.6 0 0 1-3.8-3.8c-.5-1.1-.6-2.1-.3-2.8" />
  </svg>
);
export const IcBolsa = (p: P) => (
  <svg {...base(p)}>
    <path d="M5.5 8h13l-1 12h-11l-1-12Z" />
    <path d="M9 10V7a3 3 0 0 1 6 0v3" />
  </svg>
);
export const IcPastel = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 20.5h15M5.5 20.5v-7a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5v7" />
    <path d="M5.5 15.5c1.2 1 2.4 1 3.6 0s2.4-1 3.6 0 2.4 1 3.6 0 1.6-.6 2.2-.4" />
    <path d="M12 12V9M12 6.5c-.8-.8.6-1.6 0-3" />
  </svg>
);
export const IcCandado = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
  </svg>
);
export const IcRayo = (p: P) => (
  <svg {...base(p)}>
    <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12L13 3Z" />
  </svg>
);
export const IcDescargar = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14" />
  </svg>
);
export const IcFoco = (p: P) => (
  <svg {...base(p)}>
    <path d="M9 17.5h6M10 20.5h4" />
    <path d="M12 3.5a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-.6c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5Z" />
  </svg>
);
export const IcPedido = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="3.5" width="14" height="17" rx="2" />
    <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
  </svg>
);
