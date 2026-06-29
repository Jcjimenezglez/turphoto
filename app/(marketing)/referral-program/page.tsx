import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Affiliate program — earn 20% cash per referral | Shoturo",
  description:
    "Shoturo affiliate program: share your link, earn 20% cash when friends buy their first plan. Payouts via Stripe Connect after a 30-day hold.",
  alternates: {
    canonical: "/referral-program",
  },
  openGraph: {
    title: "Shoturo affiliate program",
    description:
      "Earn 20% cash when someone you refer buys their first Shoturo plan. Bank payouts via Stripe Connect.",
    url: `${SITE_URL}/referral-program`,
    type: "article",
  },
};

function affiliateProgramJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/referral-program#webpage`,
    url: `${SITE_URL}/referral-program`,
    name: "Shoturo affiliate program",
    description:
      "Official overview of the Shoturo affiliate program: 20% cash commission on referred plan purchases, Stripe Connect payouts, and fair-use rules.",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shoturo",
      url: SITE_URL,
    },
    inLanguage: "en-US",
  };
}

export default function ReferralProgramPage() {
  const structuredData = affiliateProgramJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="mx-auto w-full max-w-3xl px-4 py-12 md:px-8 md:py-20 lg:max-w-4xl lg:py-24">
        <article>
          <header className="border-b border-border pb-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              Affiliate program
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
              Earn 20% cash when friends buy a plan
            </h1>
            <p className="mt-4 text-lg text-muted-foreground md:text-xl">
              Shoturo customers who have purchased a <strong className="font-medium text-foreground">plan</strong>{" "}
              can share a personal link. When someone you refer completes their{" "}
              <strong className="font-medium text-foreground">first plan purchase</strong>, you earn{" "}
              <strong className="font-medium text-foreground">20% of what they paid</strong> — paid to your
              bank account through Stripe Connect.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pricing" className={cn(buttonVariants({ size: "lg" }))}>
                View plans
              </Link>
              <Link href="/faq" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                Read FAQs
              </Link>
            </div>
          </header>

          <div className="mt-12 space-y-12 text-muted-foreground">
            <section aria-labelledby="how-it-works">
              <h2 id="how-it-works" className="text-xl font-semibold text-foreground md:text-2xl">
                How it works
              </h2>
              <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed">
                <li>
                  After you buy any <strong className="font-medium text-foreground">plan</strong>, unlock
                  your affiliate link in the Shoturo account menu.
                </li>
                <li>
                  Share your link. We remember the connection for{" "}
                  <strong className="font-medium text-foreground">30 days</strong> via a secure cookie.
                </li>
                <li>
                  When your referral buys their <strong className="font-medium text-foreground">first plan</strong>,
                  we record a <strong className="font-medium text-foreground">20% commission</strong> on that
                  purchase.
                </li>
                <li>
                  Complete <strong className="font-medium text-foreground">Stripe Connect</strong> payout setup
                  in your account so we can send earnings to your bank.
                </li>
                <li>
                  After a <strong className="font-medium text-foreground">30-day hold</strong> (for refunds),
                  approved commissions are transferred when your balance reaches at least{" "}
                  <strong className="font-medium text-foreground">$25</strong>.
                </li>
              </ol>
            </section>

            <section aria-labelledby="eligibility">
              <h2 id="eligibility" className="text-xl font-semibold text-foreground md:text-2xl">
                Who can participate
              </h2>
              <p className="mt-4 leading-relaxed">
                Only accounts with a completed <strong className="font-medium text-foreground">plan</strong>{" "}
                purchase can generate an affiliate link. Credit-pack-only purchases do not unlock the program.
              </p>
            </section>

            <section aria-labelledby="fairness">
              <h2 id="fairness" className="text-xl font-semibold text-foreground md:text-2xl">
                Fair use
              </h2>
              <p className="mt-4 leading-relaxed">
                Commissions apply on a referred person&apos;s{" "}
                <strong className="font-medium text-foreground">first plan purchase</strong> only. We may
                block commissions for self-referrals, duplicate accounts, or overlapping payment signals.
                Refunds void pending commissions.
              </p>
            </section>

            <section aria-labelledby="where-link">
              <h2 id="where-link" className="text-xl font-semibold text-foreground md:text-2xl">
                Where to find your link
              </h2>
              <p className="mt-4 leading-relaxed">
                Sign in, open your profile menu, and choose{" "}
                <strong className="font-medium text-foreground">Affiliate</strong> to copy your link and
                manage payout setup.
              </p>
            </section>

            <section aria-labelledby="summary" className="rounded-xl border border-border bg-muted/30 p-6 md:p-8">
              <h2 id="summary" className="text-lg font-semibold text-foreground">
                Quick summary
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed md:text-base">
                <li>20% cash on each referral&apos;s first plan purchase.</li>
                <li>30-day attribution cookie; 30-day hold before payout.</li>
                <li>Bank payouts via Stripe Connect Express.</li>
                <li>$25 minimum balance per payout batch.</li>
                <li>No extra discount for the referred buyer.</li>
              </ul>
            </section>
          </div>
        </article>
      </div>
    </>
  );
}
