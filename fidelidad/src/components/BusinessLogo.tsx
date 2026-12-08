import { readableTextOn } from "@/lib/color";

export function BusinessLogo({
  name,
  logoUrl,
  color,
  size = 56,
  className = "",
}: {
  name: string;
  logoUrl: string | null;
  color: string;
  size?: number;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`Logo de ${name}`}
        width={size}
        height={size}
        className={`shrink-0 rounded-full bg-white object-cover ring-2 ring-white/70 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <div
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-bold ring-2 ring-white/70 ${className}`}
      style={{ width: size, height: size, background: color, color: readableTextOn(color), fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  );
}
