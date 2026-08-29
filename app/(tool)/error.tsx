"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/**
 * Shown when a Server Component in the tool layout throws (e.g. Supabase timeout in requireToolPageAccess).
 * Without this, users can stare at route `loading.tsx` until the serverless function times out.
 */
export default function ToolSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[tool] segment error:", error);
    void import(
      /* webpackPrefetch: false, webpackPreload: false */ "@datadog/browser-rum-react"
    ).then((mod) => {
      mod.addReactError(error, { componentStack: error.digest ?? "" });
    });
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-12 text-center min-h-[40vh]">
      <p className="text-sm font-medium text-foreground max-w-md">
        We couldn&apos;t load this screen. The database may be slow, over quota, or temporarily unavailable.
      </p>
      <p className="text-xs text-muted-foreground max-w-md break-words">{error.message}</p>
      <Button type="button" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}
