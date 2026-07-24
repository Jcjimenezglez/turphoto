import type { Metadata } from "next";
import { MARKETING_SHELL } from "@/lib/marketing-section";
import Link from "next/link";
import { FileText } from "lucide-react";
import { MarketingInteriorHero } from "@/components/marketing-interior-hero";
import { buttonVariants } from "@/lib/button-variants";
import { getBlogPages } from "@/lib/seo/blog-pages";
import { formatSeoDate, normalizeSeoDate } from "@/lib/seo/freshness";
import { HUB_HERO_COPY } from "@/lib/seo/problem-hero-copy";
import { cn } from "@/lib/utils";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Shoturo Blog",
  description:
    "Editorial guides for better car photos, vehicle listings, pricing, and AI car-photo workflows.",
  alternates: {
    canonical: `${BASE_URL}/blog`,
  },
};

export default function BlogPage() {
  const posts = [...getBlogPages()].sort(
    (a, b) =>
      new Date(normalizeSeoDate(b.lastUpdated ?? "")).getTime() -
      new Date(normalizeSeoDate(a.lastUpdated ?? "")).getTime()
  );

  return (
    <div className={`${MARKETING_SHELL} pt-24 pb-12 md:pt-28 md:pb-20`}>
      <MarketingInteriorHero
        variant="inline"
        kicker={HUB_HERO_COPY.blog.kicker}
        title={HUB_HERO_COPY.blog.title}
        description={HUB_HERO_COPY.blog.description}
        actions={
          <>
            <Link href="/tools/car-photo-background-removal" className={cn(buttonVariants({ size: "lg" }))}>
              Explore tools
            </Link>
            <Link
              href="/use-cases/marketplace-listings"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Explore use cases
            </Link>
          </>
        }
      />
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-2xl border border-black/[0.06] bg-background p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-muted p-2 text-muted-foreground">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    {post.kicker}
                  </p>
                  {post.lastUpdated ? (
                    <>
                      <span className="text-muted-foreground/50" aria-hidden>
                        ·
                      </span>
                      <time
                        dateTime={normalizeSeoDate(post.lastUpdated)}
                        className="text-xs text-muted-foreground"
                      >
                        Published {formatSeoDate(post.lastUpdated)}
                      </time>
                    </>
                  ) : null}
                </div>
                <h2 className="mt-3 text-xl font-semibold text-foreground">{post.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {post.description}
                </p>
                <Link
                  href={post.path}
                  className="mt-5 inline-flex text-sm font-medium text-foreground underline underline-offset-4"
                >
                  Read article
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
