import type { Metadata } from "next";
import { cookies } from "next/headers";
import dynamic from "next/dynamic";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { loadPhotoSetWithJobs } from "@/lib/photo-set-load";
import {
  ACTIVE_CREATE_SET_COOKIE,
  isPhotoSetId,
  type PhotoSetResumeSeed,
} from "@/lib/photo-set-resume";
import { TOOL_HOME_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

const CarPhotoUpload = dynamic(
  () => import("@/components/car-photo-upload").then((mod) => ({ default: mod.CarPhotoUpload })),
  { loading: () => <HomeDashboardSkeleton /> }
);

export const metadata: Metadata = TOOL_HOME_PAGE_METADATA;

async function loadHomeResumeSeed(
  userId: string,
  storedId: string
): Promise<PhotoSetResumeSeed | null> {
  const loaded = await loadPhotoSetWithJobs(userId, storedId);
  if (!loaded.ok) return null;
  return { set: loaded.set, jobs: loaded.jobs };
}

export default async function HomePage() {
  const [access, cookieStore] = await Promise.all([requireToolPageAccess(), cookies()]);
  const storedId = cookieStore.get(ACTIVE_CREATE_SET_COOKIE)?.value;
  const initialResume =
    isPhotoSetId(storedId) ? await loadHomeResumeSeed(access.userId, storedId.trim()) : null;
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <CarPhotoUpload
        remainingPhotos={access.credits}
        canGenerate={access.canGenerate}
        hasPaidEntitlement={access.hasPaidEntitlement}
        initialResume={initialResume}
      />
    </div>
  );
}
