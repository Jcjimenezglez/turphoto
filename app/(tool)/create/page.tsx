import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CarPhotoUpload } from "@/components/car-photo-upload";

export default async function CreatePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return <CarPhotoUpload />;
}
