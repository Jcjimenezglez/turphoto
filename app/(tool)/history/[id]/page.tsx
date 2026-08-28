import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CarPhotoUploadLazy } from "@/components/car-photo-upload-lazy";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { loadPhotoSetWithJobs } from "@/lib/photo-set-load";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

async function PhotoSetDetailLoaded({ params }: Props) {
  const [access, { id }] = await Promise.all([requireToolPageAccess(), params]);
  if (!id) redirect("/photos?tab=history");

  const loaded = await loadPhotoSetWithJobs(access.userId, id);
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
