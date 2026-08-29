"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CarPhotoUploadLazy } from "@/components/car-photo-upload-lazy";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { useAddPhotos } from "@/contexts/add-photos-context";
import { shouldMountHomeEditor } from "@/lib/home-editor-gate";
import { ACTIVE_CREATE_SET_COOKIE, type PhotoSetResumeSeed } from "@/lib/photo-set-resume";
import { fetchToolMe, getCachedToolMe } from "@/lib/tool-me-client";

type EditorAccess = {
  remainingPhotos: number;
  canGenerate: boolean;
  hasPaidEntitlement: boolean;
};

export function HomeToolEntry({
  remainingPhotos,
  canGenerate,
  hasPaidEntitlement,
  initialResume,
  idleSlot,
}: {
  remainingPhotos?: number;
  canGenerate?: boolean;
  hasPaidEntitlement?: boolean;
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
  const [access, setAccess] = useState<EditorAccess | null>(() => {
    if (typeof remainingPhotos === "number") {
      return {
        remainingPhotos,
        canGenerate: Boolean(canGenerate),
        hasPaidEntitlement: Boolean(hasPaidEntitlement),
      };
    }
    const cached = getCachedToolMe()?.user;
    if (typeof cached?.credits !== "number") return null;
    return {
      remainingPhotos: cached.credits,
      canGenerate: cached.credits > 0,
      hasPaidEntitlement: Boolean(cached.hasPaidEntitlement),
    };
  });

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

  useEffect(() => {
    if (!showEditor || access) return;
    const cached = getCachedToolMe()?.user;
    if (typeof cached?.credits === "number") {
      setAccess({
        remainingPhotos: cached.credits,
        canGenerate: cached.credits > 0,
        hasPaidEntitlement: Boolean(cached.hasPaidEntitlement),
      });
      return;
    }
    let cancelled = false;
    fetchToolMe()
      .then((data) => {
        if (cancelled) return;
        const credits = data.user?.credits ?? 0;
        setAccess({
          remainingPhotos: credits,
          canGenerate: credits > 0,
          hasPaidEntitlement: Boolean(data.user?.hasPaidEntitlement),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setAccess({ remainingPhotos: 0, canGenerate: false, hasPaidEntitlement: false });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [showEditor, access]);

  if (!showEditor) {
    return idleSlot;
  }
  if (!access) {
    return <HomeDashboardSkeleton />;
  }

  return (
    <CarPhotoUploadLazy
      remainingPhotos={access.remainingPhotos}
      canGenerate={access.canGenerate}
      hasPaidEntitlement={access.hasPaidEntitlement}
      initialResume={initialResume}
    />
  );
}
