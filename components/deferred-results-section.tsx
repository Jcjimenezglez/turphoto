"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { ResultsSection as ResultsSectionComponent } from "@/components/results-section";

type ResultsSectionProps = ComponentProps<typeof ResultsSectionComponent>;

const ClientResultsSection = dynamic<ResultsSectionProps>(
  () => import("@/components/results-section").then((mod) => mod.ResultsSection),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    ),
  }
);

export function DeferredResultsSection(props: ResultsSectionProps) {
  return <ClientResultsSection {...props} />;
}
