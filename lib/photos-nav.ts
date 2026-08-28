export function isPhotosSectionPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  const path = pathname.split("?")[0] ?? "";
  return (
    path === "/photos" ||
    path.startsWith("/photos/") ||
    path === "/garage" ||
    path.startsWith("/garage/") ||
    path === "/history" ||
    path.startsWith("/history/")
  );
}
