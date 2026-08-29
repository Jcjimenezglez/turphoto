export function toolPageTitle(pathname: string): string {
  const path = pathname.split("?")[0] ?? pathname;
  if (path.startsWith("/billing")) return "Billing";
  if (path.startsWith("/admin")) return "Admin";
  if (path.startsWith("/affiliate")) return "Affiliate";
  if (path === "/history" || path.startsWith("/history/")) return "History";
  if (path === "/garage" || path.startsWith("/garage/")) return "Garage";
  if (path === "/photos" || path.startsWith("/photos/")) return "Garage";
  return "Home";
}

export function toolNavItemClassName(active: boolean): string {
  return active
    ? "bg-sidebar-accent font-medium text-foreground"
    : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground";
}
