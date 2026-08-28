"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HomeDashboard } from "@/components/home-dashboard";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { ACTIVE_CREATE_SET_COOKIE } from "@/lib/photo-set-resume";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { shouldMountHomeEditor } from "@/lib/home-editor-gate";

const CarPhotoUpload = dynamic(
  () => import("@/components/car-photo-upload").then((mod) => ({ default: mod.CarPhotoUpload })),
  { loading: () => <HomeDashboardSkeleton /> }
);

export function HomeToolEntry({
  remainingPhotos,
  canGenerate,
  hasPaidEntitlement,
  initialResume,
}: {
  remainingPhotos: number;
  canGenerate: boolean;
  hasPaidEntitlement: boolean;
  initialResume?: PhotoSetResumeSeed | null;
}) {
  const addPhotos = useAddPhotos();
  const [showEditor, setShowEditor] = useState(() =>
    shouldMountHomeEditor({
      hasResumeSeed: Boolean(initialResume?.set),
      draftStage: "idle",
      hasStoredActiveSet: false,
    })
  );

  useEffect(() => {
    let hasStoredActiveSet = false;
    try {
      hasStoredActiveSet = Boolean(localStorage.getItem(ACTIVE_CREATE_SET_COOKIE));
    } catch {
      hasStoredActiveSet = false;
    }
    if (
      shouldMountHomeEditor({
        hasResumeSeed: Boolean(initialResume?.set),
        draftStage: addPhotos?.draftStage ?? "idle",
        hasStoredActiveSet,
      })
    ) {
      setShowEditor(true);
    }
  }, [addPhotos?.draftStage, initialResume]);

  if (!showEditor) {
    return <HomeDashboard />;
  }

  return (
    <CarPhotoUpload
      remainingPhotos={remainingPhotos}
      canGenerate={canGenerate}
      hasPaidEntitlement={hasPaidEntitlement}
      initialResume={initialResume}
    />
  );
}
