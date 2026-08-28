import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CarPhotoUploadLazy } from "@/components/car-photo-upload-lazy";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { loadPhotoSetWithJobs, loadPhotoSetWithJobsForClerk } from "@/lib/photo-set-load";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

async function PhotoSetDetailLoaded({ params }: Props) {
  const [{ userId: clerkUserId }, { id }] = await Promise.all([auth(), params]);
  if (!clerkUserId) redirect("/sign-in");
  if (!id) redirect("/photos?tab=history");

  const [access, clerkLoaded] = await Promise.all([
    requireToolPageAccess(),
    loadPhotoSetWithJobsForClerk(clerkUserId, id).catch(() => null),
  ]);
  const loaded = clerkLoaded ?? (await loadPhotoSetWithJobs(access.userId, id));
  const initialResume: PhotoSetResumeSeed = loaded.ok
    ? { set: loaded.set, jobs: loaded.jobs }
    : { error: loaded.status === 503 ? loaded.error : "Could not load this session." };

  return (
    <CarPhotoUploadLazy
      resumeSetId={id}
      initialResume={initialResume}
      remainingPhotos={access.credits}
      canGenerate={access.canGenerate}
      hasPaidEntitlement={access.hasPaidEntitlement}
    />
  );
}

export default function PhotoSetDetailPage({ params }: Props) {
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <Suspense fallback={<HomeDashboardSkeleton />}>
        <PhotoSetDetailLoaded params={params} />
      </Suspense>
    </div>
  );
}
