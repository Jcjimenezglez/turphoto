function pathnameOnly(pathname: string | null | undefined) {
  if (!pathname) return "";
  return pathname.split("?")[0] ?? "";
}

export function isGarageNavPath(pathname: string | null | undefined) {
  const path = pathnameOnly(pathname);
  return path === "/garage" || path.startsWith("/garage/");
}

export function isHistoryListPath(pathname: string | null | undefined) {
  const path = pathnameOnly(pathname);
  return path === "/history" || path === "/uploads";
}

export function isPhotosSectionPath(pathname: string | null | undefined) {
  const path = pathnameOnly(pathname);
  return (
    path === "/photos" ||
    path.startsWith("/photos/") ||
    isGarageNavPath(path) ||
    path === "/history" ||
    path.startsWith("/history/") ||
    path === "/uploads" ||
    path.startsWith("/uploads/") ||
    path === "/c" ||
    path.startsWith("/c/")
  );
}
