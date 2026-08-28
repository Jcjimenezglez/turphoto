import { BILLING_PLANS, type BillingPlanKey } from "@/lib/billing";

export type GarageQuota = {
  planKey: BillingPlanKey;
  planName: string;
  maxCars: number;
  maxPhotos: number;
};

const FALLBACK_PLAN = BILLING_PLANS[0]!;

/** Car folders stay generous; photo cap follows the paid plan's credit pack. */
const MAX_CARS_BY_PLAN: Record<BillingPlanKey, number> = {
  casualHost: 50,
  semiPro: 50,
  fleet: 50,
  largeFleet: 50,
};

export function garageQuotaForPlan(plan: string | null | undefined): GarageQuota {
  const matched =
    BILLING_PLANS.find((item) => item.key === plan) ??
    BILLING_PLANS.find((item) => item.name.toLowerCase() === String(plan ?? "").trim().toLowerCase()) ??
    FALLBACK_PLAN;

  return {
    planKey: matched.key,
    planName: matched.name,
    maxCars: MAX_CARS_BY_PLAN[matched.key] ?? 50,
    maxPhotos: matched.credits,
  };
}

export function formatGarageQuotaLine(options: {
  carCount: number;
  photoCount: number;
  maxPhotos: number;
  planName: string;
}) {
  const carLabel = options.carCount === 1 ? "car" : "cars";
  return `${options.carCount} ${carLabel} \u2022 ${options.photoCount} of ${options.maxPhotos} photos \u2022 ${options.planName}`;
}

export function garagePhotoQuotaError(quota: GarageQuota) {
  return `Garage can keep up to ${quota.maxPhotos} photos on ${quota.planName}.`;
}

export function garageCarQuotaError(quota: GarageQuota) {
  return `Garage can hold up to ${quota.maxCars} cars on ${quota.planName}.`;
}
