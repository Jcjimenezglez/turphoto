"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { StepMake as StepMakeComponent } from "@/components/create-wizard/step-make";
import type { LocationPickerTrigger as LocationPickerTriggerComponent } from "@/components/create-wizard/location-picker-trigger";
import type { LightingPickerTrigger as LightingPickerTriggerComponent } from "@/components/create-wizard/lighting-picker-trigger";
import type { EnhancePickerTrigger as EnhancePickerTriggerComponent } from "@/components/create-wizard/enhance-picker-trigger";
import type { EnhanceCleanupToggle as EnhanceCleanupToggleComponent } from "@/components/create-wizard/enhance-cleanup-toggle";

type StepMakeProps = ComponentProps<typeof StepMakeComponent>;
type LocationPickerTriggerProps = ComponentProps<typeof LocationPickerTriggerComponent>;
type LightingPickerTriggerProps = ComponentProps<typeof LightingPickerTriggerComponent>;
type EnhancePickerTriggerProps = ComponentProps<typeof EnhancePickerTriggerComponent>;
type EnhanceCleanupToggleProps = ComponentProps<typeof EnhanceCleanupToggleComponent>;

const ClientStepMake = dynamic<StepMakeProps>(
  () => import("@/components/create-wizard/step-make").then((mod) => mod.StepMake),
  {
    ssr: false,
    loading: () => <div className="min-h-[104px] rounded-[16px] bg-muted/30" aria-hidden />,
  }
);

const ClientLocationPickerTrigger = dynamic<LocationPickerTriggerProps>(
  () => import("@/components/create-wizard/location-picker-trigger").then((mod) => mod.LocationPickerTrigger),
  {
    ssr: false,
    loading: () => <div className="h-12 w-full rounded-[12px] bg-muted/30 sm:w-[220px]" aria-hidden />,
  }
);

const ClientLightingPickerTrigger = dynamic<LightingPickerTriggerProps>(
  () => import("@/components/create-wizard/lighting-picker-trigger").then((mod) => mod.LightingPickerTrigger),
  {
    ssr: false,
    loading: () => <div className="h-12 w-full rounded-[12px] bg-muted/30 sm:w-[220px]" aria-hidden />,
  }
);

const ClientEnhancePickerTrigger = dynamic<EnhancePickerTriggerProps>(
  () => import("@/components/create-wizard/enhance-picker-trigger").then((mod) => mod.EnhancePickerTrigger),
  {
    ssr: false,
    loading: () => <div className="h-12 w-full rounded-[12px] bg-muted/30 sm:w-[220px]" aria-hidden />,
  }
);

export function DeferredStepMake(props: StepMakeProps) {
  return <ClientStepMake {...props} />;
}

export function DeferredLocationPickerTrigger(props: LocationPickerTriggerProps) {
  return <ClientLocationPickerTrigger {...props} />;
}

export function DeferredLightingPickerTrigger(props: LightingPickerTriggerProps) {
  return <ClientLightingPickerTrigger {...props} />;
}

export function DeferredEnhancePickerTrigger(props: EnhancePickerTriggerProps) {
  return <ClientEnhancePickerTrigger {...props} />;
}

const ClientEnhanceCleanupToggle = dynamic<EnhanceCleanupToggleProps>(
  () => import("@/components/create-wizard/enhance-cleanup-toggle").then((mod) => mod.EnhanceCleanupToggle),
  {
    ssr: false,
    loading: () => <div className="h-12 w-full rounded-[12px] bg-muted/30 sm:w-[220px]" aria-hidden />,
  }
);

export function DeferredEnhanceCleanupToggle(props: EnhanceCleanupToggleProps) {
  return <ClientEnhanceCleanupToggle {...props} />;
}
