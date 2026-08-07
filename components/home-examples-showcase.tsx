"use client";

import { Plus } from "lucide-react";
import { HomeExamplesGallery } from "@/components/home-examples-gallery";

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
      <div className="mt-6 w-full md:mt-8">
        <HomeExamplesGallery />
      </div>
    </section>
  );
}
