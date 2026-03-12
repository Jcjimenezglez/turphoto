import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

/** Session list thumbnail: AVIF, ~50% dimensions (48px) vs full-res for bandwidth savings */
const THUMB_SIZE = 48;

export async function GET(req: NextRequest) {
  try {
    const url = req.nextUrl.searchParams.get("url");
    if (!url || !url.startsWith("http")) {
      return NextResponse.json({ error: "Invalid url" }, { status: 400 });
    }

    const res = await fetch(url, {
      headers: { "User-Agent": "TurPhoto/1.0" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch image" }, { status: 502 });
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const avif = await sharp(buffer)
      .resize(THUMB_SIZE, THUMB_SIZE, { fit: "cover" })
      .avif({ quality: 60, effort: 1 })
      .toBuffer();

    return new NextResponse(new Uint8Array(avif), {
      headers: {
        "Content-Type": "image/avif",
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
      },
    });
  } catch (err) {
    console.error("Thumb error:", err);
    return NextResponse.json({ error: "Thumbnail failed" }, { status: 500 });
  }
}
