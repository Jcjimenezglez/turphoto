export type PageArchetype =
  | "tool-rich"
  | "tool-lean"
  | "glossary-term"
  | "glossary-hub"
  | "batch-workflow"
  | "batch-hub"
  | "background-type"
  | "background-hub"
  | "customer-story"
  | "customer-stories-hub"
  | "tool-category"
  | "hub";

export type SectionVisibility = {
  examples: boolean;
  proof: boolean;
  steps: boolean;
  outcomeBlocks: boolean;
  relatedTools: boolean;
  storyCards: boolean;
  landingCta: boolean;
  facts: boolean;
};

const ALL_ON: SectionVisibility = {
  examples: true,
  proof: true,
  steps: true,
  outcomeBlocks: true,
  relatedTools: true,
  storyCards: true,
  landingCta: true,
  facts: true,
};

const ALL_OFF: SectionVisibility = {
  examples: false,
  proof: false,
  steps: false,
  outcomeBlocks: false,
  relatedTools: false,
  storyCards: false,
  landingCta: false,
  facts: false,
};

export function getSectionVisibility(archetype: PageArchetype): SectionVisibility {
  switch (archetype) {
    case "tool-rich":
      return {
        ...ALL_OFF,
        examples: true,
        steps: true,
        outcomeBlocks: true,
        relatedTools: true,
        landingCta: true,
      };
    case "tool-lean":
      return {
        ...ALL_OFF,
        relatedTools: true,
        landingCta: true,
      };
    case "glossary-term":
      return {
        ...ALL_OFF,
        landingCta: true,
      };
    case "glossary-hub":
    case "batch-hub":
    case "background-hub":
    case "hub":
      return {
        ...ALL_OFF,
        examples: true,
        landingCta: true,
      };
    case "batch-workflow":
    case "background-type":
      return {
        ...ALL_OFF,
        landingCta: true,
      };
    case "tool-category":
      return {
        ...ALL_OFF,
        relatedTools: true,
        landingCta: true,
      };
    case "customer-story":
      return {
        ...ALL_OFF,
        landingCta: true,
      };
    case "customer-stories-hub":
      return {
        ...ALL_OFF,
        storyCards: true,
        landingCta: true,
      };
    default:
      return ALL_ON;
  }
}
