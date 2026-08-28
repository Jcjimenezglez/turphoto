"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CarPhotoUploadLazy } from "@/components/car-photo-upload-lazy";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { ACTIVE_CREATE_SET_COOKIE } from "@/lib/photo-set-resume";
import type { PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { shouldMountHomeEditor } from "@/lib/home-editor-gate";

export function HomeToolEntry({
  remainingPhotos,
  canGenerate,
  hasPaidEntitlement,
  initialResume,
  idleSlot,
}: {
  remainingPhotos: number;
  canGenerate: boolean;
  hasPaidEntitlement: boolean;
  initialResume?: PhotoSetResumeSeed | null;
  idleSlot: ReactNode;
}) {
  const addPhotos = useAddPhotos();
  const [showEditor, setShowEditor] = useState(() =>
    shouldMountHomeEditor({
      hasResumeSeed: Boolean(initialResume?.set),
      draftStage: addPhotos?.draftStage ?? "idle",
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
    return idleSlot;
  }

  return (
    <CarPhotoUploadLazy
      remainingPhotos={remainingPhotos}
      canGenerate={canGenerate}
      hasPaidEntitlement={hasPaidEntitlement}
      initialResume={initialResume}
    />
  );
}
