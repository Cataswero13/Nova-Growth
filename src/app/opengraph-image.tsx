import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Imagen que aparece al compartir el link en WhatsApp, Facebook, Instagram, LinkedIn, etc.
export const alt = "Nova Growth · Tu negocio merece vender más en digital";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Constelación (posiciones fijas para que la imagen sea siempre igual)
const stars: [number, number, number][] = [
  [690, 70, 2.5], [760, 150, 1.5], [850, 95, 2], [935, 180, 3], [1010, 85, 1.5], [1090, 150, 2.5], [1150, 60, 1.5],
  [700, 520, 1.5], [790, 575, 2.5], [880, 500, 1.5], [990, 560, 2], [1080, 490, 3], [1160, 560, 1.5],
  [60, 40, 1.5], [180, 590, 2], [420, 600, 1.5], [560, 30, 2], [620, 300, 1.5],
];
const links: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [3, 5], [9, 11]];

export default async function OgImage() {
  const dir = join(process.cwd(), "src/assets/og-fonts");
  const [sg500, sg700, inter] = await Promise.all([
    readFile(join(dir, "SpaceGrotesk-500.ttf")),
    readFile(join(dir, "SpaceGrotesk-700.ttf")),
    readFile(join(dir, "Inter-400.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "radial-gradient(ellipse 90% 90% at 78% 50%, #16376b 0%, #0B1F3A 42%, #071529 85%)",
          color: "white",
          fontFamily: "Inter",
        }}
      >
        {/* constelación */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          {links.map(([a, b], i) => (
            <line key={i} x1={stars[a][0]} y1={stars[a][1]} x2={stars[b][0]} y2={stars[b][1]} stroke="#D4AF37" strokeOpacity="0.22" strokeWidth="1" />
          ))}
          {stars.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={r > 2.4 ? "#FFF0C8" : "#D4AF37"} fillOpacity={r > 2.4 ? 0.95 : 0.7} />
          ))}
        </svg>

        {/* destello nova detrás del monograma */}
        <div
          style={{
            position: "absolute",
            right: 40,
            top: 65,
            width: 500,
            height: 500,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(212,175,55,0.30) 0%, rgba(212,175,55,0.08) 38%, rgba(212,175,55,0) 70%)",
          }}
        />
        <svg width="340" height="340" viewBox="0 0 64 64" style={{ position: "absolute", right: 120, top: 145 }}>
          <path d="M12 52V12h8l18 26V26h7.5v26H38L19.5 26v26H12Z" fill="#FFFFFF" />
          <path d="M41.75 3c.7 5.6 2.9 8.5 9.25 10.25-6.35 1.75-8.55 4.65-9.25 10.25-.7-5.6-2.9-8.5-9.25-10.25C38.85 11.5 41.05 8.6 41.75 3Z" fill="#D4AF37" />
        </svg>

        {/* texto */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 72px", width: 720 }}>
          <div style={{ display: "flex", alignItems: "center", fontFamily: "Space Grotesk", fontWeight: 500, fontSize: 26, letterSpacing: 7 }}>
            NOVA<span style={{ color: "#D4AF37", marginLeft: 14 }}>GROWTH</span>
          </div>
          <div style={{ display: "flex", width: 64, height: 2, background: "#D4AF37", marginTop: 22, marginBottom: 26 }} />
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 66, lineHeight: 1.04, letterSpacing: -1 }}>
            <span>Tu negocio merece</span>
            <span style={{ color: "#E2C25A" }}>vender más</span>
            <span>en digital</span>
          </div>
          <div style={{ display: "flex", marginTop: 22, fontSize: 24, color: "#B8C4D6" }}>Páginas web · Software · Automatización con IA · Videos</div>
          <div style={{ display: "flex", marginTop: 28 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "#D4AF37",
                color: "#071529",
                borderRadius: 999,
                padding: "14px 28px",
                fontFamily: "Space Grotesk",
                fontWeight: 700,
                fontSize: 24,
              }}
            >
              Empieza gratis: diagnóstico, consultoría o boceto
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Space Grotesk", data: sg500, weight: 500, style: "normal" },
        { name: "Space Grotesk", data: sg700, weight: 700, style: "normal" },
        { name: "Inter", data: inter, weight: 400, style: "normal" },
      ],
    },
  );
}
