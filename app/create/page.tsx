import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CreatorStepper } from "@/components/creator-stepper";

export default async function CreatePage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return <CreatorStepper />;
}
