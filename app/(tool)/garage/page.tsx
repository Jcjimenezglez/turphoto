import type { Metadata } from "next";
import { PhotosSectionPage } from "../photos-section";
import { TOOL_GARAGE_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_GARAGE_PAGE_METADATA;

export default function GaragePage() {
  return <PhotosSectionPage section="garage" />;
}
