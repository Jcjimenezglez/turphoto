import Link from "next/link";
import { getRelatedLinksForPath } from "@/lib/seo/related-links";
import { MARKETING_SHELL, MARKETING_SHELL_WIDE } from "@/lib/marketing-section";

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
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl border border-black/[0.06] bg-background p-5 transition-transform hover:-translate-y-0.5"
            >
              <p className="font-medium text-foreground">{link.label}</p>
              {link.description ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {link.description}
                </p>
              ) : null}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
