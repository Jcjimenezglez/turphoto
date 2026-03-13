import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HistoryDetailView } from "@/components/history-detail-view";

type Props = { params: Promise<{ id: string }> };

export default async function PhotoSetDetailPage({ params }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;
  if (!id) redirect("/history");

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <HistoryDetailView id={id} />
    </div>
  );
}
