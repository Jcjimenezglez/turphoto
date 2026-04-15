import "server-only";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

export type SupportAdminIdentity = {
  clerkUserId: string;
  email: string | null;
};

const DEFAULT_SUPPORT_ADMIN_EMAILS = [
  "jcjimenezglez@gmail.com",
  "jcjimeneglez@gmail.com",
];
const DEFAULT_SUPPORT_ADMIN_CLERK_USER_IDS = ["user_3B20dr5JZXZunCTroZki6alRwC9"];

function normalizeEmail(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? null;
}

function parseCsv(value: string | undefined, fallback: string[] = []) {
  if (!value) return fallback;
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

async function loadSupportAdminIdentity(clerkUserId: string): Promise<SupportAdminIdentity | null> {
  const client = await clerkClient();
  const clerkUser = await client.users.getUser(clerkUserId);
  const primaryEmail =
    clerkUser.emailAddresses.find((email) => email.id === clerkUser.primaryEmailAddressId)?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    null;

  const allowedEmails = parseCsv(process.env.ADMIN_EMAILS, DEFAULT_SUPPORT_ADMIN_EMAILS).map(normalizeEmail);
  const allowedClerkUserIds = parseCsv(process.env.ADMIN_CLERK_USER_IDS, DEFAULT_SUPPORT_ADMIN_CLERK_USER_IDS);
  const normalizedPrimaryEmail = normalizeEmail(primaryEmail);

  if (
    allowedClerkUserIds.includes(clerkUserId) ||
    (normalizedPrimaryEmail !== null && allowedEmails.includes(normalizedPrimaryEmail))
  ) {
    return {
      clerkUserId,
      email: normalizedPrimaryEmail,
    };
  }

  return null;
}

export async function requireSupportAdminPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const identity = await loadSupportAdminIdentity(userId);
  if (!identity) redirect("/home");
  return identity;
}

export async function requireSupportAdminApi() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      {
        error: "Unauthorized",
        code: "unauthorized",
      },
      { status: 401 }
    );
  }

  const identity = await loadSupportAdminIdentity(userId);
  if (!identity) {
    return NextResponse.json(
      {
        error: "Forbidden",
        code: "forbidden",
      },
      { status: 403 }
    );
  }

  return identity;
}
