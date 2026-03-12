"use client";

import { cn } from "@/lib/utils";

const WIZARD_STEPS = ["upload", "photos_list", "background", "light", "make", "results"] as const;
export type WizardStep = (typeof WIZARD_STEPS)[number];

export function getStepIndex(step: WizardStep): number {
  return WIZARD_STEPS.indexOf(step);
}

export function getStepFromIndex(i: number): WizardStep {
  return WIZARD_STEPS[Math.min(Math.max(0, i), WIZARD_STEPS.length - 1)] ?? "upload";
}

export function StepDots({
  currentStep,
  totalPhotos,
  hasAnyEnhanced,
}: {
  currentStep: WizardStep;
  totalPhotos: number;
  hasAnyEnhanced: boolean;
}) {
  const idx = getStepIndex(currentStep);
  const visibleSteps = totalPhotos > 0
    ? hasAnyEnhanced
      ? 6
      : 5
    : 1;

  return (
    <div className="flex items-center justify-center gap-1.5 py-2" aria-label="Progress">
      {WIZARD_STEPS.slice(0, visibleSteps).map((step, i) => (
        <div
          key={step}
          className={cn(
            "h-1.5 rounded-full transition-all",
            i < idx ? "w-4 bg-muted-foreground/40" : i === idx ? "w-6 bg-foreground" : "w-1.5 bg-muted-foreground/30"
          )}
          aria-hidden
        />
      ))}
    </div>
  );
}
