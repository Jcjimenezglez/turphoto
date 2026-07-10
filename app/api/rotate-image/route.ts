import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { getFalMediaLifecycle } from "@/lib/fal-lifecycle";
import { configureFalServer } from "@/lib/fal-server";
import { rotateImageBufferToJpeg } from "@/lib/image-orientation";
import { fetchImageBuffer } from "@/lib/vision-utils";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";

/** Clockwise degrees allowed for manual rotate. */
const ALLOWED_DEGREES = new Set([90, 180, 270]);

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_rotate_image");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;

    const body = (await req.json().catch(() => null)) as {
      imageUrl?: string;
      degrees?: number;
    } | null;

    const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";
    const degrees = Number(body?.degrees ?? 90);

    if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) {
      return NextResponse.json({ error: "imageUrl required", requestId }, { status: 400 });
    }
    if (!ALLOWED_DEGREES.has(degrees)) {
      return NextResponse.json(
        { error: "degrees must be 90, 180, or 270 (clockwise)", requestId },
        { status: 400 }
      );
    }

    configureFalServer();
    const source = await fetchImageBuffer(imageUrl);
    const rotated = await rotateImageBufferToJpeg(source, degrees, 100);
    const publicUrl = await fal.storage.upload(
      new File([new Uint8Array(rotated)], "photo-rotated.jpg", { type: "image/jpeg" }),
      { lifecycle: getFalMediaLifecycle() }
    );

    logToolEvent("api/rotate-image", "rotate_succeeded", {
      requestId,
      userId: access.userId,
      degrees,
    });

    return NextResponse.json({ publicUrl, degrees, requestId });
  } catch (error) {
    return toolErrorResponse({
      scope: "api/rotate-image",
      requestId,
      error,
      fallbackMessage: "Could not rotate photo",
    });
  }
}
