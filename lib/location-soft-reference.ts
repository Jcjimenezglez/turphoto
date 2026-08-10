/**
 * Attach the Pick-location preview (or softReference) as fal image 2 when the user
 * chose a catalog location (Background ≠ keep_same) and a preview exists.
 * Analysis/strategy gates removed — short preset prompts + optional soft-ref only.
 */
export function shouldAttachLocationSoftReference(options: {
  softReferenceImage?: string | null;
  /** When true, never attach a location soft-ref. */
  keepSameBackground?: boolean;
  /** @deprecated Ignored — soft-ref is no longer strategy-gated. */
  analysis?: unknown;
}): boolean {
  if (options.keepSameBackground) return false;
  return Boolean(options.softReferenceImage);
}
