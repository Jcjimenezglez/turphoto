import { Plus } from "lucide-react";
import { HomeExamplesGallery } from "@/components/home-examples-gallery";

type HomeExamplesShowcaseProps = {
  title?: string;
  showUploadHint?: boolean;
};

export function HomeExamplesShowcase({
  title = "Examples",
  showUploadHint = true,
}: HomeExamplesShowcaseProps) {
  return (
    <section className="w-full">
      <div className="max-w-xl">
        <h2 className="text-[15px] font-medium tracking-tight text-foreground">{title}</h2>
        {showUploadHint ? (
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            <span className="md:hidden">
              Tap <Plus className="mx-0.5 inline h-3.5 w-3.5 align-text-bottom" aria-hidden /> New
              to upload a car photo.
            </span>
            <span className="hidden md:inline">
              Use <Plus className="mx-0.5 inline h-3.5 w-3.5 align-text-bottom" aria-hidden /> New
              in the sidebar to upload a car photo.
            </span>
          </p>
        ) : null}
      </div>
      <div className="mt-4 w-full md:mt-5">
        <HomeExamplesGallery />
      </div>
    </section>
  );
}
