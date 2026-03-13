import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { PublicResultsView } from "@/components/public-results-view";

type Props = { params: Promise<{ id: string }> };

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();

  const supabase = createAdminClient();
  const { data: set, error } = await supabase
    .from("photo_sets")
    .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, created_at")
    .eq("id", id)
    .single();

  if (error || !set || !set.enhanced_urls?.length) notFound();

  return (
    <div className="flex flex-1 flex-col min-h-0 w-full max-w-2xl mx-auto">
      <PublicResultsView set={set} />
    </div>
  );
}
