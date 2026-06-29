"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, History, Home, BadgeDollarSign } from "lucide-react";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { useAffiliateModal } from "@/contexts/affiliate-modal-context";
import { useToolHeader } from "@/contexts/tool-header-context";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const addPhotos = useAddPhotos();
  const affiliateModal = useAffiliateModal();
  const toolHeader = useToolHeader();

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
      className="relative z-50 flex shrink-0 md:hidden items-center justify-around h-16 px-4 pb-[env(safe-area-inset-bottom)] bg-background border-t border-border"
      aria-label="Main navigation"
    >
      <Link
        href="/home"
        className={cn(
          "flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[48px] rounded-[12px] touch-manipulation transition-colors hover:bg-muted/50",
          pathname === "/home" ? "text-foreground bg-muted/30" : "text-muted-foreground"
        )}
        aria-label="Home"
      >
        <Home className="h-6 w-6" strokeWidth={pathname === "/home" ? 2.5 : 2} />
        <span className={cn("text-[10px]", pathname === "/home" ? "font-semibold" : "font-medium")}>Home</span>
      </Link>

      <button
        type="button"
        onClick={() => affiliateModal?.openAffiliateModal()}
        className={cn(
          "flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[48px] rounded-[12px] touch-manipulation transition-colors hover:bg-muted/50",
          affiliateModal?.affiliateModalOpen ? "text-foreground bg-muted/30" : "text-muted-foreground"
        )}
        aria-label="Affiliates"
      >
        <BadgeDollarSign
          className="h-6 w-6"
          strokeWidth={affiliateModal?.affiliateModalOpen ? 2.5 : 2}
        />
        <span
          className={cn(
            "text-[10px]",
            affiliateModal?.affiliateModalOpen ? "font-semibold" : "font-medium"
          )}
        >
          Affiliates
        </span>
      </button>

      <button
        type="button"
        onClick={handleAddPhoto}
        className="flex items-center justify-center min-w-[56px] min-h-[56px] -mt-4 rounded-[100px] touch-manipulation bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-lg"
        aria-label="Add Photo"
      >
        <Plus className="h-7 w-7" />
      </button>

      <Link
        href="/history"
        className={cn(
          "flex flex-col items-center justify-center gap-1 min-w-[56px] min-h-[48px] rounded-[12px] touch-manipulation transition-colors hover:bg-muted/50",
          pathname?.startsWith("/history") ? "text-foreground bg-muted/30" : "text-muted-foreground"
        )}
        aria-label="History"
      >
        <History className="h-6 w-6" strokeWidth={pathname?.startsWith("/history") ? 2.5 : 2} />
        <span className={cn("text-[10px]", pathname?.startsWith("/history") ? "font-semibold" : "font-medium")}>History</span>
      </Link>
    </nav>
  );
}
