import type { ReactNode } from "react";

/**
 * Tarjeta con ligero efecto 3D al pasar el mouse.
 * Es HTML puro: el efecto lo aplica un solo script global (ClientEffects),
 * así no se carga un componente de React por cada tarjeta.
 */
export default function Tilt({
  children,
  className = "",
  max = 6,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div data-tilt={max} style={style} className={`transition-transform duration-300 ease-out ${className}`}>
      {children}
    </div>
  );
}
