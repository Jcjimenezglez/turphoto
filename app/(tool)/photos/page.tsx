import { redirect } from "next/navigation";
import { TOOL_PHOTOS_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import type { Metadata } from "next";

export const metadata: Metadata = TOOL_PHOTOS_PAGE_METADATA;

type PhotosPageProps = {
  searchParams: Promise<{ tab?: string; folder?: string }>;
};

/** Legacy Photos URL — History and Garage are separate destinations now. */
export default async function PhotosRedirectPage({ searchParams }: PhotosPageProps) {
  const params = await searchParams;
  if (params.tab === "history") redirect("/history");
  if (typeof params.folder === "string" && params.folder.trim()) {
    redirect(`/garage/${encodeURIComponent(params.folder.trim())}`);
  }
  redirect("/garage");
}
