import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const key = process.env.INDEXNOW_KEY?.trim();
  const host = process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "").trim() || "shoturo.com";
  if (!key) {
    return NextResponse.json({ ok: false, message: "INDEXNOW_KEY missing" }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as { urls?: string[] } | null;
  const urls = (body?.urls ?? []).filter((url) => typeof url === "string" && url.startsWith("http"));
  if (!urls.length) {
    return NextResponse.json({ ok: false, message: "Provide at least one URL." }, { status: 400 });
  }

  const payload = {
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: urls,
  };

  const response = await fetch("https://www.bing.com/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    return NextResponse.json({ ok: false, message: text || "IndexNow request failed." }, { status: 502 });
  }

  return NextResponse.json({ ok: true, submitted: urls.length });
}
