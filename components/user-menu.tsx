"use client";

import { useEffect, useRef, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAffiliateModal } from "@/contexts/affiliate-modal-context";
import { cn } from "@/lib/utils";
import { CONTACT_EMAIL } from "@/lib/site-url";
import { fetchToolMe, seedToolMeFromUser, type ToolMeUser } from "@/lib/tool-me-client";

export function UserMenu({
  avatarClassName,
  initialUser,
}: {
  avatarClassName?: string;
  initialUser?: ToolMeUser | null;
}) {
  const { user, isLoaded } = useUser();
  const { openUserProfile, signOut } = useClerk();
  const router = useRouter();
  const affiliateModal = useAffiliateModal();
  const [credits, setCredits] = useState<number | null>(
    typeof initialUser?.credits === "number" ? initialUser.credits : null
  );
  const [affiliateEligible, setAffiliateEligible] = useState(false);
  const [hasPaidEntitlement, setHasPaidEntitlement] = useState(
    Boolean(initialUser?.hasPaidEntitlement)
  );
  const skipInitialFetchRef = useRef(typeof initialUser?.credits === "number");

  seedToolMeFromUser(initialUser);

  useEffect(() => {
    seedToolMeFromUser(initialUser);
  }, [initialUser]);

  useEffect(() => {
    if (!isLoaded || !user) return;
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    let cancelled = false;
    fetchToolMe()
      .then((data) => {
        if (!cancelled) {
          setCredits(data.user?.credits ?? null);
          setHasPaidEntitlement(Boolean(data.user?.hasPaidEntitlement));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCredits(null);
          setHasPaidEntitlement(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user]);

  const loadAffiliateEligibility = () => {
    if (affiliateEligible) return;
    fetch("/api/affiliates/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { eligible?: boolean } | null) => {
        setAffiliateEligible(Boolean(data?.eligible));
      })
      .catch(() => {
        setAffiliateEligible(false);
      });
  };

  if (!isLoaded || !user) {
    if (typeof initialUser?.credits !== "number") return null;
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-muted text-muted-foreground text-sm font-medium",
          avatarClassName ?? "h-9 w-9"
        )}
        aria-hidden
      >
        ?
      </div>
    );
  }

  const name = user.fullName ?? user.firstName ?? user.emailAddresses[0]?.emailAddress ?? "Account";
  const email = user.primaryEmailAddress?.emailAddress ?? "";

  return (
    <DropdownMenu onOpenChange={(open) => { if (open) loadAffiliateEligibility(); }}>
      <DropdownMenuTrigger
        className={cn(
          "flex rounded-full ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          avatarClassName ?? "h-9 w-9"
        )}
        aria-label="User menu"
      >
        {user.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.imageUrl}
            alt={name}
            className={cn("rounded-full object-cover", avatarClassName ?? "h-9 w-9")}
          />
        ) : (
          <div
            className={cn(
              "flex items-center justify-center rounded-full bg-muted text-muted-foreground text-sm font-medium",
              avatarClassName ?? "h-9 w-9"
            )}
          >
            {(name?.[0] ?? "?").toUpperCase()}
          </div>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[220px]">
        <div className="px-2 py-2 min-w-[200px]">
          <p className="text-sm font-medium text-foreground truncate">{name}</p>
          {email && (
            <p className="text-xs text-muted-foreground truncate">{email}</p>
          )}
          {credits !== null && (
            <p className="text-xs text-muted-foreground mt-1">
              {credits} photos left
            </p>
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => openUserProfile()}>
          Account
        </DropdownMenuItem>
        {hasPaidEntitlement ? (
          <DropdownMenuItem onClick={() => router.push("/billing")}>
            Billing
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onClick={() => router.push("/pricing")}>
          Pricing
        </DropdownMenuItem>
        {affiliateEligible ? (
          <DropdownMenuItem onClick={() => affiliateModal?.openAffiliateModal()}>
            Affiliate
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          onClick={() => {
            window.location.href = `mailto:${CONTACT_EMAIL}`;
          }}
        >
          Contact
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => signOut({ redirectUrl: "/" })}
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
