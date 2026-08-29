export function toolPageTitle(pathname: string): string {
  if (pathname.startsWith("/billing")) return "Billing";
  if (pathname.startsWith("/admin")) return "Admin";
  if (pathname.startsWith("/affiliate")) return "Affiliate";
  if (
    pathname.startsWith("/photos") ||
    pathname.startsWith("/garage") ||
    pathname.startsWith("/history")
  ) {
    return "Photos";
  }
  return "Home";
}

export function toolNavItemClassName(active: boolean): string {
  return active
    ? "bg-sidebar-accent font-medium text-foreground"
    : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground";
}
