import type { Metadata } from "next";
import { StarterSectionPage } from "../starter-section";
import { TOOL_LIGHTING_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_LIGHTING_PAGE_METADATA;

export default function LightingPage() {
  return <StarterSectionPage section="lighting" />;
}
