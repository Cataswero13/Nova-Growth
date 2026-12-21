"use server";
import { redirect } from "next/navigation";
import { DEMO } from "@/lib/datos/demo";
import { almacen, esModoDemo } from "@/lib/datos";
import { obtenerNegocio, reiniciarDemo } from "@/lib/club";
import { iniciarSesionCliente, iniciarSesionPersonal } from "@/lib/sesion";

// Atajos SOLO para presentaciones (modo demo). En producción no hacen nada.

export async function entrarComoSofia(slug: string) {
  const n = await obtenerNegocio(slug);
  if (!esModoDemo || !n) return;
  const m = await almacen().miembroPor(n.id, "telefono", DEMO.sofiaTelefono);
  if (m) await iniciarSesionCliente(m.id, n.id);
  redirect(`/${slug}`);
}

export async function entrarComoPersonal(slug: string, rol: "barista" | "dueno") {
  const n = await obtenerNegocio(slug);
  if (!esModoDemo || !n) return;
  const p = (await almacen().personal(n.id)).find((x) => x.rol === rol && x.activo);
  if (p) await iniciarSesionPersonal({ id: p.id, negocioId: n.id, rol: p.rol, nombre: p.nombre });
  redirect(`/${slug}/${rol === "dueno" ? "panel" : "barra"}`);
}

export async function reiniciarDemostracion(slug: string) {
  const n = await obtenerNegocio(slug);
  if (!esModoDemo || !n) return { ok: false };
  await reiniciarDemo();
  return { ok: true };
}
