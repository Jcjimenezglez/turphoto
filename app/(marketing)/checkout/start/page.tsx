import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CheckoutStartClient } from "@/components/checkout-start-client";

type Props = {
  searchParams: Promise<{
    price_id?: string;
    custom_credits?: string;
    affiliate?: string;
  }>;
};

export default async function CheckoutStartPage({ searchParams }: Props) {
  const params = await searchParams;
  const priceId = params.price_id?.trim() ?? "";
  const customCreditsValue = Number.parseInt(params.custom_credits ?? "", 10);
  const customCredits = Number.isFinite(customCreditsValue) ? customCreditsValue : undefined;
  const affiliateIntent = params.affiliate === "1";
  const { userId } = await auth();

  if (!priceId && typeof customCredits !== "number") {
    redirect("/pricing");
  }

  if (!userId) {
    const redirectTarget = priceId
      ? `/sign-up?checkout_price_id=${encodeURIComponent(priceId)}`
      : `/sign-up?checkout_custom_credits=${encodeURIComponent(String(customCredits))}`;
    redirect(redirectTarget);
  }

  return (
    <CheckoutStartClient
      priceId={priceId}
      customCredits={customCredits}
      affiliateIntent={affiliateIntent}
    />
  );
}
