import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HomeStarterCatalogPage } from "@/components/home-starter-catalog-page";
import type { HomeStarterSectionId } from "@/lib/home-starter-catalog";

export async function StarterSectionPage({ section }: { section: HomeStarterSectionId }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  return <HomeStarterCatalogPage section={section} />;
}
