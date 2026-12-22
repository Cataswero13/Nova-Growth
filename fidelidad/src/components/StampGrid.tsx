import { GiftIcon } from "@/components/icons";
import { NicheIcon } from "@/components/NicheIcon";
import type { NicheIconKey } from "@/lib/niches";
import { readableTextOn } from "@/lib/color";

/**
 * Cuadrícula de sellos. El último círculo es la recompensa y `giftsAt` marca los
 * regalos intermedios (número de sello). `highlightLast` anima el sello más reciente.
 */
export function StampGrid({
  filled,
  total,
  color,
  highlightLast = false,
  size = "md",
  icon = "cup",
  giftsAt = [],
}: {
  filled: number;
  total: number;
  color: string;
  highlightLast?: boolean;
  size?: "sm" | "md";
  /** Ícono del giro para los sellos llenos. */
  icon?: NicheIconKey;
  /** Sellos que traen un regalo intermedio (1 = primer sello). */
  giftsAt?: number[];
}) {
  const shown = Math.min(filled, total);
  const cols = total <= 6 ? total : total <= 10 ? 5 : 6;
  const onColor = readableTextOn(color);
  return (
    <div
      className={`grid ${size === "sm" ? "gap-1.5" : "gap-2.5"}`}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      role="img"
      aria-label={`${shown} de ${total} sellos`}
    >
      {Array.from({ length: total }, (_, i) => {
        const isFilled = i < shown;
        const isReward = i === total - 1 || giftsAt.includes(i + 1);
        const isNew = highlightLast && i === shown - 1;
        return (
          <div
            key={i}
            className={`grid aspect-square place-items-center rounded-full border-2 ${isNew ? "sello-nuevo" : ""}`}
            style={
              isFilled
                ? { background: color, borderColor: color, color: onColor }
                : { borderColor: `${color}55`, borderStyle: "dashed", color: `${color}88` }
            }
          >
            {isReward ? (
              <GiftIcon className={size === "sm" ? "h-4 w-4" : "h-1/2 w-1/2"} />
            ) : isFilled ? (
              <NicheIcon icon={icon} className={size === "sm" ? "h-4 w-4" : "h-1/2 w-1/2"} />
            ) : (
              <span className={`font-semibold ${size === "sm" ? "text-[10px]" : "text-sm"}`}>{i + 1}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
