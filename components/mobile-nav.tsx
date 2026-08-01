"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import {
  MarketingCtaLink,
  MARKETING_PRIMARY_CTA_ARIA_LABEL,
} from "@/components/marketing-cta-link";
import { MARKETING_NAV_ICONS } from "@/components/marketing-nav-icons";
import {
  MARKETING_NAV_GROUPS,
  MARKETING_NAV_PRICING,
  type MarketingNavGroup,
  type MarketingNavIcon,
  type MarketingNavItem,
} from "@/lib/marketing-nav";

function MobileNavIcon({ icon }: { icon?: MarketingNavIcon }) {
  if (!icon) return null;
  const Icon = MARKETING_NAV_ICONS[icon];
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#F6F5F2] text-foreground/70">
      <Icon className="size-[18px]" aria-hidden />
    </span>
  );
}

function MobileItemLink({
  item,
  onNavigate,
  showIcon,
}: {
  item: MarketingNavItem;
  onNavigate: () => void;
  showIcon?: boolean;
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className="flex items-start gap-3.5 py-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {showIcon ? <MobileNavIcon icon={item.icon} /> : null}
      <span className="flex min-w-0 flex-col gap-0.5 pt-0.5">
        <span className="text-[17px] font-medium leading-snug text-foreground">
          {item.label}
        </span>
        {item.description ? (
          <span className="text-sm leading-snug text-muted-foreground">
            {item.description}
          </span>
        ) : null}
      </span>
    </Link>
  );
}

function MobileGroupDetail({
  group,
  onBack,
  onClose,
}: {
  group: MarketingNavGroup;
  onBack: () => void;
  onClose: () => void;
}) {
  const showIcons = group.id !== "resources";

  return (
    <div className="pb-10">
      <button
        type="button"
        onClick={onBack}
        className="flex w-full items-center justify-between py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="text-[28px] font-semibold tracking-tight text-foreground">
          {group.label}
        </span>
        <ChevronDown className="size-5 text-foreground/50" aria-hidden />
      </button>

      <div className="space-y-8">
        {group.columns.map((column) => (
          <section key={column.title}>
            <p className="pb-2 text-[12px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {column.title}
            </p>
            <div className="divide-y-0">
              {column.items.map((item) => (
                <MobileItemLink
                  key={item.href}
                  item={item}
                  onNavigate={onClose}
                  showIcon={showIcons}
                />
              ))}
            </div>
            {column.cta ? (
              <Link
                href={column.cta.href}
                onClick={onClose}
                className="mt-2 flex items-center justify-between rounded-2xl bg-brand/10 px-4 py-3.5"
              >
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[15px] font-medium text-foreground">
                    {column.cta.label}
                  </span>
                  {column.cta.description ? (
                    <span className="text-sm text-muted-foreground">
                      {column.cta.description}
                    </span>
                  ) : null}
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background shadow-sm">
                  <ChevronRight className="size-4 text-foreground/60" aria-hidden />
                </span>
              </Link>
            ) : null}
          </section>
        ))}

        {group.featured ? (
          <section>
            <p className="pb-3 text-[12px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {group.featured.kicker}
            </p>
            <Link
              href={group.featured.href}
              onClick={onClose}
              className="block overflow-hidden rounded-2xl bg-[#F6F5F2]"
            >
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={group.featured.image}
                  alt={group.featured.imageAlt}
                  fill
                  className="object-cover"
                  sizes="100vw"
                />
              </div>
              <div className="space-y-3 p-4">
                <p className="text-[17px] font-medium leading-snug text-foreground">
                  {group.featured.title}
                </p>
                <span className="flex items-center justify-between rounded-xl bg-brand/10 px-3.5 py-3 text-[15px] font-medium text-foreground">
                  {group.featured.ctaLabel}
                  <span className="flex size-7 items-center justify-center rounded-full bg-background shadow-sm">
                    <ChevronRight className="size-3.5 text-foreground/60" aria-hidden />
                  </span>
                </span>
              </div>
            </Link>
          </section>
        ) : null}
      </div>
    </div>
  );
}

export function MobileNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  const close = () => {
    setIsMenuOpen(false);
    setActiveGroupId(null);
  };

  const open = () => {
    setActiveGroupId(null);
    setIsMenuOpen(true);
  };

  useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMenuOpen]);

  const activeGroup =
    MARKETING_NAV_GROUPS.find((group) => group.id === activeGroupId) ?? null;

  return (
    <div className="flex shrink-0 items-center justify-end md:hidden">
      <button
        type="button"
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        aria-label="Open menu"
        onClick={open}
        className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-background px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Menu className="h-4 w-4" aria-hidden />
        <span>Menu</span>
      </button>

      {isMenuOpen ? (
        <div
          id="mobile-navigation"
          className="fixed inset-0 z-[60] flex flex-col bg-background"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex h-14 shrink-0 items-center justify-end border-b border-black/[0.06] px-5">
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-6" strokeWidth={1.5} aria-hidden />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            {activeGroup ? (
              <MobileGroupDetail
                group={activeGroup}
                onBack={() => setActiveGroupId(null)}
                onClose={close}
              />
            ) : (
              <nav aria-label="Mobile navigation" className="pb-10">
                <ul className="divide-y divide-black/[0.06]">
                  {MARKETING_NAV_GROUPS.map((group) => (
                    <li key={group.id}>
                      <button
                        type="button"
                        className="flex w-full items-center justify-between py-5 text-left text-[20px] font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => setActiveGroupId(group.id)}
                      >
                        {group.label}
                        <ChevronRight
                          className="size-5 text-foreground/40"
                          aria-hidden
                        />
                      </button>
                    </li>
                  ))}
                  <li>
                    <Link
                      href={MARKETING_NAV_PRICING.href}
                      onClick={close}
                      className="flex w-full items-center py-5 text-[20px] font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {MARKETING_NAV_PRICING.label}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/sign-in"
                      onClick={close}
                      className="flex w-full items-center py-5 text-[20px] font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Login
                    </Link>
                  </li>
                </ul>

                <div className="pt-6">
                  <MarketingCtaLink
                    size="default"
                    emphasis="header"
                    className="w-full justify-center"
                    ariaLabel={MARKETING_PRIMARY_CTA_ARIA_LABEL}
                    onClick={close}
                  />
                </div>
              </nav>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
