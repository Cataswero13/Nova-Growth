import { obtenerNegocio, resumenClientes } from "@/lib/club";
import { diaLocal, telefonoVisible } from "@/lib/reglas";
import { sesionPersonal } from "@/lib/sesion";

// CSV de clientes para Excel / Google Sheets. UTF-8 con BOM para que Excel respete los acentos.
const celda = (v: unknown) => {
  let s = v === null || v === undefined ? "" : String(v);
  // Evita fórmulas inyectadas al abrir en Excel (los teléfonos "+52 55…" sí se permiten).
  if (/^[=@\t\r]/.test(s) || (/^[+-]/.test(s) && !/^[+-][\d\s]+$/.test(s))) s = `'${s}`;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(_: Request, { params }: RouteContext<"/[negocio]/panel/exportar">) {
  const { negocio: slug } = await params;
  const n = await obtenerNegocio(slug);
  if (!n) return new Response("No encontrado", { status: 404 });
  if (!(await sesionPersonal(n.id, ["dueno"]))) return new Response("Necesitas entrar al panel", { status: 401 });
  const tz = n.config.zonaHoraria;
  const filas = (await resumenClientes(n)).sort((a, b) => b.visitas - a.visitas);
  const encabezado = [
    "Nombre",
    "WhatsApp",
    "Cumpleaños (MM-DD)",
    "Nivel",
    "Visitas totales",
    "Visitas último año",
    "Sellos en tarjeta",
    "Premios por canjear",
    "Última visita",
    "Compras en app (MXN)",
    "Acepta avisos",
    "Miembro desde",
  ];
  const lineas = filas.map((c) =>
    [
      c.miembro.nombre,
      `+${c.miembro.telefono.slice(1, 3)} ${telefonoVisible(c.miembro.telefono)}`,
      c.miembro.cumple ?? "",
      c.nivel,
      c.visitas,
      c.visitasAnio,
      c.enTarjeta,
      c.premiosDisponibles,
      c.ultimaVisita ? diaLocal(new Date(c.ultimaVisita), tz) : "",
      c.gastoApp,
      c.miembro.aceptaAvisos ? "Sí" : "No",
      diaLocal(new Date(c.miembro.creadoEn), tz),
    ]
      .map(celda)
      .join(","),
  );
  const csv = "\uFEFF" + [encabezado.join(","), ...lineas].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clientes-${slug}-${diaLocal(new Date(), tz)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
