import type { SolutionMarketingPageOptions } from "@/components/marketing-seo/solution-marketing-page";
import { LEAN_CONTENT_PAGE_OPTIONS } from "@/components/marketing-seo/solution-marketing-page";
import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";
import {
  resolveSolutionExamples,
  resolveSolutionHeroImages,
} from "@/lib/seo/solution-page-defaults";

export const VEHICLE_PAGE_OPTIONS: SolutionMarketingPageOptions = {
  ...LEAN_CONTENT_PAGE_OPTIONS,
  showWorkflowSteps: true,
};

export function resolveVehicleHeroImages(page: MarketingSeoPage): string[] {
  const fromPage = resolveSolutionHeroImages(page);
  if (fromPage.length > 0) return fromPage;

  const examples = resolveSolutionExamples(page);
  return examples
    .flatMap((example) => [example.afterImage, example.beforeImage])
    .filter((src): src is string => Boolean(src));
}
