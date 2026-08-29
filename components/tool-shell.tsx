"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { UserMenu } from "@/components/user-menu";
import { CreditsBadge } from "@/components/credits-badge";
import { X, ChevronLeft, Share, Plus, Pencil, Home, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToolHeader, type ToolHeaderState } from "@/contexts/tool-header-context";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { BottomNav } from "@/components/bottom-nav";
import { isPhotosSectionPath } from "@/lib/photos-nav";
import { toolNavItemClassName, toolPageTitle } from "@/lib/tool-chrome";
import { cn } from "@/lib/utils";

export function ToolShell({
  children,
  mobileCredits,
  mobileMenu,
  desktopCredits,
  desktopMenu,
}: {
  children: ReactNode;
  mobileCredits?: ReactNode;
  mobileMenu?: ReactNode;
  desktopCredits?: ReactNode;
  desktopMenu?: ReactNode;
}) {
  const pathname = usePathname();
  const toolHeader = useToolHeader();
  const addPhotos = useAddPhotos();
  const headerState = toolHeader?.headerState ?? { type: "default" as const };

  const showTopBar =
    headerState.type === "edition" ||
    headerState.type === "loading" ||
    headerState.type === "results";
  const homeActive = pathname === "/home";
  const photosActive = isPhotosSectionPath(pathname);

  return (
    <div className="flex h-dvh sm:h-screen flex-col bg-background">
      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        <header className="flex h-12 min-h-12 w-full shrink-0 items-center border-b border-border bg-background px-3 pt-[env(safe-area-inset-top)] md:hidden">
          {showTopBar ? (
            <MobileTopBar headerState={headerState as Exclude<ToolHeaderState, { type: "default" }>} />
          ) : (
            <MobileDefaultHeader
              title={toolPageTitle(pathname)}
              mobileCredits={mobileCredits}
              mobileMenu={mobileMenu}
            />
          )}
        </header>

        {!showTopBar ? (
          <aside className="hidden md:flex md:w-56 md:shrink-0 md:flex-col md:border-r md:border-sidebar-border md:bg-sidebar">
            <div className="flex h-12 shrink-0 items-center gap-2 px-3">
              <Link href="/home" className="flex min-w-0 items-center gap-2" aria-label="Shoturo Home">
                <Image
                  src="/icon.png?v=3"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-5 rounded-md object-contain"
                />
                <span className="truncate text-[13px] font-medium text-foreground">Shoturo</span>
              </Link>
            </div>
            <div className="px-3 pb-3">
              <button
                type="button"
                onClick={() => addPhotos?.invokeAddPhotos?.()}
                className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-border bg-background text-[13px] font-medium text-foreground shadow-xs hover:bg-muted"
                aria-label="Add photos"
              >
                <Plus className="h-4 w-4" />
                New
              </button>
            </div>
            <nav className="flex flex-col gap-0.5 px-2" aria-label="Tool navigation">
              <Link
                href="/home"
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                  toolNavItemClassName(homeActive)
                )}
                aria-current={homeActive ? "page" : undefined}
              >
                <Home className="h-4 w-4 shrink-0" strokeWidth={homeActive ? 2.25 : 2} />
                Home
              </Link>
              <Link
                href="/photos"
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px] transition-colors",
                  toolNavItemClassName(photosActive)
                )}
                aria-current={photosActive ? "page" : undefined}
              >
                <Images className="h-4 w-4 shrink-0" strokeWidth={photosActive ? 2.25 : 2} />
                Photos
              </Link>
            </nav>
            <div className="mt-auto flex items-center gap-1 border-t border-sidebar-border px-2 py-2">
              <div className="min-w-0 flex-1">
                {desktopMenu ?? <UserMenu variant="sidebar" avatarClassName="h-6 w-6" />}
              </div>
              {desktopCredits ?? <CreditsBadge compact />}
            </div>
          </aside>
        ) : null}

        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {showTopBar && headerState.type === "loading" ? (
            <header className="hidden h-12 shrink-0 items-center justify-between border-b border-border bg-background px-3 md:flex">
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-foreground"
                aria-label="Back"
                onClick={() => {
                  if (headerState.type === "loading") headerState.onStop();
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-0 flex-1 px-2 text-left">
                <p className="truncate text-[13px] font-medium text-foreground">
                  {"title" in headerState ? headerState.title?.trim() || "Untitled" : "Untitled"}
                </p>
              </div>
            </header>
          ) : null}
          <main
            id="main-content"
            className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
            role="main"
          >
            {children}
          </main>

          <BottomNav />
        </div>
      </div>
    </div>
  );
}

function MobileTopBar({ headerState }: { headerState: Exclude<ToolHeaderState, { type: "default" }> }) {
  const isResultsView = headerState.type === "results";
  const title = ("title" in headerState ? headerState.title?.trim() : null) || "Untitled";
  const canEditTitle =
    headerState.type === "edition" && "onEditTitle" in headerState && Boolean(headerState.onEditTitle);
  const editTitleDisabled = headerState.type === "edition" && Boolean(headerState.editTitleDisabled);
  const canShare = headerState.type === "results" && "onShare" in headerState && Boolean(headerState.onShare);

  return (
    <div className="flex w-full items-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 touch-manipulation text-foreground"
        aria-label={isResultsView ? "Close" : "Back"}
        onClick={() => {
          if (headerState.type === "edition") headerState.onClose();
          if (headerState.type === "loading") headerState.onStop();
          if (headerState.type === "results") headerState.onClose();
        }}
      >
        {isResultsView ? <X className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </Button>

      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-[13px] font-medium text-foreground">{title}</p>
      </div>

      {canEditTitle ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 touch-manipulation text-foreground"
          aria-label="Edit vehicle details"
          disabled={editTitleDisabled}
          onClick={headerState.type === "edition" ? headerState.onEditTitle : undefined}
        >
          <Pencil className="h-4 w-4" />
        </Button>
      ) : canShare ? (
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0 touch-manipulation text-foreground"
          aria-label="Share"
          onClick={headerState.type === "results" ? headerState.onShare : undefined}
        >
          <Share className="h-4 w-4" />
        </Button>
      ) : null}
    </div>
  );
}

function MobileDefaultHeader({
  title,
  mobileCredits,
  mobileMenu,
}: {
  title: string;
  mobileCredits?: ReactNode;
  mobileMenu?: ReactNode;
}) {
  return (
    <div className="flex w-full items-center gap-2">
      <h1 className="min-w-0 flex-1 truncate text-[15px] font-medium text-foreground">{title}</h1>
      <div className="flex shrink-0 items-center gap-1.5">
        {mobileCredits ?? <CreditsBadge compact />}
        {mobileMenu ?? <UserMenu avatarClassName="h-6 w-6" />}
      </div>
    </div>
  );
}
