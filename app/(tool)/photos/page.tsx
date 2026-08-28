import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PhotosScreen } from "@/components/photos-screen";
import { loadPhotosBootstrap, loadPhotosGarageOverlapped } from "@/lib/photos-bootstrap";
import { photosGarageCanOverlapAccess } from "@/lib/photos-tab-fetch";
import { TOOL_PHOTOS_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_PHOTOS_PAGE_METADATA;

function PhotosFallback() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-2 border-b border-border">
        <div className="h-11" />
        <div className="h-11" />
      </div>
      <div className="px-4 pt-3">
        <div className="h-3 w-48 animate-pulse rounded bg-muted/50" />
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />
            <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted/70" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-muted/50" />
          </div>
        ))}
      </div>
    </div>
  );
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

  if (photosGarageCanOverlapAccess(tab, folderId)) {
    const { initial } = await loadPhotosGarageOverlapped(clerkUserId);
    return <PhotosScreen initial={initial} />;
  }

  const access = await requireToolPageAccess();
  const initial = await loadPhotosBootstrap({ userId: access.userId, plan: access.plan }, tab, folderId);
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
