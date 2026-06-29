import { redirect } from "next/navigation";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createConnectOnboardingLink,
  getOrCreateConnectAccount,
} from "@/lib/stripe-connect";
import { getOrCreateReferralCodeForUser, isUserAffiliateEligible } from "@/lib/referrals";

export default async function AffiliateConnectRefreshPage() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    redirect("/sign-in?redirect_url=/affiliate/connect/refresh");
  }

  const supabase = createAdminClient();
  const { data: userRow } = await supabase
    .from("users")
    .select("id, email")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (!userRow || !(await isUserAffiliateEligible(userRow.id))) {
    redirect("/home");
  }

  await getOrCreateReferralCodeForUser(userRow.id);

  let email = userRow.email;
  if (!email) {
    const client = await clerkClient();
    const clerkUser = await client.users.getUser(clerkUserId);
    email =
      clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
        ?.emailAddress ??
      clerkUser.emailAddresses[0]?.emailAddress ??
      null;
  }

  const accountId = await getOrCreateConnectAccount({
    userId: userRow.id,
    email,
  });
  const url = await createConnectOnboardingLink(accountId);
  redirect(url);
}
