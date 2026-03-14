"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { X, ArrowLeft, Pencil, Plus, History, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader } from "@/contexts/tool-header-context";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { BottomNav } from "@/components/bottom-nav";
import { cn } from "@/lib/utils";

export function ToolShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const toolHeader = useToolHeader();
  const addPhotos = useAddPhotos();
  const headerState = toolHeader?.headerState ?? { type: "default" as const };

  const showTopBar =
    headerState.type === "edition" ||
    headerState.type === "loading" ||
    headerState.type === "results";

  const defaultTitle =
    pathname === "/history" ? "History" : pathname?.startsWith("/history/") ? "" : pathname === "/create" ? "Create" : "";

  return (
    <div className="flex h-dvh sm:h-screen flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center justify-between pl-4 pr-3 sm:px-6 md:px-8 w-full bg-background border-b border-border pt-[env(safe-area-inset-top)]">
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
        ) : (
          <>
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <Link href="/" className="flex shrink-0" aria-label="Shoturo">
                <Image
                  src="/isotipo.png"
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
              </Link>
              {/* Desktop nav - hidden on mobile, shown md+ */}
              <nav className="hidden md:flex items-center gap-1" aria-label="Tool navigation">
                <Link
                  href="/create"
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    pathname === "/create"
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <Home className="h-4 w-4" />
                  Create
                </Link>
                <button
                  type="button"
                  onClick={() => addPhotos?.invokeAddPhotos?.()}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                  aria-label="Add photos"
                >
                  <Plus className="h-4 w-4" />
                  Add photos
                </button>
                <Link
                  href="/history"
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    pathname?.startsWith("/history")
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <History className="h-4 w-4" />
                  History
                </Link>
              </nav>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <UserButton
                appearance={{
                  elements: { avatarBox: "h-9 w-9" },
                }}
              />
            </div>
          </>
        )}
      </header>

      <main id="main-content" className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative" role="main">
        {children}
      </main>

      <BottomNav />
    </div>
  );
}
