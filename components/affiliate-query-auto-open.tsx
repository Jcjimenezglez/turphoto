"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAffiliateModal } from "@/contexts/affiliate-modal-context";

type Props = {
  param?: string;
  value?: string;
};

export function AffiliateQueryAutoOpen({ param = "affiliate", value = "open" }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const affiliateModal = useAffiliateModal();
  const openedRef = useRef(false);

  useEffect(() => {
    if (openedRef.current) return;
    if (searchParams.get(param) !== value) return;

    openedRef.current = true;
    affiliateModal?.openAffiliateModal();

    const next = new URLSearchParams(searchParams.toString());
    next.delete(param);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [affiliateModal, param, pathname, router, searchParams, value]);

  return null;
}
