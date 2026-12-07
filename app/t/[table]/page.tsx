import MenuClient from "@/components/MenuClient";
import { getMenu, ordersForTable } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
export const dynamic = "force-dynamic";
export default function Page({ params }: { params: { table: string } }) {
  // Server-rendered: first paint already has the live menu and this table's active orders.
  return <MenuClient table={params.table} cats={[...CATEGORIES]} initialMenu={getMenu()} initialOrders={ordersForTable(params.table)} />;
}
