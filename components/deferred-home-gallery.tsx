"use client";

import dynamic from "next/dynamic";

const HomeGallery = dynamic(
  () => import("@/components/home-gallery").then((mod) => mod.HomeGallery),
  {
    ssr: false,
    loading: () => <div className="min-h-[1200px] w-full rounded-xl bg-muted/20" aria-hidden />,
  }
);

export function DeferredHomeGallery() {
  return <HomeGallery variant="landing" />;
}
