"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HomeStarterCard } from "@/components/home-starter-card";
import {
  getHomeStarterCarouselCards,
  homeStarterSectionHasMore,
  type HomeStarterSection,
} from "@/lib/home-starter-catalog";
import { cn } from "@/lib/utils";

const DRAG_THRESHOLD_PX = 14;

export function HomeStarterRow({
  section,
  priorityCount = 0,
}: {
  section: HomeStarterSection;
  priorityCount?: number;
}) {
  const cards = getHomeStarterCarouselCards(section);
  const hasMore = homeStarterSectionHasMore(section);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    pointerId: -1,
    startX: 0,
    startScroll: 0,
    moved: false,
    suppressClick: false,
  });
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [dragging, setDragging] = useState(false);

  const syncOverflow = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(max - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncOverflow();
    const observer = new ResizeObserver(syncOverflow);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [cards.length, syncOverflow]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 4) return;
      const mostlyVertical = Math.abs(event.deltaY) > Math.abs(event.deltaX);
      if (!mostlyVertical) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const scrollByCards = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-starter-card]");
    const step = card ? card.getBoundingClientRect().width + 12 : 252;
    el.scrollBy({ left: direction * step * 2, behavior: "smooth" });
  };

  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{section.title}</h2>
        {hasMore ? (
          <Link
            href={section.href}
            className="shrink-0 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            View more
          </Link>
        ) : null}
      </div>
      <div className="relative min-w-0">
        {canScrollLeft ? (
          <button
            type="button"
            aria-label={`Scroll ${section.title} left`}
            onClick={() => scrollByCards(-1)}
            className="absolute left-0 top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.08] bg-background/95 text-foreground shadow-sm md:inline-flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : null}
        {canScrollRight ? (
          <button
            type="button"
            aria-label={`Scroll ${section.title} right`}
            onClick={() => scrollByCards(1)}
            className="absolute right-0 top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-black/[0.08] bg-background/95 text-foreground shadow-sm md:inline-flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : null}
        <div
          ref={scrollerRef}
          onScroll={syncOverflow}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse" || event.button !== 0) return;
            const el = scrollerRef.current;
            if (!el) return;
            dragRef.current = {
              pointerId: event.pointerId,
              startX: event.clientX,
              startScroll: el.scrollLeft,
              moved: false,
              suppressClick: false,
            };
            el.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current;
            if (drag.pointerId !== event.pointerId) return;
            const el = scrollerRef.current;
            if (!el) return;
            const delta = event.clientX - drag.startX;
            if (!drag.moved && Math.abs(delta) < DRAG_THRESHOLD_PX) return;
            if (!drag.moved) {
              drag.moved = true;
              setDragging(true);
            }
            el.scrollLeft = drag.startScroll - delta;
          }}
          onPointerUp={(event) => {
            const drag = dragRef.current;
            if (drag.pointerId !== event.pointerId) return;
            if (drag.moved) drag.suppressClick = true;
            drag.pointerId = -1;
            drag.moved = false;
            setDragging(false);
            window.setTimeout(() => {
              drag.suppressClick = false;
            }, 0);
          }}
          onPointerCancel={() => {
            dragRef.current.pointerId = -1;
            dragRef.current.moved = false;
            dragRef.current.suppressClick = false;
            setDragging(false);
          }}
          onClickCapture={(event) => {
            if (!dragRef.current.suppressClick) return;
            event.preventDefault();
            event.stopPropagation();
            dragRef.current.suppressClick = false;
          }}
          className={cn(
            "-mx-4 overflow-x-auto overscroll-x-contain px-4 touch-pan-x select-none scrollbar-hide md:-mx-6 md:px-6",
            "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            dragging ? "cursor-grabbing select-none" : "md:cursor-grab"
          )}
        >
          <div className="flex w-max snap-x snap-proximity gap-3 pb-1">
            {cards.map((card, index) => (
              <HomeStarterCard
                key={card.id}
                card={card}
                priority={index < priorityCount}
                className="w-[220px] snap-start sm:w-[240px]"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
