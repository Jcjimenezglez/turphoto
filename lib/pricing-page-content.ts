import { BILLING_PLANS } from "@/lib/billing";

export const FREE_TRIAL_CREDITS = 1;

export type PricingPlanColumn = {
  key: string;
  name: string;
  priceLabel: string;
  creditsLabel: string;
  perEditLabel?: string;
  description: string;
  featured: boolean;
  isFree: boolean;
};

export type PricingComparisonCell =
  | { type: "text"; value: string }
  | { type: "check" }
  | { type: "dash" };

export type PricingComparisonRow = {
  label: string;
  cells: PricingComparisonCell[];
};

export type PricingComparisonGroup = {
  title: string;
  rows: PricingComparisonRow[];
};

function formatPerEdit(price: number, credits: number): string {
  if (credits <= 0) return "—";
  return `~$${(price / credits).toFixed(2)}`;
}

export const PRICING_PLAN_COLUMNS: PricingPlanColumn[] = [
  {
    key: "free",
    name: "Free trial",
    priceLabel: "$0",
    creditsLabel: "1 photo",
    description: "Try the editor on a real car upload—no card required.",
    featured: false,
    isFree: true,
  },
  ...BILLING_PLANS.map((plan) => ({
    key: plan.key,
    name: plan.name,
    priceLabel: `$${plan.price.toFixed(2)}`,
    creditsLabel: `${plan.credits} photos`,
    perEditLabel: formatPerEdit(plan.price, plan.credits),
    description: plan.description,
    featured: plan.featured,
    isFree: false,
  })),
];

function cellForAllPlans(value: string): PricingComparisonCell[] {
  return PRICING_PLAN_COLUMNS.map(() => ({ type: "text", value }));
}

function checkForAllPlans(): PricingComparisonCell[] {
  return PRICING_PLAN_COLUMNS.map(() => ({ type: "check" }));
}

export const PRICING_COMPARISON_GROUPS: PricingComparisonGroup[] = [
  {
    title: "Credits & pricing",
    rows: [
      {
        label: "Included photo credits",
        cells: [
          { type: "text", value: "1" },
          ...BILLING_PLANS.map((plan) => ({ type: "text" as const, value: String(plan.credits) })),
        ],
      },
      {
        label: "One-time price",
        cells: [
          { type: "text", value: "$0" },
          ...BILLING_PLANS.map((plan) => ({
            type: "text" as const,
            value: `$${plan.price.toFixed(2)}`,
          })),
        ],
      },
      {
        label: "Approx. per finished edit",
        cells: [
          { type: "text", value: "—" },
          ...BILLING_PLANS.map((plan) => ({
            type: "text" as const,
            value: formatPerEdit(plan.price, plan.credits),
          })),
        ],
      },
      {
        label: "Subscription or auto-renew",
        cells: cellForAllPlans("No"),
      },
      {
        label: "Credits expire",
        cells: cellForAllPlans("No"),
      },
    ],
  },
  {
    title: "Editor workflow",
    rows: [
      {
        label: "Real car uploads",
        cells: checkForAllPlans(),
      },
      {
        label: "Background cleanup & replacement",
        cells: checkForAllPlans(),
      },
      {
        label: "Lighting enhancement",
        cells: checkForAllPlans(),
      },
      {
        label: "4K export, no watermark",
        cells: checkForAllPlans(),
      },
      {
        label: "Listing-ready download",
        cells: checkForAllPlans(),
      },
    ],
  },
  {
    title: "Best for",
    rows: [
      {
        label: "Typical use",
        cells: [
          { type: "text", value: "Try before you buy" },
          { type: "text", value: "1–2 cars" },
          { type: "text", value: "3–9 cars" },
          { type: "text", value: "10–29 cars" },
          { type: "text", value: "30+ cars" },
        ],
      },
    ],
  },
];

export const PRICING_PAGE_BENEFITS = [
  "Background + lighting",
  "4K export, no watermark",
  "Listing-ready download",
] as const;
