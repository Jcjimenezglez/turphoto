import { cookies } from "next/headers";
import { HomeDashboard } from "@/components/home-dashboard";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { idleHomeFallbackKind } from "@/lib/home-editor-gate";
import { ACTIVE_CREATE_SET_COOKIE, isPhotoSetId } from "@/lib/photo-set-resume";

export default async function HomeLoading() {
  const storedId = (await cookies()).get(ACTIVE_CREATE_SET_COOKIE)?.value;
  const fallbackKind = idleHomeFallbackKind(isPhotoSetId(storedId));

  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      {fallbackKind === "examples" ? <HomeDashboard /> : <HomeDashboardSkeleton />}
    </div>
  );
}
