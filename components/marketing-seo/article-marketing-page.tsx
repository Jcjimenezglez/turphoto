import type { ReactNode } from "react";
import { ArticleBodySections } from "@/components/marketing-seo/article-body-sections";
import {
  ARTICLE_PAGE_OPTIONS,
  SolutionMarketingPage,
} from "@/components/marketing-seo/solution-marketing-page";
import type { ArticleSection } from "@/lib/seo/article-sections";
import type { MarketingSeoPage } from "@/lib/seo/marketing-pages";

type Props = {
  page: MarketingSeoPage;
  breadcrumbParent: { label: string; href: string };
  articleSections: ArticleSection[];
  articleInsert?: ReactNode;
  children?: ReactNode;
};

export function ArticleMarketingPage({
  page,
  breadcrumbParent,
  articleSections,
  articleInsert,
  children,
}: Props) {
  const hasSteps = (page.stepItems?.length ?? 0) > 0;
  const hasExamples = page.examples.length > 0;

  return (
    <SolutionMarketingPage
      page={page}
      breadcrumbParent={breadcrumbParent}
      options={{
        ...ARTICLE_PAGE_OPTIONS,
        showWorkflowSteps: hasSteps,
        showScaleSection: hasExamples,
      }}
      afterHero={
        <>
          {articleSections.length > 0 ? (
            <ArticleBodySections sections={articleSections} />
          ) : null}
          {articleInsert}
          {children}
        </>
      }
    />
  );
}
