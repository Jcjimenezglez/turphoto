import { NextResponse } from "next/server";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { getGarageListPayload } from "@/lib/garage-persist";

export async function GET() {
  const requestId = createToolRequestId("api_garage");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    logToolEvent("api/garage:get", "request_started", {
      requestId,
      userId: access.userId,
    });
    const { cars, quota } = await getGarageListPayload(access.userId, access.plan);
    return NextResponse.json({
      cars,
      quota,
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
