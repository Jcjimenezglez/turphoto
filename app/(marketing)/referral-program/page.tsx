import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Referral program — earn free car photo credits | Shoturo",
  description:
    "How Shoturo referrals work: share your link, friends buy a plan, you earn the same number of photo credits they purchased—up to 500 lifetime. Plans only; fair-use rules apply.",
  alternates: {
    canonical: "/referral-program",
  },
  openGraph: {
    title: "Shoturo referral program",
    description:
      "Invite friends with your link. When they buy their first plan, you earn matching photo credits—up to 500 total.",
    url: `${SITE_URL}/referral-program`,
    type: "article",
  },
};

function referralProgramJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/referral-program#webpage`,
    url: `${SITE_URL}/referral-program`,
    name: "Shoturo referral program",
    description:
      "Official overview of the Shoturo customer referral program: eligibility, rewards, lifetime cap, and how referral links work on shoturo.com.",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shoturo",
      url: SITE_URL,
    },
    inLanguage: "en-US",
    about: {
      "@type": "Thing",
      name: "Customer referral rewards for AI car photo editing credits",
    },
  };
}

export default function ReferralProgramPage() {
  const structuredData = referralProgramJsonLd();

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
              Referral program
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
              Earn free photo credits when friends buy a plan
            </h1>
            <p className="mt-4 text-lg text-muted-foreground md:text-xl">
              Shoturo customers who have purchased a <strong className="font-medium text-foreground">plan</strong>{" "}
              can share a personal link. When someone you refer completes their{" "}
              <strong className="font-medium text-foreground">first plan purchase</strong>, you receive the same
              number of photo credits they bought—so your next listing photos cost less.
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
                  After you buy any <strong className="font-medium text-foreground">plan</strong> (not only a
                  one-off credit pack), you unlock a unique referral link inside your Shoturo account.
                </li>
                <li>
                  You share that link with friends, colleagues, or other hosts. Links use{" "}
                  <strong className="font-medium text-foreground">shoturo.com</strong> so people land on the real
                  site and can sign up normally.
                </li>
                <li>
                  When someone visits using your link, we remember the connection for{" "}
                  <strong className="font-medium text-foreground">30 days</strong> in the browser (a secure cookie).
                  If they purchase a plan within that window, the referral can qualify.
                </li>
                <li>
                  On their <strong className="font-medium text-foreground">first qualifying plan purchase</strong>,
                  you earn <strong className="font-medium text-foreground">the same number of photo credits</strong>{" "}
                  as the plan they bought. Your friend does not receive an extra discount or bonus from the
                  referral itself—the reward is for you as the person who helped them discover Shoturo.
                </li>
              </ol>
            </section>

            <section aria-labelledby="eligibility">
              <h2 id="eligibility" className="text-xl font-semibold text-foreground md:text-2xl">
                Who can refer
              </h2>
              <p className="mt-4 leading-relaxed">
                Only accounts that have completed a <strong className="font-medium text-foreground">plan</strong>{" "}
                purchase can generate and share a referral link. Credit-pack-only purchases do not unlock the
                program. That keeps rewards aligned with people who already use Shoturo as a recurring workflow.
              </p>
            </section>

            <section aria-labelledby="cap">
              <h2 id="cap" className="text-xl font-semibold text-foreground md:text-2xl">
                Lifetime cap
              </h2>
              <p className="mt-4 leading-relaxed">
                You can earn referral credits up to a{" "}
                <strong className="font-medium text-foreground">500 photo credit</strong> lifetime total per
                account. After you reach the cap, your link may still work for sharing, but new rewards will not
                add credits beyond that limit.
              </p>
            </section>

            <section aria-labelledby="fairness">
              <h2 id="fairness" className="text-xl font-semibold text-foreground md:text-2xl">
                Fair use and fraud prevention
              </h2>
              <p className="mt-4 leading-relaxed">
                We designed the program for genuine recommendations. Rewards apply on a referred person&apos;s{" "}
                <strong className="font-medium text-foreground">first plan purchase</strong> only. We may block or
                adjust rewards when abuse is detected—for example self-referrals, duplicate accounts, or patterns
                that suggest the same person is both referrer and buyer. We also enforce technical checks (such as
                overlapping payment signals) to reduce gaming. If something looks wrong on your account, contact
                support and we will review it.
              </p>
            </section>

            <section aria-labelledby="where-link">
              <h2 id="where-link" className="text-xl font-semibold text-foreground md:text-2xl">
                Where to find your link
              </h2>
              <p className="mt-4 leading-relaxed">
                Sign in to Shoturo, open your profile menu, and choose <strong className="font-medium text-foreground">Referrals</strong>.
                There you can copy your personal link and see how many people you have invited and how many have
                converted.
              </p>
            </section>

            <section aria-labelledby="summary" className="rounded-xl border border-border bg-muted/30 p-6 md:p-8">
              <h2 id="summary" className="text-lg font-semibold text-foreground">
                Quick summary
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed md:text-base">
                <li>Plan customers get a unique referral link on shoturo.com.</li>
                <li>Referral attribution lasts 30 days from the first visit with your link.</li>
                <li>You earn matching photo credits on the referred user&apos;s first plan purchase.</li>
                <li>No extra bonus is applied to the referred buyer from the program itself.</li>
                <li>Lifetime maximum of 500 referral credits per account.</li>
                <li>Credit packs alone do not unlock referring; abuse patterns may be blocked.</li>
              </ul>
            </section>
          </div>
        </article>
      </div>
    </>
  );
}
