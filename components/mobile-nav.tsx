"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
import { cn } from "@/lib/utils";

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
  if (item.comingSoon) {
    return (
      <div
        className="flex items-start gap-3.5 py-3 text-left opacity-70"
        aria-disabled="true"
      >
        {showIcon ? <MobileNavIcon icon={item.icon} /> : null}
        <span className="flex min-w-0 flex-col gap-0.5 pt-0.5">
          <span className="flex flex-wrap items-center gap-2 text-[17px] font-medium leading-snug text-foreground">
            {item.label}
            <span className="rounded-full bg-[#F6F5F2] px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              Coming soon
            </span>
          </span>
          {item.description ? (
            <span className="text-sm leading-snug text-muted-foreground">
              {item.description}
            </span>
          ) : null}
        </span>
      </div>
    );
  }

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

function MobileGroupPanel({
  group,
  onClose,
}: {
  group: MarketingNavGroup;
  onClose: () => void;
}) {
  const showIcons = group.id !== "resources";

  return (
    <div className="space-y-8 border-t border-black/[0.06] pb-4 pt-2">
      {group.columns.map((column) => (
        <section key={column.title}>
          <p className="pb-2 text-[12px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {column.title}
          </p>
          <div>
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
  );
}

function MobileNavOverlay({
  openGroupId,
  onClose,
  onToggleGroup,
}: {
  openGroupId: string | null;
  onClose: () => void;
  onToggleGroup: (groupId: string) => void;
}) {
  return (
    <div
      id="mobile-navigation"
      className="fixed inset-0 z-[100] flex flex-col bg-white"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div className="flex h-14 shrink-0 items-center justify-end border-b border-black/[0.06] px-5 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="inline-flex size-10 items-center justify-center text-foreground transition-colors hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-6" strokeWidth={1.5} aria-hidden />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <nav aria-label="Mobile navigation" className="pb-6">
          <ul className="divide-y divide-black/[0.06]">
            {MARKETING_NAV_GROUPS.map((group) => {
              const isOpen = openGroupId === group.id;
              return (
                <li key={group.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between py-5 text-left text-[20px] font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    aria-expanded={isOpen}
                    onClick={() => onToggleGroup(group.id)}
                  >
                    {group.label}
                    <ChevronDown
                      className={cn(
                        "size-5 text-foreground/40 transition-transform",
                        isOpen ? "rotate-0" : "-rotate-90"
                      )}
                      aria-hidden
                    />
                  </button>
                  {isOpen ? (
                    <MobileGroupPanel group={group} onClose={onClose} />
                  ) : null}
                </li>
              );
            })}
            <li>
              <Link
                href={MARKETING_NAV_PRICING.href}
                onClick={onClose}
                className="flex w-full items-center py-5 text-[20px] font-medium text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {MARKETING_NAV_PRICING.label}
              </Link>
            </li>
            <li>
              <Link
                href="/sign-in"
                onClick={onClose}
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
              onClick={onClose}
            />
          </div>
        </nav>
      </div>
    </div>
  );
}

export function MobileNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const close = () => {
    setIsMenuOpen(false);
    setOpenGroupId(null);
  };

  const open = () => {
    setOpenGroupId(null);
    setIsMenuOpen(true);
  };

  const toggleGroup = (groupId: string) => {
    setOpenGroupId((current) => (current === groupId ? null : groupId));
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (openGroupId) {
          setOpenGroupId(null);
        } else {
          close();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen, openGroupId]);

  return (
    <>
      <button
        type="button"
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
        aria-label="Open menu"
        onClick={open}
        className="inline-flex size-10 items-center justify-center text-foreground transition-colors hover:bg-[#F6F5F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <Menu className="size-6" strokeWidth={1.5} aria-hidden />
      </button>

      {mounted && isMenuOpen
        ? createPortal(
            <MobileNavOverlay
              openGroupId={openGroupId}
              onClose={close}
              onToggleGroup={toggleGroup}
            />,
            document.body
          )
        : null}
    </>
  );
}
