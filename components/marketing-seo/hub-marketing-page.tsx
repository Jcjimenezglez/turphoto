import type { ReactNode } from "react";
import Link from "next/link";
import { MarketingCtaBand } from "@/components/marketing-seo/marketing-cta-band";
import { MarketingCtaLink } from "@/components/marketing-cta-link";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

export type HubMarketingItem = {
  href: string;
  title: string;
  description: string;
  meta?: string;
  icon?: ReactNode;
};

type HubMarketingSection = {
  title: string;
  description?: string;
  items: HubMarketingItem[];
  seeAllHref?: string;
  seeAllLabel?: string;
};

type HubMarketingPageProps = {
  kicker: string;
  title: string;
  description: string;
  actions?: ReactNode;
  items?: HubMarketingItem[];
  sections?: HubMarketingSection[];
  children?: ReactNode;
};

function HubCard({ item }: { item: HubMarketingItem }) {
  return (
    <Link
      href={item.href}
      className="group flex h-full flex-col rounded-2xl border border-black/[0.08] bg-card p-5 transition-colors hover:border-foreground/20 hover:bg-[#F6F5F2]/40"
    >
      <div className="flex items-start gap-3">
        {item.icon ? (
          <div className="rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground">{item.icon}</div>
        ) : null}
        <div className="min-w-0 flex-1">
          {item.meta ? (
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              {item.meta}
            </p>
          ) : null}
          <h2 className="mt-1 text-base font-semibold text-foreground group-hover:underline md:text-lg">
            {item.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
        </div>
      </div>
      <span className="mt-4 inline-flex text-sm font-medium text-foreground">Explore →</span>
    </Link>
  );
}

function HubSection({ section }: { section: HubMarketingSection }) {
  return (
    <section className="w-full border-t border-black/[0.06] py-16 md:py-20">
      <div className={MARKETING_SHELL_WIDE}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-[1.75rem] font-medium tracking-tight text-foreground md:text-[2.125rem]">
              {section.title}
            </h2>
            {section.description ? (
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                {section.description}
              </p>
            ) : null}
          </div>
          {section.seeAllHref ? (
            <Link
              href={section.seeAllHref}
              className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
            >
              {section.seeAllLabel ?? "See all →"}
            </Link>
          ) : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {section.items.map((item) => (
            <HubCard key={item.href} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function HubMarketingPage({
  kicker,
  title,
  description,
  actions,
  items,
  sections,
  children,
}: HubMarketingPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <section className="w-full border-b border-black/[0.06] bg-[#F6F5F2] pt-24 pb-12 md:pt-28 md:pb-16">
        <div className={`${MARKETING_SHELL} text-center`}>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            {kicker}
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-balance text-[2rem] font-medium leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3rem]">
            {title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-[17px]">
            {description}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {actions ?? <MarketingCtaLink emphasis="home" />}
          </div>
        </div>
      </section>

      {items?.length ? (
        <section className="w-full py-16 md:py-20">
          <div className={MARKETING_SHELL_WIDE}>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <HubCard key={item.href} item={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {sections?.map((section) => (
        <HubSection key={section.title} section={section} />
      ))}

      {children}
      <MarketingCtaBand />
    </div>
  );
}
