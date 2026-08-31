function pathnameOnly(pathname: string | null | undefined) {
  if (!pathname) return "";
  return pathname.split("?")[0] ?? "";
}

export function sessionPath(setId: string) {
  return `/c/${encodeURIComponent(setId)}`;
}

export function isSessionPath(pathname: string | null | undefined) {
  return pathnameOnly(pathname).startsWith("/c/");
}

export function sessionIdFromPath(pathname: string | null | undefined) {
  const path = pathnameOnly(pathname);
  if (!path.startsWith("/c/")) return null;
  const id = decodeURIComponent(path.slice(3).split("/")[0] ?? "");
  return id || null;
}
