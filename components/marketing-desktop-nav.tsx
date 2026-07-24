"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MARKETING_NAV_GROUPS,
  MARKETING_NAV_PRICING,
  type MarketingNavGroup,
} from "@/lib/marketing-nav";
import { cn } from "@/lib/utils";

const navTriggerClass =
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-[#F6F5F2] hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-popup-open:bg-[#F6F5F2] data-popup-open:text-foreground";

const navLinkClass =
  "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-[#F6F5F2] hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function NavDropdown({ group }: { group: MarketingNavGroup }) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={navTriggerClass}>
        {group.label}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[280px] p-2" sideOffset={8}>
        {group.items.map((item) => (
          <DropdownMenuItem
            key={item.href}
            className="cursor-pointer items-start rounded-lg px-3 py-2.5"
            onClick={() => router.push(item.href)}
          >
            <span className="flex flex-col gap-0.5 text-left">
              <span className="font-medium text-foreground">{item.label}</span>
              <span className="text-xs leading-snug font-normal text-muted-foreground">
                {item.description}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MarketingDesktopNav({ className }: { className?: string }) {
  return (
    <nav
      className={cn(
        "scrollbar-hide hidden min-w-0 items-center justify-center gap-3 overflow-x-auto md:flex md:gap-5 lg:gap-8",
        className
      )}
      aria-label="Main navigation"
    >
      {MARKETING_NAV_GROUPS.map((group) => (
        <NavDropdown key={group.id} group={group} />
      ))}
      <Link href={MARKETING_NAV_PRICING.href} className={navLinkClass}>
        {MARKETING_NAV_PRICING.label}
      </Link>
    </nav>
  );
}
