import { redirect } from "next/navigation";
import { requireToolPageAccess } from "@/lib/tool-access";

export default async function HistoryRedirectPage() {
  await requireToolPageAccess();
  redirect("/photos?tab=history");
}
