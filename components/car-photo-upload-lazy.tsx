"use client";

import dynamic from "next/dynamic";
import { HomeDashboardSkeleton } from "@/components/home-examples-gallery-skeleton";

/** Editor JS stays off idle Home/Photos. History resume shows a skeleton until this chunk loads. */
export const CarPhotoUploadLazy = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/car-photo-upload"
    ).then((mod) => ({ default: mod.CarPhotoUpload })),
  {
    ssr: false,
    loading: () => <HomeDashboardSkeleton />,
  }
);
