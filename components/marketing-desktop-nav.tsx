"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MARKETING_NAV_ICONS } from "@/components/marketing-nav-icons";
import {
  MARKETING_NAV_GROUPS,
  MARKETING_NAV_PRICING,
  type MarketingNavColumn,
  type MarketingNavFeatured,
  type MarketingNavGroup,
  type MarketingNavIcon,
  type MarketingNavItem,
} from "@/lib/marketing-nav";
import { cn } from "@/lib/utils";

const navTriggerClass =
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-[#F6F5F2] hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-popup-open:bg-brand/10 data-popup-open:text-foreground data-popup-open:ring-1 data-popup-open:ring-brand/25";

const navLinkClass =
  "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-[#F6F5F2] hover:text-foreground focus:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function NavItemIcon({ icon }: { icon?: MarketingNavIcon }) {
  if (!icon) return null;
  const Icon = MARKETING_NAV_ICONS[icon];
  return (
    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F6F5F2] text-foreground/70">
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

function MegaMenuItem({
  item,
  onNavigate,
  compact,
}: {
  item: MarketingNavItem;
  onNavigate: (href: string) => void;
  compact?: boolean;
}) {
  if (item.comingSoon) {
    return (
      <div
        className="items-start gap-3 rounded-xl px-2.5 py-2.5 opacity-70"
        aria-disabled="true"
      >
        <div className="flex gap-3">
          {!compact ? <NavItemIcon icon={item.icon} /> : null}
          <span className="flex min-w-0 flex-col gap-0.5 text-left">
            <span
              className={cn(
                "flex items-center gap-2 font-medium text-foreground",
                compact ? "text-[15px]" : "text-sm"
              )}
            >
              {item.label}
              <span className="rounded-full bg-[#F6F5F2] px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                Coming soon
              </span>
            </span>
            {!compact && item.description ? (
              <span className="text-xs leading-snug font-normal text-muted-foreground">
                {item.description}
              </span>
            ) : null}
          </span>
        </div>
      </div>
    );
  }

  return (
    <DropdownMenuItem
      className="cursor-pointer items-start gap-3 rounded-xl px-2.5 py-2.5 focus:bg-[#F6F5F2]"
      onClick={() => onNavigate(item.href)}
    >
      {!compact ? <NavItemIcon icon={item.icon} /> : null}
      <span className="flex min-w-0 flex-col gap-0.5 text-left">
        <span
          className={cn(
            "font-medium text-foreground",
            compact ? "text-[15px]" : "text-sm"
          )}
        >
          {item.label}
        </span>
        {!compact && item.description ? (
          <span className="text-xs leading-snug font-normal text-muted-foreground">
            {item.description}
          </span>
        ) : null}
      </span>
    </DropdownMenuItem>
  );
}

function MegaMenuCta({
  label,
  description,
  href,
  onNavigate,
}: {
  label: string;
  description?: string;
  href: string;
  onNavigate: (href: string) => void;
}) {
  return (
    <DropdownMenuItem
      className="mt-auto cursor-pointer items-center gap-3 rounded-xl bg-brand/10 px-3 py-3 text-foreground focus:bg-brand/15"
      onClick={() => onNavigate(href)}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
        <span className="text-sm font-medium">{label}</span>
        {description ? (
          <span className="text-xs font-normal text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background shadow-sm">
        <ArrowRight className="size-3.5 text-foreground/70" aria-hidden />
      </span>
    </DropdownMenuItem>
  );
}

function MegaMenuColumn({
  column,
  onNavigate,
  compact,
}: {
  column: MarketingNavColumn;
  onNavigate: (href: string) => void;
  compact?: boolean;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col gap-1">
      <p className="px-2.5 pb-2 text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {column.title}
      </p>
      <div className="flex flex-col gap-0.5">
        {column.items.map((item) => (
          <MegaMenuItem
            key={item.href}
            item={item}
            onNavigate={onNavigate}
            compact={compact}
          />
        ))}
      </div>
      {column.cta ? (
        <div className="mt-auto pt-3">
          <MegaMenuCta
            label={column.cta.label}
            description={column.cta.description}
            href={column.cta.href}
            onNavigate={onNavigate}
          />
        </div>
      ) : null}
    </div>
  );
}

function MegaMenuFeatured({
  featured,
  onNavigate,
}: {
  featured: MarketingNavFeatured;
  onNavigate: (href: string) => void;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#F6F5F2]/80 p-3 sm:p-4">
      <p className="px-1 text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {featured.kicker}
      </p>
      <DropdownMenuItem
        className="mt-2 cursor-pointer flex-col items-stretch gap-3 rounded-xl p-1 focus:bg-transparent"
        onClick={() => onNavigate(featured.href)}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-black/5">
          <Image
            src={featured.image}
            alt={featured.imageAlt}
            fill
            className="object-cover"
            sizes="280px"
          />
        </div>
        <p className="px-1 text-sm leading-snug font-medium text-foreground">
          {featured.title}
        </p>
      </DropdownMenuItem>
      <div className="mt-auto pt-3">
        <MegaMenuCta
          label={featured.ctaLabel}
          href={featured.href}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}

function NavMegaMenu({ group }: { group: MarketingNavGroup }) {
  const router = useRouter();
  const columnCount = group.columns.length + (group.featured ? 1 : 0);
  const compact = group.id === "resources";

  const onNavigate = (href: string) => {
    router.push(href);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={navTriggerClass}>
        {group.label}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        sideOffset={12}
        className={cn(
          "overflow-hidden rounded-2xl p-0 shadow-xl ring-1 ring-black/8",
          group.id === "product" && "w-[min(860px,calc(100vw-2rem))]",
          group.id === "solutions" && "w-[min(900px,calc(100vw-2rem))]",
          group.id === "resources" && "w-[min(780px,calc(100vw-2rem))]"
        )}
      >
        <div
          className={cn(
            "grid gap-0 p-3 sm:p-4",
            columnCount === 3 && "md:grid-cols-3",
            columnCount === 2 && "md:grid-cols-2",
            columnCount === 4 && "md:grid-cols-4"
          )}
        >
          {group.columns.map((column, index) => (
            <div
              key={column.title}
              className={cn(
                "min-w-0 px-1 py-1 md:px-2",
                index > 0 && "md:border-l md:border-black/[0.06]"
              )}
            >
              <MegaMenuColumn
                column={column}
                onNavigate={onNavigate}
                compact={compact}
              />
            </div>
          ))}
          {group.featured ? (
            <div
              className={cn(
                "min-w-0 px-1 py-1 md:px-2",
                group.columns.length > 0 && "md:border-l md:border-black/[0.06]"
              )}
            >
              <MegaMenuFeatured
                featured={group.featured}
                onNavigate={onNavigate}
              />
            </div>
          ) : null}
        </div>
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
        <NavMegaMenu key={group.id} group={group} />
      ))}
      <Link href={MARKETING_NAV_PRICING.href} className={navLinkClass}>
        {MARKETING_NAV_PRICING.label}
      </Link>
    </nav>
  );
}
