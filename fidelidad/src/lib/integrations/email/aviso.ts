import "server-only";

type NewBusiness = {
  name: string;
  slug: string;
  nicheLabel: string;
  reward: string;
  ownerEmail: string | undefined;
  siteUrl: string;
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Avisa por correo (Resend) a los administradores que se registró un negocio.
 * Necesita RESEND_API_KEY y ADMIN_NOTIFY_EMAIL (uno o varios correos separados por coma);
 * sin ellas no hace nada. Nunca lanza: un fallo aquí no debe afectar el registro.
 */
export async function notifyNewBusiness(b: NewBusiness) {
  const key = process.env.RESEND_API_KEY;
  const to = (process.env.ADMIN_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!key || to.length === 0) return;

  const from = process.env.NOTIFY_FROM || "WinkCard <avisos@novagrowth.company>";
  const page = `${b.siteUrl}/n/${b.slug}`;
  const admin = `${b.siteUrl}/admin`;
  const owner = b.ownerEmail ?? "—";

  const text = [
    `¡Se registró un negocio nuevo en WinkCard! 🎉`,
    ``,
    `Negocio: ${b.name}`,
    `Giro: ${b.nicheLabel}`,
    `Recompensa: ${b.reward}`,
    `Dueño: ${owner}`,
    `Página: ${page}`,
    ``,
    `Ver todos los negocios: ${admin}`,
  ].join("\n");

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 12px 6px 0;color:#6b5a4c">${label}</td><td style="padding:6px 0;font-weight:600">${value}</td></tr>`;
  const html = `<div style="font-family:Inter,Arial,sans-serif;color:#23180f;max-width:520px;margin:auto;padding:24px">
  <h1 style="font-size:22px;margin:0 0 4px">¡Nuevo negocio en WinkCard! 🎉</h1>
  <p style="color:#6b5a4c;margin:0 0 16px">Alguien acaba de crear su tarjeta de lealtad.</p>
  <table style="border-collapse:collapse;font-size:15px">
    ${row("Negocio", esc(b.name))}
    ${row("Giro", esc(b.nicheLabel))}
    ${row("Recompensa", esc(b.reward))}
    ${row("Dueño", `<a href="mailto:${esc(owner)}" style="color:#6f4e37">${esc(owner)}</a>`)}
  </table>
  <p style="margin:20px 0 8px">
    <a href="${esc(admin)}" style="display:inline-block;background:#6f4e37;color:#fff;text-decoration:none;padding:12px 18px;border-radius:12px;font-weight:700">Ver panel de administrador</a>
  </p>
  <p style="font-size:13px;color:#6b5a4c">Su página: <a href="${esc(page)}" style="color:#6f4e37">${esc(page)}</a></p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to,
        subject: `🎉 Nuevo negocio en WinkCard: ${b.name}`,
        text,
        html,
        ...(b.ownerEmail ? { reply_to: b.ownerEmail } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Aviso de nuevo negocio:", res.status, await res.text());
  } catch (e) {
    console.error("Aviso de nuevo negocio:", e);
  }
}
