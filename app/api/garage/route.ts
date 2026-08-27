import { NextResponse } from "next/server";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import { listGarageCars } from "@/lib/garage-persist";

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
    return NextResponse.json({ cars, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/garage",
      requestId,
      error: err,
      fallbackMessage: "Failed to load Garage",
    });
  }
}
