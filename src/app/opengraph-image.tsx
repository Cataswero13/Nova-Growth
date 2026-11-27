import { ImageResponse } from "next/og";

// Imagen que se muestra al compartir el enlace en WhatsApp y Facebook.
export const alt = "Nova Growth · Consultoría de crecimiento digital";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const stars = [
    [120, 90, 3], [260, 180, 2], [980, 120, 3], [1080, 260, 2], [860, 520, 2], [180, 500, 3], [620, 70, 2], [1120, 470, 3], [420, 560, 2],
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse at 50% 35%, #123063 0%, #0B1F3A 40%, #071529 80%)",
          color: "white",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {stars.map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: 999, background: "#D4AF37", opacity: 0.8 }} />
        ))}
        <svg width="150" height="150" viewBox="0 0 64 64">
          <path d="M12 52V12h8l18 26V26h7.5v26H38L19.5 26v26H12Z" fill="#FFFFFF" />
          <path d="M41.75 3c.7 5.6 2.9 8.5 9.25 10.25-6.35 1.75-8.55 4.65-9.25 10.25-.7-5.6-2.9-8.5-9.25-10.25C38.85 11.5 41.05 8.6 41.75 3Z" fill="#D4AF37" />
        </svg>
        <div style={{ marginTop: 28, fontSize: 64, fontWeight: 700, letterSpacing: 10, display: "flex" }}>
          NOVA<span style={{ color: "#D4AF37", marginLeft: 22 }}>GROWTH</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 30, color: "#B8C4D6" }}>Vende más por la vía digital · Diagnóstico gratis de 30 min</div>
      </div>
    ),
    size,
  );
}
