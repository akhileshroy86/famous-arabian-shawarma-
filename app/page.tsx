import HomeClient from "@/components/HomeClient";
import { getMenu } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
export const dynamic = "force-dynamic";
export default function Home() {
  const tables = parseInt(process.env.TABLE_COUNT ?? "20", 10);
  return <HomeClient menu={getMenu()} cats={[...CATEGORIES]} tables={tables} />;
}
