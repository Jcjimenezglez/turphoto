import type { Metadata } from "next";
import { StarterSectionPage } from "../starter-section";
import { TOOL_STUDIO_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_STUDIO_PAGE_METADATA;

export default function StudioPage() {
  return <StarterSectionPage section="studio" />;
}
