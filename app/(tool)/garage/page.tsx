import { redirect } from "next/navigation";
import { requireToolPageAccess } from "@/lib/tool-access";

export default async function GarageRedirectPage() {
  await requireToolPageAccess();
  redirect("/photos");
}
