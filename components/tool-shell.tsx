"use client";

import { X, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader } from "@/contexts/tool-header-context";
import { BottomNav } from "@/components/bottom-nav";

export function ToolShell({ children }: { children: React.ReactNode }) {
  const toolHeader = useToolHeader();
  const headerState = toolHeader?.headerState ?? { type: "default" as const };

  const showTopBar =
    headerState.type === "edition" ||
    headerState.type === "loading" ||
    headerState.type === "results";

  return (
    <div className="flex h-dvh sm:h-screen flex-col bg-background">
      {showTopBar && (
        <header className="flex h-14 shrink-0 items-center justify-between px-3 sm:px-4 w-full bg-background border-b border-border pt-[env(safe-area-inset-top)]">
          <Button
            variant="ghost"
            size="icon"
            className="min-w-[48px] min-h-[48px] touch-manipulation"
            aria-label={headerState.type === "edition" ? "Close" : headerState.type === "loading" ? "Stop" : headerState.type === "results" ? "Exit" : "Back"}
            onClick={() => {
              if (headerState.type === "edition") headerState.onClose();
              if (headerState.type === "loading") headerState.onStop();
              if (headerState.type === "results") headerState.onClose();
            }}
          >
            {headerState.type === "loading" ? (
              <Square className="h-5 w-5" />
            ) : (
              <X className="h-5 w-5" />
            )}
          </Button>
          <div className="flex-1 px-2 text-center">
            {"title" in headerState && headerState.title ? (
              <p className="truncate text-sm font-medium text-foreground">
                {headerState.title}
              </p>
            ) : null}
          </div>
          {headerState.type === "results" && (
            <Button
              variant="ghost"
              size="sm"
              className="text-sm font-medium"
              aria-label="Share"
              onClick={headerState.onShare}
            >
              Share
            </Button>
          )}
        </header>
      )}

      <main className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
