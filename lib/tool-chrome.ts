export function toolNavItemClassName(active: boolean): string {
  return active
    ? "bg-sidebar-accent font-medium text-foreground"
    : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground";
}
