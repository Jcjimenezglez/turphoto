import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { getFalMediaLifecycle } from "@/lib/fal-lifecycle";
import { configureFalServer } from "@/lib/fal-server";
import { requireToolApiAccess } from "@/lib/tool-access";

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
const MAX_UPLOAD_FILE_BYTES = 10 * 1024 * 1024;
const MAX_UPLOAD_FILES = 17;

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
  return "application/octet-stream";
}

function normalizeUploadFile(file: File) {
  const rawName = file.name?.trim() || "photo";
  const safeName = sanitizeUploadName(rawName) || "photo";
  const safeType = getSafeContentType(file);
  if (safeName === rawName && safeType === file.type) return file;
  return new File([file], safeName, {
    type: safeType,
    lastModified: file.lastModified,
  });
}

function isValidImage(file: File) {
  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  return Boolean(file.type?.startsWith("image/")) || IMAGE_EXTS.has(ext);
}

export async function POST(req: Request) {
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

    const normalizedFiles = files.map(normalizeUploadFile);
    console.info("[upload-api] upload_started", {
      userId,
      fileCount: normalizedFiles.length,
      fileNames: normalizedFiles.map((file) => file.name),
    });

    const uploads: Array<{ publicUrl: string }> = [];

    for (const file of normalizedFiles) {
      try {
        uploads.push({
          publicUrl: await fal.storage.upload(file, {
            lifecycle: getFalMediaLifecycle(),
          }),
        });
      } catch (error) {
        console.error("[upload-api] fal_upload_failed", {
          userId,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
          error: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    }

    if (!uploads.length) {
      console.warn("[upload-api] no_valid_uploads", {
        userId,
        fileCount: normalizedFiles.length,
      });
      return NextResponse.json(
        { error: "No valid image files" },
        { status: 400 }
      );
    }

    console.info("[upload-api] upload_succeeded", {
      userId,
      fileCount: uploads.length,
    });

    return NextResponse.json({ uploads });
  } catch (err) {
    console.error("[upload-api] upload_error", err);
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
