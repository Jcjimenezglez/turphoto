import type { Metadata } from "next";
import { CarPhotoUpload } from "@/components/car-photo-upload";
import { TOOL_HOME_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_HOME_PAGE_METADATA;

export default async function HomePage() {
  const access = await requireToolPageAccess();
  const exhaustedFreeTrial = !access.canGenerate && !access.hasPaidEntitlement;
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <CarPhotoUpload
        remainingPhotos={access.credits}
        canGenerate={access.canGenerate}
        exhaustedFreeTrial={exhaustedFreeTrial}
        hasPaidEntitlement={access.hasPaidEntitlement}
      />
    </div>
  );
}
