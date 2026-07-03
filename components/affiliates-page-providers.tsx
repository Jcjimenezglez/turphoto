"use client";

import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { AffiliateModalProvider } from "@/contexts/affiliate-modal-context";
import { AffiliateQueryAutoOpen } from "@/components/affiliate-query-auto-open";

export function AffiliatesPageProviders({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <AffiliateModalProvider>
        <Suspense fallback={null}>
          <AffiliateQueryAutoOpen param="open" value="1" />
        </Suspense>
        {children}
      </AffiliateModalProvider>
    </ClerkProvider>
  );
}
