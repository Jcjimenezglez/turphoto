export type HomeEditorGateInput = {
  hasResumeSeed: boolean;
  draftStage: string | null | undefined;
  hasStoredActiveSet?: boolean;
};

/** Paint examples immediately while access loads. Sessions live on `/c/[id]`. */
export function idleHomeFallbackKind(_hasResumeCookie: boolean): "examples" | "skeleton" {
  return "examples";
}

/** Idle Home should not download the editor; new uploads go to `/c/[id]`. */
export function shouldMountHomeEditor({
  hasResumeSeed,
}: HomeEditorGateInput): boolean {
  return Boolean(hasResumeSeed);
}
