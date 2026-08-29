import { ClerkProvider } from "@clerk/nextjs";
import { Suspense } from "react";
import { ToolShell } from "@/components/tool-shell";
import { AddPhotosTrigger } from "@/components/add-photos-trigger";
import { AffiliateQueryAutoOpen } from "@/components/affiliate-query-auto-open";
import { AddPhotosProvider } from "@/contexts/add-photos-context";
import { AffiliateModalProvider } from "@/contexts/affiliate-modal-context";
import { ToolHeaderProvider } from "@/contexts/tool-header-context";
import { HeyCatchIdentityLazy } from "@/components/heycatch-identity-lazy";
import { ServerCreditsBadge, ServerUserMenu } from "./tool-account-chips";

export default function ToolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider signInForceRedirectUrl="/home" signUpForceRedirectUrl="/home">
      <HeyCatchIdentityLazy />
      <AddPhotosProvider>
        <ToolHeaderProvider>
          <AffiliateModalProvider>
            <Suspense fallback={null}>
              <AffiliateQueryAutoOpen />
            </Suspense>
            <AddPhotosTrigger />
            <ToolShell
              mobileCredits={
                <Suspense fallback={null}>
                  <ServerCreditsBadge className="rounded-full border-brand/35 bg-brand/10 text-brand hover:bg-brand/15 hover:text-brand" />
                </Suspense>
              }
              mobileMenu={
                <Suspense fallback={null}>
                  <ServerUserMenu avatarClassName="h-9 w-9" />
                </Suspense>
              }
              desktopCredits={
                <Suspense fallback={null}>
                  <ServerCreditsBadge />
                </Suspense>
              }
              desktopMenu={
                <Suspense fallback={null}>
                  <ServerUserMenu avatarClassName="h-9 w-9" />
                </Suspense>
              }
            >
              {children}
            </ToolShell>
          </AffiliateModalProvider>
        </ToolHeaderProvider>
      </AddPhotosProvider>
    </ClerkProvider>
  );
}
