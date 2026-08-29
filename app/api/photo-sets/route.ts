import { NextResponse } from "next/server";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import {
  listHistoryPhotoSets,
  listHistoryPhotoSetsForClerk,
  HISTORY_LIST_RETENTION_DAYS,
} from "@/lib/history-photo-sets";
import {
  insertPhotoSetForUser,
  schedulePhotoRetentionCleanup,
  type PhotoSetWriteInput,
} from "@/lib/photo-set-write";
import { loadToolApiWithClerkRead, loadToolApiWithJson } from "@/lib/tool-overlapped-read";

export async function GET(req: Request) {
  const requestId = createToolRequestId("api_photo_sets");
  try {
    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") ?? String(HISTORY_LIST_RETENTION_DAYS), 10);
    const result = await loadToolApiWithClerkRead((clerkUserId) =>
      listHistoryPhotoSetsForClerk(clerkUserId, days)
    );
    if (result instanceof NextResponse) return result;
    const { access, data: clerkSets } = result;
    logToolEvent("api/photo-sets:get", "request_started", {
      requestId,
      userId: access.userId,
      days,
    });

    const sets = clerkSets ?? (await listHistoryPhotoSets(access.userId, days));
    return NextResponse.json({ sets, requestId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal error";
    if (/took too long/i.test(message)) {
      return NextResponse.json(
        {
          error: message,
          code: "supabase_timeout",
          source: "supabase",
          requestId,
        },
        { status: 503 }
      );
    }
    return toolErrorResponse({
      scope: "api/photo-sets:get",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_photo_sets");
  try {
    const loaded = await loadToolApiWithJson<PhotoSetWriteInput>(req);
    if (loaded instanceof NextResponse) return loaded;
    const { access, body } = loaded;
    if (!body.original_urls?.length) {
      return NextResponse.json(
        { error: "original_urls required", code: "input_missing_original_urls", source: "upload", requestId },
        { status: 400 }
      );
    }

    logToolEvent("api/photo-sets:post", "request_started", {
      requestId,
      userId: access.userId,
      originalCount: body.original_urls.length,
      status: body.status ?? "draft",
    });

    const data = await insertPhotoSetForUser(access.userId, body);
    schedulePhotoRetentionCleanup(access.userId);

    return NextResponse.json({ set: data, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/photo-sets:post",
      requestId,
      error: err,
      fallbackMessage: "Internal error",
    });
  }
}
