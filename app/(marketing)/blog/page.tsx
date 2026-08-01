import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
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
    <HubMarketingPage
      kicker={HUB_HERO_COPY.blog.kicker}
      title={HUB_HERO_COPY.blog.title}
      description={HUB_HERO_COPY.blog.description}
      actions={
        <>
          <Link href="/tools/background-remover" className={cn(buttonVariants({ size: "lg" }), "rounded-full")}>
            Explore tools
          </Link>
          <Link
            href="/use-cases/marketplace-listings"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full")}
          >
            Explore use cases
          </Link>
        </>
      }
      items={posts.map((post) => ({
        href: post.path,
        title: post.title,
        description: post.description,
        meta: post.lastUpdated
          ? `${post.kicker} · Published ${formatSeoDate(post.lastUpdated)}`
          : post.kicker,
        icon: <FileText className="size-4" aria-hidden />,
      }))}
    />
  );
}
