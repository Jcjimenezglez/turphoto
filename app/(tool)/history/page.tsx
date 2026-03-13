import { HistoryListView } from "@/components/history-list-view";
import { requireToolPageAccess } from "@/lib/tool-access";

export default async function HistoryPage() {
  await requireToolPageAccess();
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <HistoryListView />
    </div>
  );
}
