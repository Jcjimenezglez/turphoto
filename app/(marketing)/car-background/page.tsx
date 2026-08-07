import type { Metadata } from "next";
import { ImageIcon } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { SolutionFaqSection } from "@/components/marketing-seo/solution-faq-section";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { MARKETING_SHELL_WIDE } from "@/lib/marketing-section";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { CAR_BACKGROUND_HUB } from "@/lib/seo/pillar-pages";

export const metadata: Metadata = buildPageMetadata({
  title: CAR_BACKGROUND_HUB.metaTitle,
  description: CAR_BACKGROUND_HUB.metaDescription,
  path: CAR_BACKGROUND_HUB.path,
  ogImage: CAR_BACKGROUND_HUB.ogImage,
});

export default function CarBackgroundHubPage() {
  const page = CAR_BACKGROUND_HUB;

  return (
    <>
      <HubMarketingPage
        kicker={page.kicker}
        title={page.title}
        description={page.description}
        items={page.internalLinks.map((link) => ({
          href: link.href,
          title: link.label,
          description: link.description ?? "",
          icon: <ImageIcon className="size-4" aria-hidden />,
        }))}
      >
        <section className="w-full border-t border-black/[0.06] py-16 md:py-20">
          <div className={MARKETING_SHELL_WIDE}>
            <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {page.overviewTitle}
            </h2>
            <div className="mt-6 max-w-3xl space-y-4 text-base leading-relaxed text-muted-foreground">
              {page.overviewBody.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
      </HubMarketingPage>
      {page.faqItems.length > 0 ? (
        <SolutionFaqSection path={page.path} items={page.faqItems} />
      ) : null}
      <MarketingCtaBand />
    </>
  );
}
