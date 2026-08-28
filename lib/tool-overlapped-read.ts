import "server-only";

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { requireToolApiAccess, type ToolAccess } from "@/lib/tool-access";

/**
 * Start a Clerk-keyed data read in the same round-trip as account access.
 * `data` is null when the caller is signed out or the Clerk RPC is missing.
 */
export async function loadToolApiWithClerkRead<T>(
  load: (clerkUserId: string) => Promise<T | null>
): Promise<{ access: ToolAccess; data: T | null } | NextResponse> {
  const [access, data] = await Promise.all([
    requireToolApiAccess(),
    auth().then(({ userId }) =>
      userId ? load(userId).catch(() => null) : Promise.resolve(null)
    ),
  ]);
  if (access instanceof NextResponse) return access;
  return { access, data };
}
