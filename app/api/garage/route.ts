import { NextResponse } from "next/server";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { listGarageCars, getGarageQuotaState } from "@/lib/garage-persist";

export async function GET() {
  const requestId = createToolRequestId("api_garage");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    logToolEvent("api/garage:get", "request_started", {
      requestId,
      userId: access.userId,
    });
    const cars = await listGarageCars(access.userId);
    const photoCount = cars.reduce((sum, car) => sum + (car.photoCount ?? 0), 0);
    const { quota, carCount } = await getGarageQuotaState(
      access.userId,
      {
        carCount: cars.length,
        photoCount,
      },
      access.plan
    );
    return NextResponse.json({
      cars: cars.map((car) => ({
        id: car.id,
        title: car.title,
        make: car.make,
        model: car.model,
        year: car.year,
        coverUrl: car.coverUrl,
        photoCount: car.photoCount,
      })),
      quota: {
        ...quota,
        carCount,
        photoCount,
      },
      requestId,
    });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/garage",
      requestId,
      error: err,
      fallbackMessage: "Failed to load Garage",
    });
  }
}
