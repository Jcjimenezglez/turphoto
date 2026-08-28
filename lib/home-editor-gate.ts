export type HomeEditorGateInput = {
  hasResumeSeed: boolean;
  draftStage: string | null | undefined;
  hasStoredActiveSet: boolean;
};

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
