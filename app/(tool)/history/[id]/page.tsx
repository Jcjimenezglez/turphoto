import { redirect } from "next/navigation";
import { HistoryDetailView } from "@/components/history-detail-view";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

export default async function PhotoSetDetailPage({ params }: Props) {
  const access = await requireToolPageAccess();
  const { id } = await params;
  if (!id) redirect("/history");

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <HistoryDetailView
        id={id}
        remainingPhotos={access.credits}
        canGenerate={access.canGenerate}
        hasPaidEntitlement={access.hasPaidEntitlement}
      />
    </div>
  );
}
