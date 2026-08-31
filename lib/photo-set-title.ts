import {
  formatVehicleTrimDisplayLabel,
  getConservativeCarLabel,
  getPreferredTeslaModelLabel,
} from "@/lib/photo-analysis";

type MinimalPhotoJsonEntry = {
  manual_identity?: {
    make?: string | null;
    model?: string | null;
    year?: number | null;
    color?: string | null;
  } | null;
  analysis?: {
    make?: string | null;
    model?: string | null;
    modelLabel?: string | null;
    yearGuess?: number | null;
    color?: string | null;
    carLabel?: string | null;
  } | null;
  set_context?: {
    canonical_analysis?: {
      make?: string | null;
      model?: string | null;
      modelLabel?: string | null;
      yearGuess?: number | null;
      color?: string | null;
      carLabel?: string | null;
    } | null;
  } | null;
} | null;

export type PhotoSetForTitle = {
  title?: string | null;
  photos_json?: MinimalPhotoJsonEntry[] | null;
};

function getManualIdentityLabel(
  manualIdentity?:
    | {
        make?: string | null;
        model?: string | null;
        year?: number | null;
        color?: string | null;
      }
    | null
): string | null {
  if (!manualIdentity?.make || !manualIdentity?.model) return null;
  const modelLabel =
    formatVehicleTrimDisplayLabel(manualIdentity.model) ??
    getPreferredTeslaModelLabel({ model: manualIdentity.model }) ??
    manualIdentity.model.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return [
    manualIdentity.make,
    modelLabel,
    manualIdentity.year ? String(manualIdentity.year) : null,
    manualIdentity.color?.trim() || null,
  ]
    .filter(Boolean)
    .join(" ");
}

export function isGenericSetTitle(title?: string | null) {
  const value = title?.trim() ?? "";
  if (!value || /^untitled/i.test(value)) return true;
  return /^session\s+/i.test(value);
}

/**
 * Returns the preferred display title for a photo set: car label from manual identity
 * or analysis, falling back to the stored title or a generic fallback.
 */
export function getPreferredSetTitle(set: PhotoSetForTitle): string {
  return (
    getManualIdentityLabel(set.photos_json?.find((photo) => photo?.manual_identity)?.manual_identity ?? null) ??
    getConservativeCarLabel(set.photos_json?.find((photo) => photo?.analysis)?.analysis ?? null) ??
    getConservativeCarLabel(set.photos_json?.[0]?.set_context?.canonical_analysis ?? null) ??
    (isGenericSetTitle(set.title) ? null : set.title?.trim()) ??
    "Untitled"
  );
}
