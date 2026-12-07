import { setAvailability } from "@/lib/store";
export async function PUT(req: Request): Promise<Response> {
  const { id, available } = (await req.json()) as { id: string; available: boolean };
  const m = setAvailability(id, !!available);
  return m ? Response.json(m) : Response.json({ error: "Not found" }, { status: 404 });
}
