"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { ReferralModal } from "@/components/referral-modal";

type AffiliateModalContextValue = {
  openAffiliateModal: () => void;
  affiliateModalOpen: boolean;
};

const AffiliateModalContext = createContext<AffiliateModalContextValue | null>(null);

export function AffiliateModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openAffiliateModal = useCallback(() => setOpen(true), []);

  return (
    <AffiliateModalContext.Provider value={{ openAffiliateModal, affiliateModalOpen: open }}>
      {children}
      <ReferralModal open={open} onOpenChange={setOpen} />
    </AffiliateModalContext.Provider>
  );
}

export function useAffiliateModal() {
  return useContext(AffiliateModalContext);
}
