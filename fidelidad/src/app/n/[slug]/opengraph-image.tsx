import { ImageResponse } from "next/og";
import { initials, logoDataUri, SELLITO_CREMA, sellitoMarkDataUri } from "@/lib/brand-image";
import { readableTextOn } from "@/lib/color";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicBusiness } from "@/lib/types";

export const alt = "Tarjeta de sellos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Vista previa al compartir la página del negocio (WhatsApp, Instagram, Facebook). */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data } = await createAnonClient().rpc("get_public_business", { p_slug: slug });
  const business = ((data as PublicBusiness[] | null) ?? [])[0];
  if (!business) return new Response("No encontrado", { status: 404 });

  const fg = readableTextOn(business.color);
  const logo = await logoDataUri(business.logo_url);
  const dots = Math.min(business.stamps_required, 10);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: business.color, color: fg, display: "flex", flexDirection: "column", padding: 70 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          {logo ? (
            <img alt="" src={logo} width={170} height={170} style={{ borderRadius: 170, background: "#fff", objectFit: "cover" }} />
          ) : (
            <div style={{ width: 170, height: 170, borderRadius: 170, background: SELLITO_CREMA, color: business.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 700 }}>
              {initials(business.name)}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 34, opacity: 0.85 }}>Tarjeta de sellos de</div>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{business.name}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 50, background: "#fff", color: "#23180f", borderRadius: 36, padding: "36px 44px", gap: 24 }}>
          <div style={{ display: "flex", gap: 18 }}>
            {Array.from({ length: dots }, (_, i) => (
              <div key={i} style={{ width: 62, height: 62, borderRadius: 62, border: `5px solid ${business.color}`, background: i < 3 ? business.color : "transparent" }} />
            ))}
          </div>
          <div style={{ fontSize: 38, display: "flex" }}>
            Junta {business.stamps_required} sellos y llévate:&nbsp;<strong>{business.reward_text}</strong>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: "auto", fontSize: 28, opacity: 0.9 }}>
          <img alt="" src={sellitoMarkDataUri()} width={44} height={44} />
          Regístrate en 20 segundos · Sellito
        </div>
      </div>
    ),
    size,
  );
}
