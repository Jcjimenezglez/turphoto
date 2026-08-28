import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { HomeDashboard } from "@/components/home-dashboard";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { HomeToolEntry } from "@/components/home-tool-entry";
import { idleHomeFallbackKind } from "@/lib/home-editor-gate";
import { loadPhotoSetWithJobs } from "@/lib/photo-set-load";
import {
  ACTIVE_CREATE_SET_COOKIE,
  isPhotoSetId,
  type PhotoSetResumeSeed,
} from "@/lib/photo-set-resume";
import { TOOL_HOME_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_HOME_PAGE_METADATA;

async function loadHomeResumeSeed(
  userId: string,
  storedId: string
): Promise<PhotoSetResumeSeed | null> {
  const loaded = await loadPhotoSetWithJobs(userId, storedId);
  if (!loaded.ok) return null;
  return { set: loaded.set, jobs: loaded.jobs };
}

async function HomeLoaded() {
  const [access, cookieStore] = await Promise.all([requireToolPageAccess(), cookies()]);
  const storedId = cookieStore.get(ACTIVE_CREATE_SET_COOKIE)?.value;
  const initialResume =
    isPhotoSetId(storedId) ? await loadHomeResumeSeed(access.userId, storedId.trim()) : null;
  const hasSeed = Boolean(initialResume?.set);

  return (
    <HomeToolEntry
      remainingPhotos={access.credits}
      canGenerate={access.canGenerate}
      hasPaidEntitlement={access.hasPaidEntitlement}
      initialResume={initialResume}
      idleSlot={hasSeed ? null : <HomeDashboard />}
    />
  );
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const storedId = cookieStore.get(ACTIVE_CREATE_SET_COOKIE)?.value;
  const fallbackKind = idleHomeFallbackKind(isPhotoSetId(storedId));
  const fallback = fallbackKind === "examples" ? <HomeDashboard /> : <HomeDashboardSkeleton />;

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <Suspense fallback={fallback}>
        <HomeLoaded />
      </Suspense>
    </div>
  );
}
