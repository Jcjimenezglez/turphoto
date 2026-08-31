"use client";

import { useEffect } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { BadgePercent, CreditCard, LogOut, Mail, Settings } from "lucide-react";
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
import { seedToolMeFromUser, type ToolMeUser } from "@/lib/tool-me-client";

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

  seedToolMeFromUser(initialUser);

  useEffect(() => {
    seedToolMeFromUser(initialUser);
  }, [initialUser]);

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
    <DropdownMenu>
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
          <UserAvatar name={name} imageUrl={user.imageUrl} className="h-8 w-8" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{handle}</p>
            {email ? <p className="truncate text-xs text-muted-foreground">{email}</p> : null}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => openUserProfile()}>
          <Settings className="size-4 text-muted-foreground" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push("/billing")}>
          <CreditCard className="size-4 text-muted-foreground" />
          Billing
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => affiliateModal?.openAffiliateModal()}>
          <BadgePercent className="size-4 text-muted-foreground" />
          Affiliate
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            window.location.href = `mailto:${CONTACT_EMAIL}`;
          }}
        >
          <Mail className="size-4 text-muted-foreground" />
          Feedback
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut({ redirectUrl: "/" })}>
          <LogOut className="size-4 text-muted-foreground" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
