import { ImageResponse } from "next/og";
import { BRAND_CAFE, BRAND_CREMA, brandMarkDataUri } from "@/lib/brand-image";

export const alt = "WinkCard · Tarjeta de lealtad digital para tu negocio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: BRAND_CREMA, display: "flex", alignItems: "center", padding: 80, gap: 64 }}>
        <img alt="" src={brandMarkDataUri()} width={340} height={340} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
          <div style={{ fontSize: 96, fontWeight: 800, color: "#4e3524", letterSpacing: -3 }}>WinkCard</div>
          <div style={{ fontSize: 46, color: BRAND_CAFE, lineHeight: 1.2 }}>
            La tarjeta de sellos de tu negocio, ahora en el celular
          </div>
        </div>
      </div>
    ),
    size,
  );
}
