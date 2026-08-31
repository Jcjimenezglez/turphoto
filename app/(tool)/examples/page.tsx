import type { Metadata } from "next";
import { StarterSectionPage } from "../starter-section";
import { TOOL_EXAMPLES_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_EXAMPLES_PAGE_METADATA;

export default function ExamplesPage() {
  return <StarterSectionPage section="examples" />;
}
