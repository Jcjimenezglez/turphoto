export function isToolHomePath(pathname: string | null | undefined) {
  const path = (pathname ?? "").split("?")[0] ?? "";
  return path === "/home";
}

export function toolListHeaderTitle(pathname: string | null | undefined) {
  const path = (pathname ?? "").split("?")[0] ?? "";
  if (path === "/history") return "History";
  if (path === "/garage") return "Garage";
  return null;
}

export function toolNavItemClassName(active: boolean): string {
  return active
    ? "bg-sidebar-accent font-medium text-foreground"
    : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground";
}
