"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { LANDING_CORE_STEPS } from "@/lib/seo/landing-content";
import { cn } from "@/lib/utils";
import { MarketingProductStage } from "@/components/landing/marketing-product-stage";

export function LandingWorkflowShowcase() {
  const baseId = useId();
  const [active, setActive] = useState(0);
  const step = LANDING_CORE_STEPS[active] ?? LANDING_CORE_STEPS[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:items-start lg:gap-10">
      <div
        role="tablist"
        aria-label="How Shoturo works"
        className="flex flex-col gap-1"
      >
        {LANDING_CORE_STEPS.map((item, index) => {
          const selected = index === active;
          const tabId = `${baseId}-tab-${index}`;
          const panelId = `${baseId}-panel-${index}`;
          return (
            <button
              key={item.title}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                  e.preventDefault();
                  setActive((index + 1) % LANDING_CORE_STEPS.length);
                } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  setActive(
                    (index - 1 + LANDING_CORE_STEPS.length) % LANDING_CORE_STEPS.length
                  );
                } else if (e.key === "Home") {
                  e.preventDefault();
                  setActive(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  setActive(LANDING_CORE_STEPS.length - 1);
                }
              }}
              className={cn(
                "rounded-xl px-4 py-3.5 text-left transition-colors",
                selected
                  ? "bg-foreground text-background"
                  : "bg-transparent text-foreground hover:bg-black/[0.04]"
              )}
            >
              <span className="block text-[11px] font-medium uppercase tracking-[0.16em] opacity-70">
                Step {index + 1}
              </span>
              <span className="mt-1 block text-base font-medium">{item.title}</span>
              <span
                className={cn(
                  "mt-1 block text-sm leading-relaxed",
                  selected ? "text-background/75" : "text-muted-foreground"
                )}
              >
                {item.description}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
      >
        <MarketingProductStage>
          <Image
            src={step.imageMobile}
            alt={step.alt}
            width={800}
            height={600}
            className="block h-auto w-full object-cover md:hidden"
            sizes="100vw"
            loading="lazy"
          />
          <Image
            src={step.image}
            alt={step.alt}
            width={1280}
            height={800}
            className="hidden h-auto w-full object-cover md:block"
            sizes="(min-width: 1024px) 66vw, 100vw"
            loading="lazy"
          />
        </MarketingProductStage>
      </div>
    </div>
  );
}
