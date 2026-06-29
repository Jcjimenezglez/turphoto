export const AFFILIATE_COMMISSION_RATE = 0.2;
export const AFFILIATE_HOLD_DAYS = 30;
/** Minimum accumulated approved commission before a Stripe transfer ($25). */
export const AFFILIATE_MIN_PAYOUT_CENTS = 2500;

export function formatAffiliateCents(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function computeCommissionCents(grossAmountCents: number): number {
  return Math.floor(grossAmountCents * AFFILIATE_COMMISSION_RATE);
}

export function affiliateHoldAvailableAt(from: Date = new Date()): Date {
  const available = new Date(from);
  available.setUTCDate(available.getUTCDate() + AFFILIATE_HOLD_DAYS);
  return available;
}
