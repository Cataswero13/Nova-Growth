import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B1F3A" }}>
        <svg width="130" height="130" viewBox="0 0 64 64">
          <path d="M12 52V12h8l18 26V26h7.5v26H38L19.5 26v26H12Z" fill="#FFFFFF" />
          <path d="M41.75 3c.7 5.6 2.9 8.5 9.25 10.25-6.35 1.75-8.55 4.65-9.25 10.25-.7-5.6-2.9-8.5-9.25-10.25C38.85 11.5 41.05 8.6 41.75 3Z" fill="#D4AF37" />
        </svg>
      </div>
    ),
    size,
  );
}
