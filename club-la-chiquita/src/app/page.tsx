import { redirect } from "next/navigation";
import { SLUG_LA_CHIQUITA } from "@/config/la-chiquita";

// La raíz lleva al primer negocio. Cuando haya más cafeterías, cada una tendrá su ruta (/su-slug).
export default function Raiz() {
  redirect(`/${process.env.NEGOCIO_PREDETERMINADO ?? SLUG_LA_CHIQUITA}`);
}
