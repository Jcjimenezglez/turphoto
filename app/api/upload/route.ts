import { NextResponse } from "next/server";
import { fal } from "@fal-ai/client";
import { requireToolApiAccess } from "@/lib/tool-access";

// Allow larger uploads for images
export const maxDuration = 60;

const IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

export async function POST(req: Request) {
  try {
    const access = await requireToolApiAccess();
    if (access instanceof NextResponse) return access;
    void access;

    if (!process.env.FAL_KEY) {
      return NextResponse.json(
        { error: "FAL_KEY not set. Add it to your environment." },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length || files.length > 17) {
      return NextResponse.json(
        { error: "Upload 1–17 car photos" },
        { status: 400 }
      );
    }

    const paths: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const ext = (f.name.split(".").pop() || "").toLowerCase();
      const isImage = f.type.startsWith("image/") || IMAGE_EXTS.has(ext);
      if (!isImage) continue;

      const url = await fal.storage.upload(f);
      paths.push(url);
    }

    if (!paths.length) {
      return NextResponse.json(
        { error: "No valid image files" },
        { status: 400 }
      );
    }

    return NextResponse.json({ urls: paths });
  } catch (err) {
    console.error("Upload error:", err);
    const msg = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
