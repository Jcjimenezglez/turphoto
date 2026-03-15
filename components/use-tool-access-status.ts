"use client";

import { useEffect, useState } from "react";

type ToolAccessStatus = {
  hasAccess: boolean;
  isLoading: boolean;
};

export function useToolAccessStatus(): ToolAccessStatus {
  const [hasAccess, setHasAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { user?: { hasAccess?: boolean } | null }) => {
        if (!cancelled) {
          setHasAccess(Boolean(data.user?.hasAccess));
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasAccess(false);
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { hasAccess, isLoading };
}
