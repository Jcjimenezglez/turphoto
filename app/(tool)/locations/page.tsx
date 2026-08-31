import type { Metadata } from "next";
import { StarterSectionPage } from "../starter-section";
import { TOOL_LOCATIONS_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_LOCATIONS_PAGE_METADATA;

export default function LocationsPage() {
  return <StarterSectionPage section="locations" />;
}
