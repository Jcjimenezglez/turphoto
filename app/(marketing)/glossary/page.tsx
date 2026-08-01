import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { HubMarketingPage } from "@/components/marketing-seo/hub-marketing-page";
import { GLOSSARY_HUB_PAGE, getGlossaryPages } from "@/lib/seo/glossary-pages";
import { buildPageMetadata } from "@/lib/seo/page-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: GLOSSARY_HUB_PAGE.metaTitle,
  description: GLOSSARY_HUB_PAGE.metaDescription,
  path: GLOSSARY_HUB_PAGE.path,
  ogImage: GLOSSARY_HUB_PAGE.ogImage,
  indexable: GLOSSARY_HUB_PAGE.indexable,
});

export default function GlossaryHubPage() {
  const pages = getGlossaryPages().filter((page) => page.slug !== "glossary");

  return (
    <HubMarketingPage
      kicker="Glossary"
      title={GLOSSARY_HUB_PAGE.title}
      description={GLOSSARY_HUB_PAGE.description}
      items={pages.map((page) => ({
        href: page.path,
        title: page.title,
        description: page.description,
        icon: <BookOpen className="size-4" aria-hidden />,
      }))}
    />
  );
}
