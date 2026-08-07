import type { HomeToolEditSelection } from "@/lib/home-tool-catalog";
import { getHomeToolEditSelection } from "@/lib/home-tool-catalog";

export type HomeWorkflowSlug = "sell-a-car" | "dealer-lot" | "quick-fix";

export type HomeWorkflowDefinition = {
  slug: HomeWorkflowSlug;
  label: string;
  description: string;
  selection: HomeToolEditSelection;
};

function selectionFromTool(slug: Parameters<typeof getHomeToolEditSelection>[0]): HomeToolEditSelection {
  return (
    getHomeToolEditSelection(slug) ?? {
      background: "studio",
      lighting: "keep",
      locationSelectionMeta: {
        countrySlug: null,
        citySlug: null,
        groupSlug: "studio",
        tagSlugs: [],
        query: null,
        sort: null,
        usedSearch: false,
        usedFilters: false,
        usedSort: false,
        selectionSource: "manual",
      },
    }
  );
}

export const HOME_WORKFLOW_CATALOG: HomeWorkflowDefinition[] = [
  {
    slug: "sell-a-car",
    label: "Sell a car",
    description: "White studio hero + gallery-ready light",
    selection: selectionFromTool("white-background"),
  },
  {
    slug: "dealer-lot",
    label: "Dealer / lot",
    description: "Consistent scene across angles",
    selection: selectionFromTool("batch-mode"),
  },
  {
    slug: "quick-fix",
    label: "Quick fix",
    description: "Background + light only",
    selection: selectionFromTool("photo-enhancer"),
  },
];

export function getHomeWorkflowSelection(slug: HomeWorkflowSlug): HomeToolEditSelection {
  const workflow = HOME_WORKFLOW_CATALOG.find((entry) => entry.slug === slug);
  return workflow?.selection ?? HOME_WORKFLOW_CATALOG[2]!.selection;
}
