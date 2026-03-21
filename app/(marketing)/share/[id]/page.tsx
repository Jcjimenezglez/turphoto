import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { PublicResultsView } from "@/components/public-results-view";

type Props = { params: Promise<{ id: string }> };

function hasEnhancedPhotos(set: {
  enhanced_urls?: unknown;
  photos_json?: unknown;
}) {
  if (Array.isArray(set.photos_json)) {
    const photoJsonCount = set.photos_json.filter((entry) => {
      if (!entry || typeof entry !== "object") return false;
      const enhancedUrl = (entry as { enhanced_url?: unknown }).enhanced_url;
      return typeof enhancedUrl === "string" && enhancedUrl.trim().length > 0;
    }).length;
    if (photoJsonCount > 0) return true;
  }

  return Array.isArray(set.enhanced_urls)
    ? set.enhanced_urls.some((url) => typeof url === "string" && url.trim().length > 0)
    : false;
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  if (!id) notFound();

  const supabase = createAdminClient();
  const { data: set, error } = await supabase
    .from("photo_sets")
    .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, created_at")
    .eq("id", id)
    .single();

  if (error || !set || !hasEnhancedPhotos(set)) notFound();

  return (
    <div className="flex flex-1 flex-col min-h-0 w-full mx-auto">
      <PublicResultsView set={set} />
    </div>
  );
}
