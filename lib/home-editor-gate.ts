export type HomeEditorGateInput = {
  hasResumeSeed: boolean;
  draftStage: string | null | undefined;
  hasStoredActiveSet: boolean;
};

/** Paint examples immediately while access loads, unless a resume cookie is already set. */
export function idleHomeFallbackKind(hasResumeCookie: boolean): "examples" | "skeleton" {
  return hasResumeCookie ? "skeleton" : "examples";
}

/** Idle Home should not download the editor until a session actually starts. */
export function shouldMountHomeEditor({
  hasResumeSeed,
  draftStage,
  hasStoredActiveSet,
}: HomeEditorGateInput): boolean {
  if (hasResumeSeed) return true;
  if (hasStoredActiveSet) return true;
  return Boolean(draftStage && draftStage !== "idle");
}
