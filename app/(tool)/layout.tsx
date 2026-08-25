import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import { ToolShell } from "@/components/tool-shell";
import { AddPhotosTrigger } from "@/components/add-photos-trigger";
import { AffiliateQueryAutoOpen } from "@/components/affiliate-query-auto-open";
import { AddPhotosProvider } from "@/contexts/add-photos-context";
import { AffiliateModalProvider } from "@/contexts/affiliate-modal-context";
import { ToolHeaderProvider } from "@/contexts/tool-header-context";
import { HeyCatchIdentity } from "@/components/heycatch-identity";

export default function ToolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider signInForceRedirectUrl="/home" signUpForceRedirectUrl="/home">
      <HeyCatchIdentity />
      <AddPhotosProvider>
        <ToolHeaderProvider>
          <AffiliateModalProvider>
            <Suspense fallback={null}>
              <AffiliateQueryAutoOpen />
            </Suspense>
            <AddPhotosTrigger />
            <ToolShell>{children}</ToolShell>
          </AffiliateModalProvider>
        </ToolHeaderProvider>
      </AddPhotosProvider>
    </ClerkProvider>
  );
}
