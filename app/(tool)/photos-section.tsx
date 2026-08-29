import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PhotosChromeSkeleton } from "@/components/photos-chrome-skeleton";
import { PhotosScreen } from "@/components/photos-screen";
import { loadPhotosOverlapped } from "@/lib/photos-bootstrap";
import type { PhotosTab } from "@/lib/photos-tab-fetch";

export function PhotosSectionFallback({ section }: { section: PhotosTab }) {
  return <PhotosChromeSkeleton cards={section === "history" ? 8 : 4} />;
}

async function PhotosSectionLoaded({
  section,
  folderId,
}: {
  section: PhotosTab;
  folderId: string | null;
}) {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/sign-in");
  const { initial } = await loadPhotosOverlapped(clerkUserId, section, folderId);
  return <PhotosScreen initial={initial} section={section} folderId={folderId} />;
}

export function PhotosSectionPage({
  section,
  folderId = null,
}: {
  section: PhotosTab;
  folderId?: string | null;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Suspense fallback={<PhotosSectionFallback section={section} />}>
        <PhotosSectionLoaded section={section} folderId={folderId} />
      </Suspense>
    </div>
  );
}
