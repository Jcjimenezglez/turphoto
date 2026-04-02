import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/lib/button-variants";
import { cn } from "@/lib/utils";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  title: "Shoturo Blog",
  description:
    "Guides and ideas for better product and listing photos. Shoturo's blog structure is ready for future SEO content.",
  alternates: {
    canonical: `${BASE_URL}/blog`,
  },
};

export default function BlogPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 md:px-8 md:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Blog
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
          Guides for better product and listing photos
        </h1>
        <p className="mt-4 text-muted-foreground md:text-lg">
          This route is live and ready for future editorial content around online
          selling, marketplaces, product imagery, and Shoturo workflows.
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
    </div>
  );
}
