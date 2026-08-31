export function isToolHomePath(pathname: string | null | undefined) {
  const path = (pathname ?? "").split("?")[0] ?? "";
  return path === "/home";
}

export function toolListHeaderTitle(pathname: string | null | undefined) {
  const path = (pathname ?? "").split("?")[0] ?? "";
  if (path === "/history" || path === "/uploads") return "Uploads";
  if (path === "/garage") return "Garage";
  if (path === "/locations") return "Locations";
  if (path === "/studio") return "Studio";
  if (path === "/lighting") return "Studio Lighting";
  if (path === "/examples") return "Examples";
  return null;
}

export function toolNavItemClassName(active: boolean): string {
  return active
    ? "bg-sidebar-accent font-medium text-foreground"
    : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground";
}
