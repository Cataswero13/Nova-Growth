import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { Logo } from "@/components/marca/Logo";
import { RegistrarServiceWorker } from "@/components/ui/RegistrarServiceWorker";
import "./globals.css";

// Serif condensada de titulares (la más parecida al logotipo) + sans limpia para texto.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--fuente-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--fuente-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Club La Chiquita", template: "%s · Club La Chiquita" },
  description: "Tu tarjeta de sellos de La Chiquita Coffee, ahora en tu celular. Pide sin fila y gana café gratis.",
  appleWebApp: { capable: true, title: "Club La Chiquita", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e0d0c" },
    { media: "(prefers-color-scheme: light)", color: "#0e0d0c" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Se ejecuta antes de pintar: aplica el tema guardado y decide si mostrar la bienvenida
// (solo la primera vez y solo en la app del cliente). Así no hay parpadeos.
const scriptInicial = `(()=>{try{var d=document.documentElement,t=localStorage.getItem('club-tema');if(t)d.dataset.tema=t;
var p=location.pathname;if(!/\\/(barra|panel)/.test(p)&&!localStorage.getItem('club-bienvenida')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
d.setAttribute('data-bienvenida','');localStorage.setItem('club-bienvenida','1');setTimeout(function(){d.removeAttribute('data-bienvenida')},1550)}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptInicial }} />
      </head>
      <body>
        <div id="bienvenida" aria-hidden>
          <svg viewBox="0 0 300 500" className="absolute h-[min(78vh,560px)] w-auto text-cobre">
            <rect className="marco" x="10" y="10" width="280" height="480" rx="18" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <div className="logo relative w-[min(62vw,260px)] text-crema">
            <Logo vapor className="w-full" />
          </div>
        </div>
        {children}
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
