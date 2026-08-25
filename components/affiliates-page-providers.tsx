"use client";

import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { AffiliateModalProvider } from "@/contexts/affiliate-modal-context";
import { AffiliateQueryAutoOpen } from "@/components/affiliate-query-auto-open";
import { HeyCatchIdentity } from "@/components/heycatch-identity";

export function AffiliatesPageProviders({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <HeyCatchIdentity />
      <AffiliateModalProvider>
        <Suspense fallback={null}>
          <AffiliateQueryAutoOpen param="open" value="1" />
        </Suspense>
        {children}
      </AffiliateModalProvider>
    </ClerkProvider>
  );
}
