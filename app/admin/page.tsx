import AdminClient from "@/components/AdminClient";
import { getMenu } from "@/lib/store";
export const dynamic = "force-dynamic";
export default function Page() { return <AdminClient initialMenu={getMenu()} />; }
