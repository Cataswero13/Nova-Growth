"use client";
import { Boton } from "@/components/ui/Boton";

export function BotonImprimir() {
  return (
    <Boton tam="lg" onClick={() => window.print()}>
      Imprimir cartel
    </Boton>
  );
}
