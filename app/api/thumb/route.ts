import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";

const DEFAULT_MAX_EDGE = 640;
const MIN_MAX_EDGE = 160;
const MAX_MAX_EDGE = 900;
const DEFAULT_QUALITY = 72;
const MIN_QUALITY = 45;
const MAX_QUALITY = 90;

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function parseClampedInt(raw: string | null, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const n = parseInt(raw, 10);
  if (!Number.isFinite(n)) return fallback;
  return clampInt(n, min, max);
}

export async function GET(req: NextRequest) {
  try {
    const url = req.nextUrl.searchParams.get("url");
    if (!url || !url.startsWith("http")) {
      return NextResponse.json({ error: "Invalid url" }, { status: 400 });
    }

    const wRaw = req.nextUrl.searchParams.get("w");
    const qRaw = req.nextUrl.searchParams.get("q");
    const maxEdge = parseClampedInt(wRaw, DEFAULT_MAX_EDGE, MIN_MAX_EDGE, MAX_MAX_EDGE);
    const quality = parseClampedInt(qRaw, DEFAULT_QUALITY, MIN_QUALITY, MAX_QUALITY);

    const res = await fetch(url, {
      headers: { "User-Agent": "Shoturo/1.0" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return NextResponse.json({ error: "Failed to fetch image" }, { status: 502 });
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const avif = await sharp(buffer)
      .resize(maxEdge, maxEdge, { fit: "inside", withoutEnlargement: true })
      .avif({ quality, effort: 2 })
      .toBuffer();

    return new NextResponse(new Uint8Array(avif), {
      headers: {
        "Content-Type": "image/avif",
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("Thumb error:", err);
    return NextResponse.json({ error: "Thumbnail failed" }, { status: 500 });
  }
}
