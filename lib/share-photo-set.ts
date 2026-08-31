import { garagePhotosToResults } from "@/lib/garage";
import { createAdminClient } from "@/lib/supabase/admin";

export function photoSetHasEnhancedPhotos(set: {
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

export async function loadPublicShareSet(id: string) {
  const supabase = createAdminClient();
  const { data: set, error } = await supabase
    .from("photo_sets")
    .select("id, title, original_urls, enhanced_urls, background_preset, photos_json, created_at")
    .eq("id", id)
    .single();

  if (error || !set || !photoSetHasEnhancedPhotos(set)) return null;
  return set;
}

/** Garage cars share the same unguessable `/c/[id]` URL as photo sets. */
export async function loadPublicGarageCarShare(id: string) {
  const supabase = createAdminClient();
  const { data: car, error: carError } = await supabase
    .from("garage_cars")
    .select("id, title, created_at")
    .eq("id", id)
    .maybeSingle();

  if (carError || !car?.id) return null;

  const { data: photos, error: photosError } = await supabase
    .from("garage_photos")
    .select(
      "original_url, enhanced_url, source_original_url, source_enhanced_url, shot_id, created_at, sort_index"
    )
    .eq("car_id", id)
    .order("sort_index", { ascending: true })
    .order("created_at", { ascending: true });

  if (photosError) return null;

  const mapped = garagePhotosToResults(photos ?? []);
  if (!mapped.some((photo) => photo.enhanced)) return null;

  return {
    id: car.id as string,
    title: typeof car.title === "string" && car.title.trim() ? car.title.trim() : "Untitled car",
    original_urls: mapped.map((photo) => photo.url),
    enhanced_urls: mapped.map((photo) => photo.enhanced ?? ""),
    background_preset: null,
    photos_json: mapped.map((photo) => ({
      enhanced_url: photo.enhanced ?? null,
      shot_id: photo.shotId,
    })),
    created_at: typeof car.created_at === "string" ? car.created_at : undefined,
  };
}

export async function loadPublicShare(id: string) {
  return (await loadPublicShareSet(id)) ?? (await loadPublicGarageCarShare(id));
}
