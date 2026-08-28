import { Suspense } from "react";
import type { Metadata } from "next";
import { PhotosScreen } from "@/components/photos-screen";
import { loadPhotosBootstrap } from "@/lib/photos-bootstrap";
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
      <div className="grid grid-cols-2 gap-3 px-4 pt-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted/70" />
        ))}
      </div>
    </div>
  );
}

type PhotosPageProps = {
  searchParams: Promise<{ tab?: string; folder?: string }>;
};

async function PhotosBootstrapped({
  userId,
  plan,
  tab,
  folderId,
}: {
  userId: string;
  plan: string | null;
  tab: "garage" | "history";
  folderId: string | null;
}) {
  const initial = await loadPhotosBootstrap({ userId, plan }, tab, folderId);
  return <PhotosScreen initial={initial} />;
}

export default async function PhotosPage({ searchParams }: PhotosPageProps) {
  const access = await requireToolPageAccess();
  const params = await searchParams;
  const tab = params.tab === "history" ? "history" : "garage";
  const folderId =
    typeof params.folder === "string" && params.folder.trim() ? params.folder.trim() : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Suspense fallback={<PhotosFallback />}>
        <PhotosBootstrapped
          userId={access.userId}
          plan={access.plan}
          tab={tab}
          folderId={folderId}
        />
      </Suspense>
    </div>
  );
}
