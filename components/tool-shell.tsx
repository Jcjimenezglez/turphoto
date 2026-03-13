"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { X, ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader } from "@/contexts/tool-header-context";
import { BottomNav } from "@/components/bottom-nav";

export function ToolShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toolHeader = useToolHeader();
  const headerState = toolHeader?.headerState ?? { type: "default" as const };

  const showTopBar =
    headerState.type === "edition" ||
    headerState.type === "loading" ||
    headerState.type === "results";

  const defaultTitle =
    pathname === "/history" ? "History" : pathname?.startsWith("/history/") ? "" : pathname === "/create" ? "Create" : "";

  return (
    <div className="flex h-dvh sm:h-screen flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between pl-4 pr-3 sm:px-4 w-full bg-background border-b border-border pt-[env(safe-area-inset-top)]">
        {showTopBar ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="min-w-[48px] min-h-[48px] touch-manipulation text-foreground"
              aria-label={headerState.type === "edition" ? "Close" : headerState.type === "loading" ? "Back" : "Exit"}
              onClick={() => {
                if (headerState.type === "edition") headerState.onClose();
                if (headerState.type === "loading") headerState.onStop();
                if (headerState.type === "results") headerState.onClose();
              }}
            >
              {headerState.type === "loading" ? (
                <ArrowLeft className="h-5 w-5 text-muted-foreground" />
              ) : (
                <X className="h-5 w-5 text-muted-foreground" />
              )}
            </Button>
            <div className="flex-1 px-2 text-left min-w-0">
              {"title" in headerState && headerState.title ? (
                <p className="truncate text-sm font-medium text-foreground">
                  {headerState.title}
                </p>
              ) : null}
            </div>
            {(headerState.type === "edition" || headerState.type === "results") &&
              "onEditTitle" in headerState &&
              headerState.onEditTitle ? (
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 shrink-0 text-foreground"
                aria-label="Edit title"
                onClick={headerState.onEditTitle}
              >
                <Pencil className="h-4 w-4 text-muted-foreground" />
              </Button>
            ) : null}
          </>
        ) : defaultTitle ? (
          <>
            {pathname === "/create" ? (
              <Link href="/" className="flex shrink-0" aria-label="Shoturo">
                <Image
                  src="/isotipo.png"
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              </Link>
            ) : (
              <p className="truncate text-sm font-medium text-foreground flex-1 min-w-0">{defaultTitle}</p>
            )}
            {pathname === "/create" && (
              <div className="shrink-0 pl-2">
                <UserButton
                  appearance={{
                    elements: { avatarBox: "h-9 w-9" },
                  }}
                />
              </div>
            )}
          </>
        ) : null}
      </header>

      <main id="main-content" className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative" role="main">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
