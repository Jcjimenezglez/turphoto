import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PhotosChromeSkeleton } from "@/components/photos-chrome-skeleton";
import { PhotosScreen } from "@/components/photos-screen";
import { loadPhotosOverlapped } from "@/lib/photos-bootstrap";
import { TOOL_PHOTOS_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";

export const metadata: Metadata = TOOL_PHOTOS_PAGE_METADATA;

function PhotosFallback() {
  return <PhotosChromeSkeleton />;
}

type PhotosPageProps = {
  searchParams: Promise<{ tab?: string; folder?: string }>;
};

async function PhotosWithAccess({ searchParams }: PhotosPageProps) {
  const [{ userId: clerkUserId }, params] = await Promise.all([auth(), searchParams]);
  if (!clerkUserId) redirect("/sign-in");

  const tab = params.tab === "history" ? "history" : "garage";
  const folderId =
    typeof params.folder === "string" && params.folder.trim() ? params.folder.trim() : null;
  const { initial } = await loadPhotosOverlapped(clerkUserId, tab, folderId);
  return <PhotosScreen initial={initial} />;
}

export default function PhotosPage({ searchParams }: PhotosPageProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Suspense fallback={<PhotosFallback />}>
        <PhotosWithAccess searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
