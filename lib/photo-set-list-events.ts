export const PHOTO_SETS_CHANGED_EVENT = "shoturo:photo-sets-changed";

export function notifyPhotoSetsChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PHOTO_SETS_CHANGED_EVENT));
}