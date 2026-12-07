import { sseResponse } from "@/lib/sse";
export const dynamic = "force-dynamic"; export const runtime = "nodejs";
export const GET = (req: Request) => sseResponse(req, new URL(req.url).searchParams.get("table") ?? "__none__");
