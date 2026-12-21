// Carga datos en tu proyecto de Supabase.
//
//   npm run seed            → datos de demostración (Sofía, 40 clientes, pedidos…). Borra y recarga solo la demo.
//   npm run seed -- --limpio → negocio real vacío, listo para abrir. Usa PIN_DUENA y PIN_BARISTA de .env.local.
//
// Lee las claves de .env.local (NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY).
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    console.error("\n✗ Faltan NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY en .env.local (ver README, paso 2).\n");
    process.exit(1);
  }
  const { cargarDemoEnSupabase, supabaseServidor } = await import("../src/lib/datos/supabase.ts");
  const { DEMO } = await import("../src/lib/datos/demo.ts");

  if (!process.argv.includes("--limpio")) {
    const d = await cargarDemoEnSupabase();
    console.log(`\n✓ Demo cargada: ${d.miembros.length} clientes, ${d.sellos.length} sellos, ${d.pedidos.length} pedidos.`);
    console.log(`  PIN barista ${DEMO.pinBarista} · PIN dueña ${DEMO.pinDueno} · Sofía ${DEMO.sofiaTelefono}\n`);
    return;
  }

  const { CONFIG_LA_CHIQUITA, SLUG_LA_CHIQUITA } = await import("../src/config/la-chiquita.ts");
  const { hashPin } = await import("../src/lib/seguridad.ts");
  const pinDuena = process.env.PIN_DUENA ?? "";
  const pinBarista = process.env.PIN_BARISTA ?? "";
  if (!/^\d{4}$/.test(pinDuena) || !/^\d{4}$/.test(pinBarista) || pinDuena === pinBarista) {
    console.error("\n✗ Define PIN_DUENA y PIN_BARISTA (4 dígitos, distintos) en .env.local.\n");
    process.exit(1);
  }
  const s = supabaseServidor();
  const { data: existe } = await s.from("negocios").select("id").eq("slug", SLUG_LA_CHIQUITA).neq("id", DEMO.negocioId).maybeSingle();
  if (existe) {
    console.log("\n• El negocio real ya existe. No se cambió nada.\n");
    return;
  }
  // El slug es único: si estaba la demo, se quita para dejar lugar al negocio real.
  await s.from("negocios").delete().eq("id", DEMO.negocioId);
  const id = randomUUID();
  const r1 = await s.from("negocios").insert({ id, slug: SLUG_LA_CHIQUITA, config: CONFIG_LA_CHIQUITA });
  if (r1.error) throw r1.error;
  const r2 = await s.from("personal").insert([
    { id: randomUUID(), negocio_id: id, nombre: "Dueña", rol: "dueno", pin_hash: hashPin(pinDuena), activo: true },
    { id: randomUUID(), negocio_id: id, nombre: "Barra", rol: "barista", pin_hash: hashPin(pinBarista), activo: true },
  ]);
  if (r2.error) throw r2.error;
  console.log("\n✓ Negocio real creado. Entra a /la-chiquita/panel con el PIN de la dueña.\n");
}

main().catch((e) => {
  console.error("\n✗ No se pudo cargar:", e?.message ?? e, "\n");
  process.exit(1);
});
