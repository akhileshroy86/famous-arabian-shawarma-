import AdminClient from "@/components/AdminClient";
import { getMenu, getOrders } from "@/lib/store";
export const dynamic = "force-dynamic";
export default function Page() { return <AdminClient initialOrders={getOrders().slice(0, 300)} initialMenu={getMenu()} />; }
