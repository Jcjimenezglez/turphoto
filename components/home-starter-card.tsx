"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useAddPhotos } from "@/contexts/add-photos-context";
import {
  rememberHomeStarterSelection,
  type HomeStarterCard as HomeStarterCardData,
} from "@/lib/home-starter-catalog";
import { cn } from "@/lib/utils";

export function HomeStarterCard({
  card,
  priority = false,
  className,
}: {
  card: HomeStarterCardData;
  priority?: boolean;
  className?: string;
}) {
  const addPhotos = useAddPhotos();

  return (
    <button
      type="button"
      aria-label={`Start edit with ${card.label}`}
      onClick={() => {
        rememberHomeStarterSelection(card);
        addPhotos?.invokeAddPhotos?.();
      }}
      data-starter-card=""
      data-quick-action=""
      draggable={false}
      className={cn(
        "group flex shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-background text-left transition-colors hover:border-black/[0.16]",
        className
      )}
    >
      <span className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <Image
          src={card.image}
          alt={card.imageAlt}
          fill
          className="pointer-events-none object-cover"
          draggable={false}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 70vw"
          priority={priority}
        />
      </span>
      <span className="flex items-center gap-2 px-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-foreground">
            {card.label}
          </span>
          {card.subtitle ? (
            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
              {card.subtitle}
            </span>
          ) : null}
        </span>
        <span
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"
          aria-hidden
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </span>
    </button>
  );
}
