import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { getFalMediaLifecycle } from "@/lib/fal-lifecycle";
import { configureFalServer } from "@/lib/fal-server";
import { requireToolApiAccess } from "@/lib/tool-access";

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);
const MAX_UPLOAD_FILE_BYTES = 10 * 1024 * 1024;

function isValidImage(file: File) {
  const ext = (file.name?.split(".").pop() || "").toLowerCase();
  return Boolean(file.type?.startsWith("image/")) || IMAGE_EXTS.has(ext);
}

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    void access;
    configureFalServer();

    const formData = await req.formData().catch(() => null);
    const files = (formData?.getAll("files") ?? []).filter((value): value is File => value instanceof File);

    if (!files.length || files.length > 17) {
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

    const uploads: Array<{ publicUrl: string }> = [];

    for (const file of files) {
      if (!isValidImage(file)) continue;
      uploads.push({
        publicUrl: await fal.storage.upload(file, {
          lifecycle: getFalMediaLifecycle(),
        }),
      });
    }

    if (!uploads.length) {
      return NextResponse.json(
        { error: "No valid image files" },
        { status: 400 }
      );
    }

    return NextResponse.json({ uploads });
  } catch (err) {
    console.error("Upload error:", err);
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
