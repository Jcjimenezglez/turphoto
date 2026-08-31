const EDIT_RETURN_KEY = "shoturo-edit-return";

function pathnameOnly(pathname: string | null | undefined) {
  if (!pathname) return "";
  return pathname.split("?")[0] ?? "";
}

function isRememberablePath(path: string) {
  return path.startsWith("/") && path !== "/c" && !path.startsWith("/c/");
}

export function rememberEditReturnPath(pathname: string | null | undefined) {
  if (typeof window === "undefined") return;
  const path = pathnameOnly(pathname);
  if (!isRememberablePath(path)) return;
  try {
    sessionStorage.setItem(EDIT_RETURN_KEY, path);
  } catch {
    // ignore
  }
}

export function consumeEditReturnPath() {
  if (typeof window === "undefined") return "/home";
  try {
    const path = pathnameOnly(sessionStorage.getItem(EDIT_RETURN_KEY));
    sessionStorage.removeItem(EDIT_RETURN_KEY);
    if (isRememberablePath(path)) return path;
  } catch {
    // ignore
  }
  return "/home";
}
