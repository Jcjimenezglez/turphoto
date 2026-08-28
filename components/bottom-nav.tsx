"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Home, Images } from "lucide-react";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { useToolHeader } from "@/contexts/tool-header-context";
import { isPhotosSectionPath } from "@/lib/photos-nav";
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

  const handleAddPhoto = () => {
    addPhotos?.invokeAddPhotos();
  };

  if (hideNav) return null;

  return (
    <nav
      className="relative z-50 flex h-16 shrink-0 items-center justify-around border-t border-border bg-background px-4 pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Main navigation"
    >
      <Link
        href="/home"
        className={cn(
          "flex min-h-[48px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[12px] touch-manipulation",
          homeActive ? "text-foreground" : "text-muted-foreground"
        )}
        aria-label="Home"
        aria-current={homeActive ? "page" : undefined}
      >
        <Home className="h-6 w-6" strokeWidth={homeActive ? 2.5 : 2} />
        <span className={cn("text-[10px]", homeActive ? "font-semibold" : "font-medium")}>Home</span>
      </Link>

      <button
        type="button"
        onClick={handleAddPhoto}
        className="flex min-h-[56px] min-w-[56px] -mt-4 items-center justify-center rounded-full bg-foreground text-background shadow-lg touch-manipulation"
        aria-label="Add Photo"
      >
        <Plus className="h-7 w-7" />
      </button>

      <Link
        href="/photos"
        className={cn(
          "flex min-h-[48px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-[12px] touch-manipulation",
          photosActive ? "text-brand" : "text-muted-foreground"
        )}
        aria-label="Photos"
        aria-current={photosActive ? "page" : undefined}
      >
        <Images className="h-6 w-6" strokeWidth={photosActive ? 2.5 : 2} />
        <span className={cn("text-[10px]", photosActive ? "font-semibold" : "font-medium")}>Photos</span>
      </Link>
    </nav>
  );
}
