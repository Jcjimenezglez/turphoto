export type HomeEditorGateInput = {
  hasResumeSeed: boolean;
  draftStage: string | null | undefined;
  hasStoredActiveSet?: boolean;
};

/** Paint examples immediately while access loads. Sessions live on `/c/[id]`. */
export function idleHomeFallbackKind(_hasResumeCookie: boolean): "examples" | "skeleton" {
  return "examples";
}

/** Idle Home should not download the editor until the user starts a new upload. */
export function shouldMountHomeEditor({
  hasResumeSeed,
  draftStage,
}: HomeEditorGateInput): boolean {
  if (hasResumeSeed) return true;
  return Boolean(draftStage && draftStage !== "idle");
}
