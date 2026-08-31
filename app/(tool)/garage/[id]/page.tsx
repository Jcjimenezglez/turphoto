import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { GarageCarResultsView } from "@/components/garage-car-results-view";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";
import { getGarageCar, getGarageCarForClerkUser } from "@/lib/garage-persist";
import { requireToolPageAccess } from "@/lib/tool-access";

type Props = { params: Promise<{ id: string }> };

async function GarageCarResultsLoaded({ params }: Props) {
  const [{ userId: clerkUserId }, { id }] = await Promise.all([auth(), params]);
  if (!clerkUserId) redirect("/sign-in");
  if (!id) redirect("/garage");

  const [access, clerkDetail] = await Promise.all([
    requireToolPageAccess(),
    getGarageCarForClerkUser(clerkUserId, id).catch(() => null),
  ]);

  const detail =
    clerkDetail?.car
      ? clerkDetail
      : await getGarageCar(access.userId, id, { fields: "full" });

  if (!detail?.car) redirect("/garage");

  const title =
    ("title" in detail.car && typeof detail.car.title === "string" && detail.car.title.trim()) ||
    "Untitled car";

  return <GarageCarResultsView title={title} photos={detail.photos ?? []} />;
}

export default function GarageCarResultsPage({ params }: Props) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <Suspense fallback={<HomeDashboardSkeleton />}>
        <GarageCarResultsLoaded params={params} />
      </Suspense>
    </div>
  );
}
