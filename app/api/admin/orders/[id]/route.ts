import { setStatus } from "@/lib/store";
export async function PATCH(req: Request, { params }: { params: { id: string } }): Promise<Response> {
  const { status } = (await req.json()) as { status: string };
  const o = setStatus(params.id, status);
  return o ? Response.json(o) : Response.json({ error: "Not found" }, { status: 404 });
}
