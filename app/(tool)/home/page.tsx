import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { HomeDashboard } from "@/components/home-dashboard";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { HomeToolEntry } from "@/components/home-tool-entry";
import { idleHomeFallbackKind } from "@/lib/home-editor-gate";
import { loadPhotoSetWithJobs, loadPhotoSetWithJobsForClerk } from "@/lib/photo-set-load";
import { ACTIVE_CREATE_SET_COOKIE, isPhotoSetId } from "@/lib/photo-set-resume";
import { TOOL_HOME_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_HOME_PAGE_METADATA;

async function HomeLoaded() {
  const [{ userId: clerkUserId }, cookieStore] = await Promise.all([auth(), cookies()]);
  if (!clerkUserId) redirect("/sign-in");
  const storedId = cookieStore.get(ACTIVE_CREATE_SET_COOKIE)?.value;
  const resumeId = isPhotoSetId(storedId) ? storedId.trim() : null;
  const [access, clerkLoaded] = await Promise.all([
    requireToolPageAccess(),
    resumeId ? loadPhotoSetWithJobsForClerk(clerkUserId, resumeId).catch(() => null) : null,
  ]);
  const loaded =
    clerkLoaded ?? (resumeId ? await loadPhotoSetWithJobs(access.userId, resumeId) : null);
  const initialResume = loaded?.ok ? { set: loaded.set, jobs: loaded.jobs } : null;
  const hasSeed = Boolean(initialResume);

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
