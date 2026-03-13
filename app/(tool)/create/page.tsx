import { CarPhotoUpload } from "@/components/car-photo-upload";
import { requireToolPageAccess } from "@/lib/tool-access";

export default async function CreatePage() {
  await requireToolPageAccess();
  return <CarPhotoUpload />;
}
