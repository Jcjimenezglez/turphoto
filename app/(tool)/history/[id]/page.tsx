import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { loadPhotoSetWithJobs } from "@/lib/photo-set-load";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { requireToolPageAccess } from "@/lib/tool-access";

const CarPhotoUpload = dynamic(
  () => import("@/components/car-photo-upload").then((mod) => ({ default: mod.CarPhotoUpload })),
  { loading: () => <HomeDashboardSkeleton /> }
);

type Props = { params: Promise<{ id: string }> };

export default async function PhotoSetDetailPage({ params }: Props) {
  const access = await requireToolPageAccess();
  const { id } = await params;
  if (!id) redirect("/photos?tab=history");

  const loaded = await loadPhotoSetWithJobs(access.userId, id);
  const initialResume: PhotoSetResumeSeed = loaded.ok
    ? { set: loaded.set, jobs: loaded.jobs }
    : { error: loaded.status === 503 ? loaded.error : "Could not load this session." };

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <CarPhotoUpload
        resumeSetId={id}
        initialResume={initialResume}
        remainingPhotos={access.credits}
        canGenerate={access.canGenerate}
        hasPaidEntitlement={access.hasPaidEntitlement}
      />
    </div>
  );
}
