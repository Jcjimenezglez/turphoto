"use client";

import dynamic from "next/dynamic";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";

const CarPhotoUpload = dynamic(
  () => import("@/components/car-photo-upload").then((mod) => ({ default: mod.CarPhotoUpload })),
  { loading: () => <HomeDashboardSkeleton /> }
);

export function HistoryDetailView({
  id,
  remainingPhotos,
  canGenerate,
  hasPaidEntitlement,
  initialResume,
}: {
  id: string;
  remainingPhotos: number;
  canGenerate: boolean;
  hasPaidEntitlement: boolean;
  initialResume?: PhotoSetResumeSeed | null;
}) {
  return (
    <CarPhotoUpload
      resumeSetId={id}
      initialResume={initialResume}
      remainingPhotos={remainingPhotos}
      canGenerate={canGenerate}
      hasPaidEntitlement={hasPaidEntitlement}
    />
  );
}
