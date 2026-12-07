import { getOrders } from "@/lib/store";
export const dynamic = "force-dynamic";
export const GET = () => Response.json(getOrders().slice(0, 300));
