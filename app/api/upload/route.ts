import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import sharp from "sharp";
import { getFalMediaLifecycle } from "@/lib/fal-lifecycle";
import { configureFalServer } from "@/lib/fal-server";
import { requireToolApiAccess } from "@/lib/tool-access";
import { createToolRequestId, logToolEvent, toolErrorResponse } from "@/lib/tool-observability";
import {
  MAX_UPLOAD_FILE_BYTES,
  MAX_UPLOAD_FILES,
  SUPPORTED_UPLOAD_EXTENSIONS,
} from "@/lib/upload-policy";

const IMAGE_EXTS = new Set<string>(SUPPORTED_UPLOAD_EXTENSIONS);

function sanitizeUploadName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]+/g, "-");
}

function getSafeContentType(file: File) {
  if (file.type?.startsWith("image/")) {
    return file.type === "image/jpg" ? "image/jpeg" : file.type;
  }

  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  if (ext === "avif") return "image/avif";
  if (ext === "heic") return "image/heic";
  if (ext === "heif") return "image/heif";
  return "application/octet-stream";
}

async function normalizeUploadFile(file: File) {
  const rawName = file.name?.trim() || "photo";
  const safeName = sanitizeUploadName(rawName) || "photo";
  const safeType = getSafeContentType(file);
  const bytes = await file.arrayBuffer();

  // Never re-encode JPEG/PNG/WebP — pass bytes through unchanged.
  // Only convert formats that cannot be used as-is (HEIC/AVIF/HEIF).
  if (safeType === "image/avif" || safeType === "image/heic" || safeType === "image/heif") {
    const jpegBytes = await sharp(Buffer.from(bytes))
      .rotate()
      .jpeg({ quality: 100, mozjpeg: true })
      .toBuffer();
    return new File(
      [new Uint8Array(jpegBytes)],
      safeName.replace(/\.(avif|heic|heif)$/i, ".jpg"),
      {
        type: "image/jpeg",
        lastModified: file.lastModified,
      }
    );
  }

  return new File([bytes], safeName, {
    type: safeType,
    lastModified: file.lastModified,
  });
}

function getUploadErrorMessage(error: unknown) {
  if (!error || typeof error !== "object") {
    return error instanceof Error ? error.message : "Upload failed";
  }

  const record = error as {
    message?: unknown;
    status?: unknown;
    requestId?: unknown;
    body?: {
      message?: unknown;
      detail?: unknown;
      error?: { message?: unknown } | unknown;
    };
  };

  const detail =
    typeof record.body?.message === "string" && record.body.message.trim()
      ? record.body.message.trim()
      : typeof record.body?.detail === "string" && record.body.detail.trim()
        ? record.body.detail.trim()
        : record.body?.error &&
            typeof record.body.error === "object" &&
            typeof (record.body.error as { message?: unknown }).message === "string" &&
            (record.body.error as { message?: string }).message?.trim()
          ? (record.body.error as { message: string }).message.trim()
          : typeof record.message === "string" && record.message.trim()
            ? record.message.trim()
            : "Upload failed";

  const statusSuffix =
    typeof record.status === "number" || typeof record.status === "string"
      ? ` (status ${record.status})`
      : "";
  const requestIdSuffix =
    typeof record.requestId === "string" && record.requestId.trim()
      ? ` [request ${record.requestId.trim()}]`
      : "";

  return `${detail}${statusSuffix}${requestIdSuffix}`;
}

function isValidImage(file: File) {
  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  return Boolean(file.type?.startsWith("image/")) || IMAGE_EXTS.has(ext);
}

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(Math.max(limit, 1), items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await fn(items[index] as T);
    }
  });
  await Promise.all(workers);
  return results;
}

export async function POST(req: Request) {
  const requestId = createToolRequestId("api_upload");
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    const { userId } = access;
    configureFalServer();

    const formData = await req.formData().catch(() => null);
    const files = (formData?.getAll("files") ?? []).filter((value): value is File => value instanceof File);

    if (!files.length || files.length > MAX_UPLOAD_FILES) {
      return NextResponse.json(
        { error: "Upload 1–17 car photos" },
        { status: 400 }
      );
    }

    const oversized = files.find((file) => file.size > MAX_UPLOAD_FILE_BYTES);
    if (oversized) {
      return NextResponse.json(
        { error: `"${oversized.name}" is too large. Max 10 MB per photo.` },
        { status: 400 }
      );
    }

    const invalid = files.find((file) => !isValidImage(file));
    if (invalid) {
      return NextResponse.json(
        { error: "No photos were added. Try JPG or PNG." },
        { status: 400 }
      );
    }

    const normalizedFiles = await Promise.all(files.map(normalizeUploadFile));
    logToolEvent("api/upload", "upload_started", {
      requestId,
      userId,
      fileCount: normalizedFiles.length,
      fileNames: normalizedFiles.map((file) => file.name),
    });

    const uploads = await mapPool(normalizedFiles, 3, async (file) => {
      try {
        return {
          publicUrl: await fal.storage.upload(file, {
            lifecycle: getFalMediaLifecycle(),
          }),
        };
      } catch (error) {
        console.error("[upload-api] fal_upload_failed", {
          requestId,
          userId,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          error: error instanceof Error ? error.message : String(error),
          detail: getUploadErrorMessage(error),
          status:
            error && typeof error === "object" && "status" in error
              ? (error as { status?: unknown }).status
              : null,
          providerRequestId:
            error && typeof error === "object" && "requestId" in error
              ? (error as { requestId?: unknown }).requestId
              : null,
          body:
            error && typeof error === "object" && "body" in error
              ? (error as { body?: unknown }).body
              : null,
        });
        throw error;
      }
    });

    if (!uploads.length) {
      console.warn("[upload-api] no_valid_uploads", {
        requestId,
        userId,
        fileCount: normalizedFiles.length,
      });
      return NextResponse.json(
        { error: "No valid image files" },
        { status: 400 }
      );
    }

    logToolEvent("api/upload", "upload_succeeded", {
      requestId,
      userId,
      fileCount: uploads.length,
    });

    return NextResponse.json({ uploads, requestId });
  } catch (err) {
    return toolErrorResponse({
      scope: "api/upload",
      requestId,
      error: getUploadErrorMessage(err),
      fallbackMessage: "Upload failed",
    });
  }
}
