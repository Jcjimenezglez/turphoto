import type { Metadata } from "next";
import type { ReactNode } from "react";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shoturo.com";

export const metadata: Metadata = {
  alternates: {
    types: {
      "application/rss+xml": `${BASE_URL}/blog/feed.xml`,
    },
  },
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return children;
}
