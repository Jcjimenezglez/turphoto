import type { Metadata } from "next";
import { GarageListView } from "@/components/garage-list-view";
import { TOOL_GARAGE_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_GARAGE_PAGE_METADATA;

export default async function GaragePage() {
  await requireToolPageAccess();
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <GarageListView />
    </div>
  );
}
