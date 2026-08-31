import type { Metadata } from "next";
import { PhotosSectionPage } from "../photos-section";
import { TOOL_UPLOADS_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_UPLOADS_PAGE_METADATA;

export default function UploadsPage() {
  return <PhotosSectionPage section="history" />;
}
