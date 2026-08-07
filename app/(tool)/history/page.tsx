import type { Metadata } from "next";
import { HistoryListView } from "@/components/history-list-view";
import { TOOL_HISTORY_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_HISTORY_PAGE_METADATA;

export default async function HistoryPage() {
  await requireToolPageAccess();
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <HistoryListView />
    </div>
  );
}
