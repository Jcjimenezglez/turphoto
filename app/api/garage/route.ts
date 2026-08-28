import { NextResponse } from "next/server";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { garageListPayloadForCars, getGarageListPayload, listGarageCarsForClerkUser } from "@/lib/garage-persist";
import { loadToolApiWithClerkRead } from "@/lib/tool-overlapped-read";

export async function GET() {
  const requestId = createToolRequestId("api_garage");
  try {
    const result = await loadToolApiWithClerkRead((clerkUserId) =>
      listGarageCarsForClerkUser(clerkUserId)
    );
    if (result instanceof NextResponse) return result;
    const { access, data: cars } = result;
    logToolEvent("api/garage:get", "request_started", {
      requestId,
      userId: access.userId,
    });
    const payload = cars
      ? await garageListPayloadForCars(access.userId, cars, access.plan)
      : await getGarageListPayload(access.userId, access.plan);
    return NextResponse.json({
      cars: payload.cars,
      quota: payload.quota,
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
