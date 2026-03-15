"use client";

import { useToolAccessStatus } from "@/components/use-tool-access-status";

export function HideWhenHasToolAccess({ children }: { children: React.ReactNode }) {
  const { hasAccess } = useToolAccessStatus();

  if (hasAccess) {
    return null;
  }

  return <>{children}</>;
}
