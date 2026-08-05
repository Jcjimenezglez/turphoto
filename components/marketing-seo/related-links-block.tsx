import Link from "next/link";
import { MARKETING_NAV_ICONS } from "@/components/marketing-nav-icons";
import { getRelatedLinksForPath } from "@/lib/seo/related-links";
import { getMarketingNavIconForHref } from "@/lib/seo/marketing-link-icons";
import { MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

type RelatedLinksBlockProps = {
  currentPath?: string;
  title?: string;
};

export function RelatedLinksBlock({
  currentPath,
  title = "Related pages you may also need",
}: RelatedLinksBlockProps) {
  if (!currentPath) return null;

  const links = getRelatedLinksForPath(currentPath, 4);
  if (!links.length) return null;

  return (
    <section className="w-full py-8 md:py-12">
      <div className={MARKETING_SHELL_WIDE}>
        <h2 className="text-xl font-bold text-foreground md:text-2xl">{title}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {links.map((link) => {
            const Icon = MARKETING_NAV_ICONS[getMarketingNavIconForHref(link.href)];
            return (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl border border-black/[0.06] bg-background p-5 transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-xl bg-[#F6F5F2] p-2 text-muted-foreground">
                    <Icon className="size-4" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{link.label}</p>
                    {link.description ? (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {link.description}
                      </p>
                    ) : null}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
