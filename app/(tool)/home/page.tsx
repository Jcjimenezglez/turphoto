import { CarPhotoUpload } from "@/components/car-photo-upload";
import { requireToolPageAccess } from "@/lib/tool-access";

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
