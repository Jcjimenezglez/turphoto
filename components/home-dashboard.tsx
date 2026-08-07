"use client";

import { Car, Store, Wrench, Upload } from "lucide-react";
import { HomeRecentSessions } from "@/components/home-recent-sessions";
import {
  HOME_WORKFLOW_CATALOG,
  type HomeWorkflowSlug,
} from "@/lib/home-workflow-catalog";

type HomeDashboardProps = {
  onAddPhotos: () => void;
  onSelectWorkflow: (slug: HomeWorkflowSlug) => void;
  exhaustedFreeTrial?: boolean;
};

const WORKFLOW_ICONS = {
  "sell-a-car": Car,
  "dealer-lot": Store,
  "quick-fix": Wrench,
} as const;

function StartFromPhotoAction({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-[148px] shrink-0 flex-col items-center gap-2 text-center sm:w-[156px]"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-primary bg-primary/5 text-primary transition-colors hover:bg-primary/10 sm:h-16 sm:w-16">
        <Upload className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden />
      </span>
      <span className="max-w-[9rem] text-xs font-medium leading-tight text-foreground sm:text-sm">
        Start from photo
      </span>
    </button>
  );
}

function WorkflowAction({
  slug,
  label,
  description,
  onSelect,
}: {
  slug: HomeWorkflowSlug;
  label: string;
  description: string;
  onSelect: (slug: HomeWorkflowSlug) => void;
}) {
  const Icon = WORKFLOW_ICONS[slug];

  return (
    <button
      type="button"
      onClick={() => onSelect(slug)}
      className="relative flex w-[104px] shrink-0 flex-col items-center gap-2 text-center sm:w-[112px]"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F6F5F2] text-foreground transition-transform hover:scale-[1.03] sm:h-16 sm:w-16">
        <Icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden />
      </span>
      <span className="max-w-[6.5rem] text-xs font-medium leading-tight text-foreground">{label}</span>
      <span className="max-w-[6.5rem] text-[10px] leading-tight text-muted-foreground">{description}</span>
    </button>
  );
}

export function HomeDashboard({ onAddPhotos, onSelectWorkflow }: HomeDashboardProps) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 md:px-8 md:py-6">
        <h1 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">Home</h1>
        <p className="mt-1 text-sm text-muted-foreground">Pick a workflow, then upload your car photo.</p>

        <section className="mt-6 flex items-start gap-3 sm:gap-4">
          <StartFromPhotoAction onClick={onAddPhotos} />

          <div className="min-w-0 flex-1 overflow-x-auto pb-1 scrollbar-hide">
            <div className="flex w-max items-start gap-3 pr-1 sm:gap-4">
              {HOME_WORKFLOW_CATALOG.map((workflow) => (
                <WorkflowAction
                  key={workflow.slug}
                  slug={workflow.slug}
                  label={workflow.label}
                  description={workflow.description}
                  onSelect={onSelectWorkflow}
                />
              ))}
            </div>
          </div>
        </section>

        <div className="mt-10">
          <HomeRecentSessions />
        </div>
      </div>
    </div>
  );
}
