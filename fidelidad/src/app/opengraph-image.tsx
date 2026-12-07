import { ImageResponse } from "next/og";
import { SELLITO_CAFE, SELLITO_CREMA, sellitoMarkDataUri } from "@/lib/brand-image";

export const alt = "Sellito · Tarjeta de lealtad digital para cafeterías";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: SELLITO_CREMA, display: "flex", alignItems: "center", padding: 80, gap: 64 }}>
        <img alt="" src={sellitoMarkDataUri()} width={340} height={340} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
          <div style={{ fontSize: 96, fontWeight: 800, color: "#4e3524", letterSpacing: -3 }}>Sellito</div>
          <div style={{ fontSize: 46, color: SELLITO_CAFE, lineHeight: 1.2 }}>
            La tarjeta de sellos de tu cafetería, ahora en el celular
          </div>
        </div>
      </div>
    ),
    size,
  );
}
