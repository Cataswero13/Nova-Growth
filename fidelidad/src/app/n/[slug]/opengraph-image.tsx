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
      <div style={{ width: "100%", height: "100%", background: business.color, color: fg, display: "flex", flexDirection: "column", padding: "60px 70px", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          {logo ? (
            <img alt="" src={logo} width={150} height={150} style={{ borderRadius: 150, background: "#fff", objectFit: "cover" }} />
          ) : (
            <div style={{ width: 150, height: 150, borderRadius: 150, background: SELLITO_CREMA, color: business.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 700 }}>
              {initials(business.name)}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 34, opacity: 0.85 }}>Tarjeta de sellos de</div>
            <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{business.name}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 36, background: "#fff", color: "#23180f", borderRadius: 36, padding: "28px 40px", gap: 20 }}>
          <div style={{ display: "flex", gap: 18 }}>
            {Array.from({ length: dots }, (_, i) => (
              <div key={i} style={{ width: 54, height: 54, borderRadius: 54, border: `5px solid ${business.color}`, background: i < 3 ? business.color : "transparent" }} />
            ))}
          </div>
          <div style={{ fontSize: 36, display: "flex", flexWrap: "wrap", lineHeight: 1.25 }}>
            Junta {business.stamps_required} sellos y llévate:&nbsp;<strong>{business.reward_text}</strong>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, position: "absolute", left: 70, bottom: 36, fontSize: 28, opacity: 0.9 }}>
          <div style={{ width: 52, height: 52, borderRadius: 52, background: SELLITO_CREMA, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img alt="" src={sellitoMarkDataUri()} width={42} height={42} />
          </div>
          Regístrate en 20 segundos · Sellito
        </div>
      </div>
    ),
    size,
  );
}
