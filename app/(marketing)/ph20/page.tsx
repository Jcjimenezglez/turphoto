import type { Metadata } from "next";
import Link from "next/link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "PH20 — 20% off your first Shoturo plan",
  description:
    "Exclusive launch perk: use code PH20 for 20% off your first Shoturo plan. First-time customers only. Redeem on pricing at checkout.",
  path: "/ph20",
  ogImage: "/og-image.png",
});

export default function Ph20PerkPage() {
  return (
    <div className={`${MARKETING_SHELL} pt-24 pb-16 md:pt-28 md:pb-24`}>
      <MarketingInteriorHero
        variant="inline"
        kicker="Exclusive perk"
        title="20% off your first Shoturo plan"
        description="Launch offer for community members. Use code PH20 once at checkout on your first paid plan."
        actions={
          <div className="flex flex-wrap gap-3">
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center justify-center rounded-md bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              Choose a plan
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex h-11 items-center justify-center rounded-md border border-black/10 bg-white px-5 text-sm font-medium text-foreground transition-colors hover:bg-black/[0.03]"
            >
              Sign up free
            </Link>
          </div>
        }
      />

      <div className="mx-auto mt-12 max-w-xl space-y-8 text-sm leading-relaxed text-muted-foreground">
        <div className="rounded-lg border border-black/8 bg-white px-5 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Promo code
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-wide text-foreground">
            PH20
          </p>
          <p className="mt-2 text-foreground">20% off · one use · first plan only</p>
        </div>

        <ol className="list-decimal space-y-3 pl-5 text-foreground">
          <li>
            Create an account (or sign in) — try 1 photo free with no card if you have not already.
          </li>
          <li>
            Open{" "}
            <Link href="/pricing" className="underline underline-offset-2 hover:text-foreground">
              Pricing
            </Link>{" "}
            and pick a one-time plan.
          </li>
          <li>
            At Stripe checkout, enter code <span className="font-mono font-medium">PH20</span> and
            confirm. You get 20% off that first purchase.
          </li>
        </ol>

        <ul className="space-y-2 border-t border-black/6 pt-6">
          <li>First-time customers only (one redemption per customer).</li>
          <li>Applies to your first paid plan — not recurring subscriptions (Shoturo is pay-as-you-go).</li>
          <li>Limited launch redemptions; offer may end when the pool is used up.</li>
        </ul>
      </div>
    </div>
  );
}
