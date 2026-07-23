"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { UserMenu } from "@/components/user-menu";
import { CreditsBadge } from "@/components/credits-badge";
import { X, ChevronLeft, Share, Plus, History, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader, type ToolHeaderState } from "@/contexts/tool-header-context";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { BottomNav } from "@/components/bottom-nav";
import { AffiliateProgramBanner } from "@/components/affiliate-program-banner";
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

  const showAffiliateBanner = pathname === "/home" && !showTopBar;

  return (
    <div className="flex h-dvh sm:h-screen flex-col bg-background">
      {showAffiliateBanner ? <AffiliateProgramBanner /> : null}
      <div className="relative flex flex-1 min-h-0 flex-col md:flex-row">
      {/* Mobile: top header */}
      <header className="flex md:hidden h-14 min-h-14 shrink-0 items-center justify-between px-4 w-full bg-background border-b border-border pt-[env(safe-area-inset-top)]">
        {showTopBar ? (
          <MobileTopBar headerState={headerState as Exclude<ToolHeaderState, { type: "default" }>} pathname={pathname} />
        ) : (
          <MobileDefaultHeader />
        )}
      </header>

      {/* Desktop: collapsed sidebar (hidden on Edit, Loading, Results) */}
        {!showTopBar && (
        <>
        <aside className="hidden md:flex md:w-16 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-muted/30">
        <div className="flex flex-col min-h-0 flex-1 py-4 px-2 items-center">
          <nav className="flex flex-col gap-3 items-center w-full" aria-label="Tool navigation">
            <button
              type="button"
              onClick={() => addPhotos?.invokeAddPhotos?.()}
              className="flex flex-col items-center justify-center w-12 h-12 rounded-[100px] bg-primary text-primary-foreground hover:opacity-90 transition-opacity shrink-0"
              aria-label="Add photos"
              title="Add photos"
            >
              <Plus className="h-5 w-5" />
            </button>
            <Link
              href="/home"
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-colors min-w-0 w-full",
                pathname === "/home"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              aria-label="Home"
              title="Home"
            >
              <Home className="h-5 w-5 shrink-0" strokeWidth={pathname === "/home" ? 2.5 : 2} />
              <span className={cn("text-[10px] truncate w-full text-center", pathname === "/home" ? "font-semibold" : "font-medium")}>Home</span>
            </Link>
            <Link
              href="/history"
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 px-1 rounded-xl transition-colors min-w-0 w-full",
                pathname?.startsWith("/history")
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
              aria-label="History"
              title="History"
            >
              <History className="h-5 w-5 shrink-0" strokeWidth={pathname?.startsWith("/history") ? 2.5 : 2} />
              <span className={cn("text-[10px] truncate w-full text-center", pathname?.startsWith("/history") ? "font-semibold" : "font-medium")}>History</span>
            </Link>
          </nav>
          <div className="mt-auto pt-4 border-t border-border w-full flex justify-center">
            <UserMenu avatarClassName="h-9 w-9" />
          </div>
        </div>
      </aside>
        <div className="hidden md:block absolute top-4 right-4 z-10">
          <CreditsBadge />
        </div>
        </>
        )}

      {/* Main content area */}
      <div className="flex flex-1 flex-col min-h-0 min-w-0 overflow-hidden relative">
        {/* Desktop: top bar when in loading only (edition and results Close in image area) */}
        {showTopBar && headerState.type === "loading" && (
          <header className="hidden md:flex h-14 shrink-0 items-center justify-between px-4 w-full bg-background border-b border-border">
            <Button
              variant="ghost"
              size="icon"
              className="min-w-[48px] min-h-[48px] text-foreground"
              aria-label={headerState.type === "loading" ? "Back" : "Exit"}
              onClick={() => {
                if (headerState.type === "loading") headerState.onStop();
              }}
            >
              <ChevronLeft className="h-5 w-5 text-muted-foreground" />
            </Button>
            <div className="flex-1 px-2 text-left min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {"title" in headerState ? headerState.title?.trim() || "Untitled" : "Untitled"}
              </p>
            </div>
          </header>
        )}

        <main id="main-content" className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden relative" role="main">
          {children}
        </main>

        <BottomNav />
      </div>
      </div>
    </div>
  );
}

function MobileTopBar({ headerState, pathname }: { headerState: Exclude<ToolHeaderState, { type: "default" }>; pathname: string }) {
  const isResultsFromHome = headerState.type === "results" && pathname === "/home";
  const title = ("title" in headerState ? headerState.title?.trim() : null) || "Untitled";
  const canEditTitle =
    headerState.type === "edition" && "onEditTitle" in headerState && Boolean(headerState.onEditTitle);
  const editTitleDisabled =
    headerState.type === "edition" && Boolean(headerState.editTitleDisabled);
  const titleReadyToEdit = canEditTitle && !editTitleDisabled;
  const canShare =
    headerState.type === "results" && "onShare" in headerState && Boolean(headerState.onShare);
  const canAdd =
    headerState.type === "edition" &&
    "showAdd" in headerState &&
    headerState.showAdd &&
    Boolean(headerState.onAdd);

  return (
    <div className="flex w-full items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        className="min-h-[36px] min-w-[36px] shrink-0 touch-manipulation text-foreground"
        aria-label={isResultsFromHome ? "Close" : "Back"}
        onClick={() => {
          if (headerState.type === "edition") headerState.onClose();
          if (headerState.type === "loading") headerState.onStop();
          if (headerState.type === "results") headerState.onClose();
        }}
      >
        {isResultsFromHome ? (
          <X className="h-5 w-5 text-muted-foreground" />
        ) : (
          <ChevronLeft className="h-5 w-5 text-muted-foreground" />
        )}
      </Button>

      <div className="min-w-0 flex-1 text-left">
        {canEditTitle ? (
          <button
            type="button"
            className={cn(
              "block max-w-full truncate text-left text-sm font-medium text-foreground disabled:opacity-60",
              titleReadyToEdit && "underline underline-offset-2"
            )}
            onClick={headerState.type === "edition" ? headerState.onEditTitle : undefined}
            disabled={editTitleDisabled}
            aria-label="Edit vehicle details"
          >
            {title}
          </button>
        ) : (
          <p className="truncate text-sm font-medium text-foreground">{title}</p>
        )}
      </div>

      {canAdd ? (
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-1.5 px-2.5"
          aria-label="Add photos"
          disabled={headerState.type === "edition" ? headerState.addDisabled : false}
          onClick={headerState.type === "edition" ? headerState.onAdd : undefined}
        >
          <Plus className="h-4 w-4" />
          <span className="text-sm font-medium">Add</span>
        </Button>
      ) : canShare ? (
        <Button
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-1.5 px-2.5"
          aria-label="Share"
          onClick={headerState.type === "results" ? headerState.onShare : undefined}
        >
          <Share className="h-4 w-4" />
          <span className="text-sm font-medium">Share</span>
        </Button>
      ) : null}
    </div>
  );
}

function MobileDefaultHeader() {
  return (
    <>
      <Link href="/" className="flex shrink-0 items-center" aria-label="Shoturo">
        <Image src="/logotipo.png?v=3" alt="Shoturo" width={110} height={35} className="h-[35px] w-[110px] object-contain object-left" />
      </Link>
      <div className="flex-1" />
      <div className="flex items-center gap-4 shrink-0">
        <CreditsBadge />
        <UserMenu avatarClassName="h-9 w-9" />
      </div>
    </>
  );
}
