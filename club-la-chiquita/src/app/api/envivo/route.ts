import { bus, transporte, type EventoEnVivo } from "@/lib/envivo";

// Server-Sent Events para el modo demo (sin Supabase). El nombre del canal es una firma
// impredecible que solo el servidor entrega a quien tiene sesión.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const canal = new URL(req.url).searchParams.get("c") ?? "";
  if (transporte() !== "sse" || !/^[mb]-[A-Za-z0-9_-]{24}$/.test(canal)) return new Response("No encontrado", { status: 404 });

  const codificador = new TextEncoder();
  let limpiar = () => {};
  const flujo = new ReadableStream({
    start(control) {
      const enviar = (e: EventoEnVivo) => control.enqueue(codificador.encode(`data: ${JSON.stringify(e)}\n\n`));
      const latido = setInterval(() => control.enqueue(codificador.encode(`: latido\n\n`)), 20000);
      bus().on(canal, enviar);
      control.enqueue(codificador.encode(`retry: 2000\n\n`));
      limpiar = () => {
        clearInterval(latido);
        bus().off(canal, enviar);
      };
      req.signal.addEventListener("abort", () => {
        limpiar();
        try {
          control.close();
        } catch {}
      });
    },
    cancel() {
      limpiar();
    },
  });
  return new Response(flujo, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
