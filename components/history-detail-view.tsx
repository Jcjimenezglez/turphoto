"use client";

import { CarPhotoUpload } from "@/components/car-photo-upload";

export function HistoryDetailView({
  id,
  remainingPhotos,
  canGenerate,
  hasPaidEntitlement,
}: {
  id: string;
  remainingPhotos: number;
  canGenerate: boolean;
  hasPaidEntitlement: boolean;
}) {
  return (
    <CarPhotoUpload
      resumeSetId={id}
      remainingPhotos={remainingPhotos}
      canGenerate={canGenerate}
      hasPaidEntitlement={hasPaidEntitlement}
    />
  );
}
