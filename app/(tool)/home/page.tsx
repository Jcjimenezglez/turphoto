import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { TOOL_HOME_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

const CarPhotoUpload = dynamic(
  () => import("@/components/car-photo-upload").then((mod) => ({ default: mod.CarPhotoUpload })),
  { loading: () => <HomeDashboardSkeleton /> }
);

export const metadata: Metadata = TOOL_HOME_PAGE_METADATA;

export default async function HomePage() {
  const access = await requireToolPageAccess();
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <CarPhotoUpload
        remainingPhotos={access.credits}
        canGenerate={access.canGenerate}
        hasPaidEntitlement={access.hasPaidEntitlement}
      />
    </div>
  );
}
