"use client";

import dynamic from "next/dynamic";

/** Keep HeyCatch identity and SDK off the tool first-paint JS graph. */
export const HeyCatchIdentityLazy = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/heycatch-identity"
    ).then((mod) => ({ default: mod.HeyCatchIdentity })),
  { ssr: false }
);
