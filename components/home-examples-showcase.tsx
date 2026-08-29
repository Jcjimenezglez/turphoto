import { Plus } from "lucide-react";
import { HomeExamplesGallery } from "@/components/home-examples-gallery";
import { ToolPageHeader } from "@/components/tool-page-header";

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
      <ToolPageHeader
        className="hidden md:block"
        title={title}
        description={
          showUploadHint ? "Use New in the sidebar to upload a car photo." : undefined
        }
      />
      {showUploadHint ? (
        <p className="text-sm text-muted-foreground md:hidden">
          Tap <Plus className="mx-0.5 inline h-3.5 w-3.5 align-text-bottom" aria-hidden /> New
          to upload a car photo.
        </p>
      ) : null}
      <div className="mt-5 w-full md:mt-6">
        <HomeExamplesGallery />
      </div>
    </section>
  );
}
