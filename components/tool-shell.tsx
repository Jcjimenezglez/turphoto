"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { X, ArrowLeft, Pencil, Plus, History, Home, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader, type ToolHeaderState } from "@/contexts/tool-header-context";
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

  return (
    <div className="flex h-dvh sm:h-screen flex-col md:flex-row bg-background">
      {/* Mobile: top header */}
      <header className="flex md:hidden h-14 shrink-0 items-center justify-between pl-4 pr-3 w-full bg-background border-b border-border pt-[env(safe-area-inset-top)]">
        {showTopBar ? (
          <MobileTopBar headerState={headerState as Exclude<ToolHeaderState, { type: "default" }>} />
        ) : (
          <MobileDefaultHeader />
        )}
      </header>

      {/* Desktop: sidebar left */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-muted/30">
        <div className="flex flex-col min-h-0 flex-1 py-4 px-3">
          <Link href="/" className="flex items-center gap-2 px-3 py-2 mb-6" aria-label="Shoturo">
            <Image src="/isotipo.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
            <span className="text-lg font-bold tracking-tight text-foreground">Shoturo</span>
          </Link>
          <nav className="flex flex-col gap-1" aria-label="Tool navigation">
            <Link
              href="/create"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === "/create"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <Home className="h-5 w-5 shrink-0" />
              Create
            </Link>
            <button
              type="button"
              onClick={() => addPhotos?.invokeAddPhotos?.()}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-left w-full"
              aria-label="Add photos"
            >
              <Plus className="h-5 w-5 shrink-0" />
              Add photos
            </button>
            <Link
              href="/history"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname?.startsWith("/history")
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <History className="h-5 w-5 shrink-0" />
              History
            </Link>
            <Link
              href="/settings"
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === "/settings"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <Settings className="h-5 w-5 shrink-0" />
              Settings
            </Link>
          </nav>
          <div className="mt-auto pt-4 border-t border-border">
            <div className="flex items-center gap-2 px-3 py-2">
              <UserButton appearance={{ elements: { avatarBox: "h-9 w-9" } }} />
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col min-h-0 min-w-0 overflow-hidden">
        {/* Desktop: top bar when in edition/loading/results */}
        {showTopBar && (
          <header className="hidden md:flex h-14 shrink-0 items-center justify-between px-4 w-full bg-background border-b border-border">
            <Button
              variant="ghost"
              size="icon"
              className="min-w-[48px] min-h-[48px] text-foreground"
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
                <p className="truncate text-sm font-medium text-foreground">{headerState.title}</p>
              ) : null}
            </div>
            {(headerState.type === "edition" || headerState.type === "results") &&
              "onEditTitle" in headerState &&
              headerState.onEditTitle ? (
              <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" aria-label="Edit title" onClick={headerState.onEditTitle}>
                <Pencil className="h-4 w-4 text-muted-foreground" />
              </Button>
            ) : null}
          </header>
        )}

        <main id="main-content" className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative" role="main">
          {children}
        </main>

        <BottomNav />
      </div>
    </div>
  );
}

function MobileTopBar({ headerState }: { headerState: Exclude<ToolHeaderState, { type: "default" }> }) {
  return (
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
          <p className="truncate text-sm font-medium text-foreground">{headerState.title}</p>
        ) : null}
      </div>
      {(headerState.type === "edition" || headerState.type === "results") &&
        "onEditTitle" in headerState &&
        headerState.onEditTitle ? (
        <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" aria-label="Edit title" onClick={headerState.onEditTitle}>
          <Pencil className="h-4 w-4 text-muted-foreground" />
        </Button>
      ) : null}
    </>
  );
}

function MobileDefaultHeader() {
  return (
    <>
      <Link href="/" className="flex shrink-0" aria-label="Shoturo">
        <Image src="/isotipo.png" alt="" width={40} height={40} className="h-10 w-10 object-contain" />
      </Link>
      <div className="flex-1" />
      <UserButton appearance={{ elements: { avatarBox: "h-9 w-9" } }} />
    </>
  );
}
