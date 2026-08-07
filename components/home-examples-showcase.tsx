"use client";

import { Plus } from "lucide-react";
import { DeferredHomeGallery } from "@/components/deferred-home-gallery";

type HomeExamplesShowcaseProps = {
  title?: string;
  showUploadHint?: boolean;
};

export function HomeExamplesShowcase({
  title = "See what Shoturo can do",
  showUploadHint = true,
}: HomeExamplesShowcaseProps) {
  return (
    <section className="w-full">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl lg:text-3xl">
          {title}
        </h2>
        {showUploadHint ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            <span className="md:hidden">
              Tap <Plus className="mx-0.5 inline h-4 w-4 align-text-bottom" aria-hidden /> below
              to upload your car photo.
            </span>
            <span className="hidden md:inline">
              Click <Plus className="mx-0.5 inline h-4 w-4 align-text-bottom" aria-hidden /> in the
              sidebar to upload your car photo.
            </span>
          </p>
        ) : null}
      </div>
      <div className="mt-8 w-full border-y border-border bg-muted/30 py-10 md:py-14">
        <div className="mx-auto w-full max-w-6xl px-2 sm:px-4 md:px-6">
          <DeferredHomeGallery />
        </div>
      </div>
    </section>
  );
}
