import Image from "next/image";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Lightbulb,
  ListChecks,
  Quote,
  XCircle,
} from "lucide-react";
import type { ArticleSection } from "@/lib/seo/article-sections";
import { MARKETING_SHELL, MARKETING_SHELL_NARROW } from "@/lib/marketing-section";

function SectionShell({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title?: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="w-full border-b border-black/[0.06] py-14 md:py-16">
      <div className={MARKETING_SHELL_NARROW}>
        {title ? (
          <h2 className="text-[1.75rem] font-medium text-foreground md:text-[2.125rem]">{title}</h2>
        ) : null}
        {description ? (
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
        <div className={title || description ? "mt-8" : undefined}>{children}</div>
      </div>
    </section>
  );
}

function ProseBlock({ section }: { section: Extract<ArticleSection, { type: "prose" }> }) {
  return (
    <SectionShell id={section.id} title={section.title}>
      <div className="space-y-4">
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-base leading-relaxed text-muted-foreground">
            {paragraph}
          </p>
        ))}
      </div>
    </SectionShell>
  );
}

function CalloutBlock({ section }: { section: Extract<ArticleSection, { type: "callout" }> }) {
  const styles = {
    tip: {
      icon: Lightbulb,
      border: "border-border bg-muted/40",
      iconBg: "bg-muted text-muted-foreground",
    },
    note: {
      icon: ListChecks,
      border: "border-border bg-muted/40",
      iconBg: "bg-muted text-foreground",
    },
    warning: {
      icon: AlertTriangle,
      border: "border-destructive/30 bg-destructive/5",
      iconBg: "bg-destructive/10 text-destructive",
    },
  }[section.variant];
  const Icon = styles.icon;

  return (
    <SectionShell>
      <div className={`flex gap-4 rounded-2xl border p-6 md:p-8 ${styles.border}`}>
        <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${styles.iconBg}`}>
          <Icon className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">{section.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
        </div>
      </div>
    </SectionShell>
  );
}

function StatsBlock({ section }: { section: Extract<ArticleSection, { type: "stats" }> }) {
  return (
    <SectionShell title={section.title} description={section.description}>
      <div className="grid gap-4 sm:grid-cols-2">
        {section.items.map((item) => (
          <article
            key={`${item.label}-${item.value}`}
            className="rounded-2xl border border-black/[0.06] bg-background p-5 md:p-6"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-md bg-muted p-2 text-muted-foreground">
                <BarChart3 className="h-4 w-4" aria-hidden />
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </p>
                <p className="mt-2 text-[1.75rem] font-medium text-foreground">{item.value}</p>
                {item.detail ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}

function ChecklistBlock({ section }: { section: Extract<ArticleSection, { type: "checklist" }> }) {
  return (
    <SectionShell title={section.title} description={section.description}>
      <ul className="space-y-3">
        {section.items.map((item, index) => (
          <li
            key={item}
            className="flex gap-4 rounded-xl border border-black/[0.06] bg-card px-4 py-3 text-sm leading-relaxed text-foreground"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-foreground">
              {index + 1}
            </span>
            <span className="pt-0.5">{item}</span>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}

function ComparisonBlock({ section }: { section: Extract<ArticleSection, { type: "comparison" }> }) {
  return (
    <SectionShell title={section.title} description={section.description}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
            <h3 className="font-semibold text-foreground">
              {section.goodTitle ?? "Do this"}
            </h3>
          </div>
          <ul className="mt-4 space-y-3">
            {section.good.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
          <div className="flex items-center gap-2">
            <XCircle className="h-5 w-5 text-destructive" aria-hidden />
            <h3 className="font-semibold text-foreground">
              {section.badTitle ?? "Avoid this"}
            </h3>
          </div>
          <ul className="mt-4 space-y-3">
            {section.bad.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionShell>
  );
}

function StepsBlock({ section }: { section: Extract<ArticleSection, { type: "steps" }> }) {
  return (
    <SectionShell title={section.title} description={section.description}>
      <ol className="space-y-4">
        {section.items.map((item, index) => (
          <li key={item.title} className="rounded-2xl border border-black/[0.06] bg-background p-6">
            <div className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </SectionShell>
  );
}

function PullquoteBlock({ section }: { section: Extract<ArticleSection, { type: "pullquote" }> }) {
  return (
    <SectionShell>
      <blockquote className="relative rounded-2xl border border-black/[0.06] bg-[#F6F5F2] px-8 py-8 md:px-10">
        <Quote className="mb-4 h-8 w-8 text-primary/40" aria-hidden />
        <p className="text-lg font-medium leading-relaxed text-foreground md:text-xl">
          &ldquo;{section.quote}&rdquo;
        </p>
        {section.attribution ? (
          <footer className="mt-4 text-sm text-muted-foreground">— {section.attribution}</footer>
        ) : null}
      </blockquote>
    </SectionShell>
  );
}

function FigureBlock({ section }: { section: Extract<ArticleSection, { type: "figure" }> }) {
  return (
    <SectionShell>
      <figure className="overflow-hidden rounded-2xl border border-black/[0.06] bg-background">
        <div className="relative aspect-[16/10] w-full bg-muted/30">
          <Image
            src={section.src}
            alt={section.alt}
            fill
            className="object-contain p-2 md:p-4"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
        {section.caption ? (
          <figcaption className="border-t border-black/[0.06] px-4 py-3 text-sm leading-relaxed text-muted-foreground md:px-6">
            {section.caption}
          </figcaption>
        ) : null}
      </figure>
    </SectionShell>
  );
}

function ArticleSectionBlock({ section }: { section: ArticleSection }) {
  switch (section.type) {
    case "prose":
      return <ProseBlock section={section} />;
    case "callout":
      return <CalloutBlock section={section} />;
    case "stats":
      return <StatsBlock section={section} />;
    case "checklist":
      return <ChecklistBlock section={section} />;
    case "comparison":
      return <ComparisonBlock section={section} />;
    case "steps":
      return <StepsBlock section={section} />;
    case "pullquote":
      return <PullquoteBlock section={section} />;
    case "figure":
      return <FigureBlock section={section} />;
    default:
      return null;
  }
}

export function ArticleBodySections({ sections }: { sections: ArticleSection[] }) {
  if (!sections.length) return null;

  return (
    <>
      {sections.map((section, index) => (
        <ArticleSectionBlock key={`${section.type}-${index}`} section={section} />
      ))}
    </>
  );
}
