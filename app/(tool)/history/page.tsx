import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HistoryListView } from "@/components/history-list-view";

export default async function HistoryPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <HistoryListView />
    </div>
  );
}
