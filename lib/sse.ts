import { subscribe } from "./store";
export function sseResponse(req: Request, table: string | undefined): Response {
  const enc = new TextEncoder();
  let off: (() => void) | undefined;
  let beat: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      const send = (m: string) => c.enqueue(enc.encode(m));
      off = subscribe({ table, send });
      send("retry: 2000\n\n");
      beat = setInterval(() => send(": ping\n\n"), 25000);
      req.signal.addEventListener("abort", () => { off?.(); clearInterval(beat); try { c.close(); } catch { /* already closed */ } });
    },
    cancel() { off?.(); clearInterval(beat); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" } });
}
