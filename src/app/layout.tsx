import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { site, contact } from "@/content";
import { siteUrl } from "@/lib/site-url";
import Analytics from "@/components/Analytics";
import ClientEffects from "@/components/ClientEffects";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: site.locale,
    url: siteUrl,
    siteName: site.name,
    title: site.title,
    description: site.description,
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#071529",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: site.name,
  description: site.description,
  url: siteUrl,
  logo: `${siteUrl}/logo.svg`,
  image: `${siteUrl}/opengraph-image`,
  telephone: `+${contact.whatsappNumber}`,
  ...(contact.email.startsWith("[") ? {} : { email: contact.email }),
  address: {
    "@type": "PostalAddress",
    ...(contact.city.startsWith("[") ? {} : { addressLocality: contact.city }),
    addressCountry: "MX",
  },
  areaServed: { "@type": "Country", name: "México" },
  priceRange: "$$",
  sameAs: Object.values(contact.social)
    .map((s) => s.url)
    .filter(Boolean),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
      <head>
        {/* Activa las animaciones de aparición solo si hay JavaScript */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-dvh overflow-x-clip">
        {children}
        <ClientEffects />
        <Analytics />
      </body>
    </html>
  );
}
