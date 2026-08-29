import type { Metadata } from "next";
import { PhotosSectionPage } from "../photos-section";
import { TOOL_HISTORY_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_HISTORY_PAGE_METADATA;

export default function HistoryPage() {
  return <PhotosSectionPage section="history" />;
}
