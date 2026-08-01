import type { Metadata } from "next";
import Link from "next/link";
import { Layers } from "lucide-react";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import { BATCH_HUB_PAGE, getBatchPages } from "@/lib/seo/batch-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: BATCH_HUB_PAGE.metaTitle,
  description: BATCH_HUB_PAGE.metaDescription,
  path: BATCH_HUB_PAGE.path,
  ogImage: BATCH_HUB_PAGE.ogImage,
  indexable: BATCH_HUB_PAGE.indexable,
});

export default function BatchHubPage() {
  const pages = getBatchPages().filter((page) => page.slug !== "batch");

  return (
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        kicker="Batch editing"
        title={BATCH_HUB_PAGE.title}
        description={BATCH_HUB_PAGE.description}
        actions={<MarketingCtaLink emphasis="home" />}
      />
      <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link
              href={page.path}
              className="block rounded-xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-md bg-muted p-2 text-muted-foreground">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{page.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {page.description}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
