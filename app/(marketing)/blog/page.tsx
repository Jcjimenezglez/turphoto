import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";
import { getBlogPages } from "@/lib/seo/blog-pages";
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
  const posts = getBlogPages();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Blog
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
          Guides for better car photos
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg">
          Practical guides for AI car-photo editing, pricing, comparisons, and the
          workflows that matter most for listings.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/tools/background-remover" className={cn(buttonVariants({ size: "lg" }))}>
            Explore tools
          </Link>
          <Link
            href="/use-cases/marketplace-listings"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Explore use cases
          </Link>
        </div>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-2 text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {post.kicker}
                </p>
                <h2 className="mt-3 text-xl font-semibold text-foreground">{post.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {post.metaDescription}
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
