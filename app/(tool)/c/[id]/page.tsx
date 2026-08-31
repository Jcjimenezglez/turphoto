import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CarPhotoUploadLazy } from "@/components/car-photo-upload-lazy";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { PublicResultsView } from "@/components/public-results-view";
import { GarageCarResultsView } from "@/components/garage-car-results-view";
import { getGarageCar, getGarageCarForClerkUser } from "@/lib/garage-persist";
import { loadPhotoSetWithJobs, loadPhotoSetWithJobsForClerk } from "@/lib/photo-set-load";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { loadPublicShareSet } from "@/lib/share-photo-set";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

async function SessionLoaded({ params }: Props) {
  const [{ userId: clerkUserId }, { id }] = await Promise.all([auth(), params]);
  if (!id) redirect("/home");

  if (clerkUserId) {
    const [access, clerkLoaded] = await Promise.all([
      requireToolPageAccess(),
      loadPhotoSetWithJobsForClerk(clerkUserId, id).catch(() => null),
    ]);
    const loaded = clerkLoaded ?? (await loadPhotoSetWithJobs(access.userId, id));
    if (loaded.ok) {
      const initialResume: PhotoSetResumeSeed = { set: loaded.set, jobs: loaded.jobs };
      return (
        <CarPhotoUploadLazy
          createOnly
          resumeSetId={id}
          initialResume={initialResume}
          remainingPhotos={access.credits}
          canGenerate={access.canGenerate}
          hasPaidEntitlement={access.hasPaidEntitlement}
        />
      );
    }

    const clerkGarage = await getGarageCarForClerkUser(clerkUserId, id).catch(() => null);
    const garageDetail =
      clerkGarage?.car
        ? clerkGarage
        : await getGarageCar(access.userId, id, { fields: "full" }).catch(() => null);
    if (garageDetail?.car) {
      const title =
        ("title" in garageDetail.car &&
          typeof garageDetail.car.title === "string" &&
          garageDetail.car.title.trim()) ||
        "Untitled car";
      return <GarageCarResultsView carId={garageDetail.car.id} title={title} photos={garageDetail.photos ?? []} />;
    }

    const shared = await loadPublicShareSet(id);
    if (shared) {
      return (
        <div className="flex min-h-0 w-full flex-1 flex-col">
          <PublicResultsView set={shared} />
        </div>
      );
    }

    // Authenticated upload can land on /c/[id] before the empty draft row exists.
    return (
      <CarPhotoUploadLazy
        createOnly
        resumeSetId={id}
        remainingPhotos={access.credits}
        canGenerate={access.canGenerate}
        hasPaidEntitlement={access.hasPaidEntitlement}
      />
    );
  }

  const shared = await loadPublicShareSet(id);
  if (shared) {
    return (
      <div className="flex min-h-0 w-full flex-1 flex-col">
        <PublicResultsView set={shared} />
      </div>
    );
  }

  redirect("/sign-in");
}

export default function SessionPage({ params }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Suspense fallback={<HomeDashboardSkeleton />}>
        <SessionLoaded params={params} />
      </Suspense>
    </div>
  );
}
