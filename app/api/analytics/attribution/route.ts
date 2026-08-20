import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/** RUM signed_in is client-side; this route stays for older clients. */
export async function POST() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, skipped: true });
}
