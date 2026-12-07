import { createOrder, ordersForTable } from "@/lib/store";
import type { OrderInput } from "@/lib/types";
export const dynamic = "force-dynamic";
export async function POST(req: Request): Promise<Response> {
  try {
    const b = (await req.json()) as OrderInput;
    const tables = parseInt(process.env.TABLE_COUNT ?? "20", 10);
    const t = parseInt(String(b.table), 10);
    if (!(t >= 1 && t <= tables)) return Response.json({ error: "Invalid table" }, { status: 400 });
    return Response.json(createOrder({ table: t, items: b.items ?? [], note: b.note }), { status: 201 });
  } catch (e) { return Response.json({ error: e instanceof Error ? e.message : "Bad request" }, { status: 400 }); }
}
export const GET = (req: Request) => Response.json(ordersForTable(new URL(req.url).searchParams.get("table") ?? ""));
