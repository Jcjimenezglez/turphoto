"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Home, Images } from "lucide-react";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { useToolHeader } from "@/contexts/tool-header-context";
import { isPhotosSectionPath } from "@/lib/photos-nav";
import { toolNavItemClassName } from "@/lib/tool-chrome";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const addPhotos = useAddPhotos();
  const toolHeader = useToolHeader();
  const photosActive = isPhotosSectionPath(pathname);
  const homeActive = pathname === "/home";

  const hideNav =
    toolHeader?.headerState?.type === "edition" ||
    toolHeader?.headerState?.type === "loading" ||
    toolHeader?.headerState?.type === "results";

  if (hideNav) return null;

  return (
    <nav
      className="relative z-50 grid h-14 shrink-0 grid-cols-3 border-t border-border bg-background px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Main navigation"
    >
      <Link
        href="/home"
        className={cn(
          "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] touch-manipulation",
          toolNavItemClassName(homeActive)
        )}
        aria-label="Home"
        aria-current={homeActive ? "page" : undefined}
      >
        <Home className="h-4 w-4" strokeWidth={homeActive ? 2.25 : 2} />
        Home
      </Link>

      <button
        type="button"
        onClick={() => addPhotos?.invokeAddPhotos()}
        className="flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] font-medium text-foreground touch-manipulation hover:bg-muted/60"
        aria-label="Add photos"
      >
        <Plus className="h-4 w-4" />
        New
      </button>

      <Link
        href="/photos"
        className={cn(
          "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-md text-[11px] touch-manipulation",
          toolNavItemClassName(photosActive)
        )}
        aria-label="Photos"
        aria-current={photosActive ? "page" : undefined}
      >
        <Images className="h-4 w-4" strokeWidth={photosActive ? 2.25 : 2} />
        Photos
      </Link>
    </nav>
  );
}
