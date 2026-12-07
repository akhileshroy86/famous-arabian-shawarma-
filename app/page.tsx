import HomeClient from "@/components/HomeClient";
import { getMenu } from "@/lib/store";
import { CATEGORIES } from "@/lib/seed";
export const dynamic = "force-dynamic";
export default function Home() {
  return <HomeClient menu={getMenu()} cats={[...CATEGORIES]} />;
}
