import { notFound } from "next/navigation";
import { PublicResultsView } from "@/components/public-results-view";
import { loadPublicShareSet } from "@/lib/share-photo-set";

type Props = { params: Promise<{ id: string }> };

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();

  const set = await loadPublicShareSet(id);
  if (!set) notFound();

  return (
    <div className="flex flex-1 flex-col min-h-0 w-full mx-auto">
      <PublicResultsView set={set} />
    </div>
  );
}
