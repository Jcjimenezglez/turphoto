"use client";

import { useEffect, useRef, useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { CreditCard, LogOut, Mail, Settings } from "lucide-react";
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

function UserAvatar({
  name,
  imageUrl,
  className,
}: {
  name: string;
  imageUrl?: string | null;
  className?: string;
}) {
  const size = className ?? "h-6 w-6";
  if (imageUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={imageUrl} alt="" className={cn("rounded-full object-cover", size)} />
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground",
        size
      )}
    >
      {(name?.[0] ?? "?").toUpperCase()}
    </div>
  );
}

export function UserMenu({
  avatarClassName,
  initialUser,
  variant = "icon",
}: {
  avatarClassName?: string;
  initialUser?: ToolMeUser | null;
  variant?: "icon" | "sidebar";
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

  const avatarSize = avatarClassName ?? "h-6 w-6";

  if (!isLoaded || !user) {
    if (typeof initialUser?.credits !== "number") return null;
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-muted text-muted-foreground text-sm font-medium",
          avatarSize
        )}
        aria-hidden
      >
        ?
      </div>
    );
  }

  const name = user.fullName ?? user.firstName ?? user.emailAddresses[0]?.emailAddress ?? "Account";
  const handle =
    user.username ??
    user.firstName ??
    (user.primaryEmailAddress?.emailAddress?.split("@")[0] ?? name);
  const email = user.primaryEmailAddress?.emailAddress ?? "";

  return (
    <DropdownMenu onOpenChange={(open) => { if (open) loadAffiliateEligibility(); }}>
      <DropdownMenuTrigger
        className={cn(
          "flex min-w-0 items-center rounded-md text-left ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          variant === "sidebar"
            ? "w-full gap-2 px-1.5 py-1.5 hover:bg-sidebar-accent"
            : "rounded-full"
        )}
        aria-label="User menu"
      >
        <UserAvatar name={name} imageUrl={user.imageUrl} className={avatarSize} />
        {variant === "sidebar" ? (
          <span className="min-w-0 flex-1 truncate text-[13px] text-foreground">{handle}</span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === "sidebar" ? "start" : "end"}
        side={variant === "sidebar" ? "top" : "bottom"}
        className="min-w-[260px] rounded-xl p-1 shadow-sm ring-1 ring-border"
      >
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{handle}</p>
            {email ? <p className="truncate text-xs text-muted-foreground">{email}</p> : null}
          </div>
          <UserAvatar name={name} imageUrl={user.imageUrl} className="h-8 w-8" />
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="justify-between" onClick={() => openUserProfile()}>
          Settings
          <Settings className="size-4 text-muted-foreground" />
        </DropdownMenuItem>
        {credits !== null ? (
          <DropdownMenuItem className="justify-between" onClick={() => router.push("/pricing")}>
            Credit
            <span className="tabular-nums text-muted-foreground">{credits.toFixed(0)}</span>
          </DropdownMenuItem>
        ) : null}
        {hasPaidEntitlement ? (
          <DropdownMenuItem className="justify-between" onClick={() => router.push("/billing")}>
            Billing
            <CreditCard className="size-4 text-muted-foreground" />
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem className="justify-between" onClick={() => router.push("/pricing")}>
          Pricing
        </DropdownMenuItem>
        {affiliateEligible ? (
          <DropdownMenuItem onClick={() => affiliateModal?.openAffiliateModal()}>
            Affiliate
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          className="justify-between"
          onClick={() => {
            window.location.href = `mailto:${CONTACT_EMAIL}`;
          }}
        >
          Feedback
          <Mail className="size-4 text-muted-foreground" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="justify-between"
          onClick={() => signOut({ redirectUrl: "/" })}
        >
          Sign out
          <LogOut className="size-4 text-muted-foreground" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
