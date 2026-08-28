import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { CreditsBadge } from "@/components/credits-badge";
import { UserMenu } from "@/components/user-menu";
import { getToolAccessForClerkUser } from "@/lib/tool-access";
import type { ToolMeUser } from "@/lib/tool-me-client";

const loadInitialToolMe = cache(async (): Promise<ToolMeUser | null> => {
  const { userId } = await auth();
  if (!userId) return null;
  try {
    const access = await getToolAccessForClerkUser(userId);
    return {
      credits: access.credits,
      hasAccess: access.hasAccess,
      hasPaidEntitlement: access.hasPaidEntitlement,
    };
  } catch {
    return null;
  }
});

export async function ServerCreditsBadge({ className }: { className?: string }) {
  const initialUser = await loadInitialToolMe();
  return <CreditsBadge className={className} initialUser={initialUser} />;
}

export async function ServerUserMenu({ avatarClassName }: { avatarClassName?: string }) {
  const initialUser = await loadInitialToolMe();
  return <UserMenu avatarClassName={avatarClassName} initialUser={initialUser} />;
}
