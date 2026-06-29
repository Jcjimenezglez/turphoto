import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncConnectAccountStatus } from "@/lib/stripe-connect";

export default async function AffiliateConnectReturnPage() {
  const { userId: clerkUserId } = await auth();
  if (!clerkUserId) {
    redirect("/sign-in?redirect_url=/affiliate/connect/return");
  }

  const supabase = createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("stripe_connect_account_id")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();

  if (user?.stripe_connect_account_id) {
    await syncConnectAccountStatus(user.stripe_connect_account_id);
  }

  redirect("/home?affiliate_connect=success");
}
