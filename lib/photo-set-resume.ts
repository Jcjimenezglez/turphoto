export const ACTIVE_CREATE_SET_COOKIE = "shoturo-active-create-set-id";

const PHOTO_SET_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isPhotoSetId(value: string | null | undefined): value is string {
  return typeof value === "string" && PHOTO_SET_ID_RE.test(value.trim());
}

export type PhotoSetResumeSeed = {
  set?: (Record<string, unknown> & { id?: string | null }) | null;
  jobs?: unknown;
  error?: string | null;
};

/** Skip GET /api/photo-sets/:id when the page already loaded the session. */
export function shouldFetchPhotoSetResume(
  resumeSetId: string | null | undefined,
  seed?: PhotoSetResumeSeed | null
): boolean {
  if (!resumeSetId) return false;
  if (seed?.set?.id === resumeSetId) return false;
  if (typeof seed?.error === "string" && seed.error.trim()) return false;
  return true;
}

export function shouldFetchPhotoSetRestore(
  storedSetId: string | null | undefined,
  seed?: PhotoSetResumeSeed | null
): boolean {
  if (!storedSetId) return false;
  if (seed?.set?.id === storedSetId) return false;
  return true;
}

export function writeActiveCreateSetCookie(id: string | null) {
  if (typeof document === "undefined") return;
  if (id && isPhotoSetId(id)) {
    document.cookie = `${ACTIVE_CREATE_SET_COOKIE}=${encodeURIComponent(id)}; Path=/; Max-Age=604800; SameSite=Lax`;
    return;
  }
  document.cookie = `${ACTIVE_CREATE_SET_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
