/** Rich article blocks for blog posts (article-first layout). */

export type ArticleSection =
  | {
      type: "prose";
      id?: string;
      title: string;
      paragraphs: string[];
    }
  | {
      type: "callout";
      variant: "tip" | "note" | "warning";
      title: string;
      body: string;
    }
  | {
      type: "stats";
      title: string;
      description?: string;
      items: { label: string; value: string; detail?: string }[];
    }
  | {
      type: "checklist";
      title: string;
      description?: string;
      items: string[];
    }
  | {
      type: "comparison";
      title: string;
      description?: string;
      goodTitle?: string;
      badTitle?: string;
      good: string[];
      bad: string[];
    }
  | {
      type: "steps";
      title: string;
      description?: string;
      items: { title: string; body: string }[];
    }
  | {
      type: "pullquote";
      quote: string;
      attribution?: string;
    }
  | {
      type: "figure";
      src: string;
      alt: string;
      caption?: string;
    };
