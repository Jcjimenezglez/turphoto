import Link from "next/link";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { CONTACT_EMAIL } from "@/lib/site-url";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

export function PricingSupportSection() {
  return (
    <section className="w-full bg-[#F6F5F2] py-16 md:py-20">
      <div className={MARKETING_SHELL}>
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Need help choosing?
            </p>
            <h2 className="mt-3 text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              Not sure which credit pack fits your listings?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Start with 1 free photo on signup. If you are refreshing a Turo gallery, selling one
              car online, or cleaning up a small lot batch, we can help you pick the right one-time
              plan—no subscription and no auto-renew.
            </p>
          </div>
          <div className="rounded-2xl border border-black/[0.08] bg-card p-6 md:p-8">
            <h3 className="text-lg font-semibold text-foreground">Talk to support</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Questions about credits, checkout, or which plan matches your listing volume? Email us
              and we will point you to the right pack.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 rounded-full px-6 text-[15px] font-medium shadow-none"
                )}
              >
                Email {CONTACT_EMAIL}
              </a>
              <Link
                href="/faq"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full px-6 text-[15px] font-medium shadow-none"
                )}
              >
                Read FAQs
              </Link>
            </div>
            <div className="mt-6 border-t border-black/[0.06] pt-6">
              <p className="text-sm text-muted-foreground">
                Ready to test the workflow first?
              </p>
              <div className="mt-3">
                <MarketingCtaLink emphasis="home" label="Try 1 photo free" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
