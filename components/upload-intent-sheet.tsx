"use client";

import { Car, Store, Wrench } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { HOME_WORKFLOW_CATALOG, type HomeWorkflowSlug } from "@/lib/home-workflow-catalog";
import { cn } from "@/lib/utils";

const INTENT_ICONS: Record<HomeWorkflowSlug, typeof Car> = {
  "sell-a-car": Car,
  "dealer-lot": Store,
  "quick-fix": Wrench,
};

const INTENT_COPY: Record<
  HomeWorkflowSlug,
  { title: string; description: string }
> = {
  "sell-a-car": {
    title: "Selling my car",
    description: "White studio look for Marketplace, Craigslist, and classifieds",
  },
  "dealer-lot": {
    title: "Dealer or lot inventory",
    description: "Same background and lighting across every angle",
  },
  "quick-fix": {
    title: "Just fix this photo",
    description: "Clean up background and lighting — no preset scene",
  },
};

type UploadIntentSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (slug: HomeWorkflowSlug | null) => void;
};

export function UploadIntentSheet({
  open,
  onOpenChange,
  onSelect,
}: UploadIntentSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <SheetHeader className="text-left">
          <SheetTitle className="text-xl font-semibold tracking-tight">
            What is this photo for?
          </SheetTitle>
          <SheetDescription>
            Pick a starting point — you can change background and lighting anytime in the editor.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-2 flex flex-col gap-2">
          {HOME_WORKFLOW_CATALOG.map((workflow) => {
            const Icon = INTENT_ICONS[workflow.slug];
            const copy = INTENT_COPY[workflow.slug];
            return (
              <button
                key={workflow.slug}
                type="button"
                onClick={() => onSelect(workflow.slug)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border border-black/[0.08] bg-card px-4 py-3.5 text-left transition-colors",
                  "hover:border-black/[0.14] hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
              >
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F6F5F2] text-foreground/70">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium text-foreground">
                    {copy.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
                    {copy.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onSelect(null)}
          className="mt-1 w-full rounded-xl py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-[#F6F5F2] hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Skip — I&apos;ll choose in the editor
        </button>
      </SheetContent>
    </Sheet>
  );
}
