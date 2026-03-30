import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { fetchImageBuffer } from "@/lib/vision-utils";

const DEFAULT_WIDTH = 2200;
const MAX_WIDTH = 3200;
const DEFAULT_QUALITY = 78;
const MIN_QUALITY = 40;
const MAX_QUALITY = 90;

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export async function GET(req: NextRequest) {
  try {
    const url = req.nextUrl.searchParams.get("url");
    if (!url || !url.startsWith("http")) {
      return NextResponse.json({ error: "Invalid url" }, { status: 400 });
    }

    const width = clamp(
      Number.parseInt(req.nextUrl.searchParams.get("w") ?? "", 10) || DEFAULT_WIDTH,
      1,
      MAX_WIDTH
    );
    const quality = clamp(
      Number.parseInt(req.nextUrl.searchParams.get("q") ?? "", 10) || DEFAULT_QUALITY,
      MIN_QUALITY,
      MAX_QUALITY
    );

    const buffer = await fetchImageBuffer(url);
    const optimized = await sharp(buffer)
      .rotate()
      .resize({
        width,
        withoutEnlargement: true,
        fit: "inside",
      })
      .webp({ quality, effort: 4 })
      .toBuffer();

    return new NextResponse(new Uint8Array(optimized), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=60, s-maxage=300",
      },
    });
  } catch (err) {
    console.error("Image preview error:", err);
    return NextResponse.json({ error: "Image preview failed" }, { status: 500 });
  }
}
