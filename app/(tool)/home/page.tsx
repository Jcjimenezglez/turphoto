import { Suspense } from "react";
import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { HomeDashboard } from "@/components/home-dashboard";
import { HomeToolEntry } from "@/components/home-tool-entry";
import { TOOL_HOME_PAGE_METADATA } from "@/lib/seo/tool-app-metadata";
import { requireToolPageAccess } from "@/lib/tool-access";

export const metadata: Metadata = TOOL_HOME_PAGE_METADATA;

async function HomeAccessGate() {
  await requireToolPageAccess();
  return null;
}

async function HomeLoaded() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) redirect("/sign-in");

  return (
    <>
      <Suspense fallback={null}>
        <HomeAccessGate />
      </Suspense>
      <HomeToolEntry idleSlot={<HomeDashboard />} />
    </>
  );
}

export default async function HomePage() {
  return (
    <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
      <Suspense fallback={<HomeDashboard />}>
        <HomeLoaded />
      </Suspense>
    </div>
  );
}
