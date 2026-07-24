import {
  AFFILIATE_COMMISSION_RATE,
  AFFILIATE_HOLD_DAYS,
  AFFILIATE_MIN_PAYOUT_CENTS,
} from "@/lib/affiliates-shared";
import { BILLING_PLANS } from "@/lib/billing";
import type { FaqAccordionItem } from "@/components/faq-accordion-section";

export const AFFILIATE_COMMISSION_PERCENT = Math.round(AFFILIATE_COMMISSION_RATE * 100);
export const AFFILIATE_MIN_PAYOUT_DOLLARS = AFFILIATE_MIN_PAYOUT_CENTS / 100;

export const AFFILIATE_CALCULATOR_PLANS = BILLING_PLANS.map((plan) => ({
  key: plan.key,
  name: plan.name,
  price: plan.price,
  commission: Math.floor(plan.price * AFFILIATE_COMMISSION_RATE * 100) / 100,
}));

export const AFFILIATE_AUDIENCE_CARDS = [
  {
    title: "Turo hosts",
    description:
      "Hosts with an audience of other car sharers who want cleaner listing photos without hiring a photographer.",
  },
  {
    title: "Car dealers, lots & flippers",
    description:
      "Indie lots, wholesalers, and marketplace sellers who recommend tools that speed up photo prep for inventory.",
  },
  {
    title: "Creators, educators & studios",
    description:
      "YouTubers, bloggers, course creators, and automotive photographers teaching side hustles, Turo, or online car sales.",
  },
] as const;

export const AFFILIATE_STEPS = [
  {
    step: "1",
    title: "Buy a plan",
    description:
      "Purchase any Shoturo plan to unlock your personal affiliate link in your account menu.",
  },
  {
    step: "2",
    title: "Get your link",
    description:
      "Copy your unique tracking link. We attribute referrals for 30 days via a secure cookie.",
  },
  {
    step: "3",
    title: "Share with your audience",
    description:
      "Promote Shoturo in your content, newsletter, community, or DMs to hosts and sellers.",
  },
  {
    step: "4",
    title: "Earn cash commissions",
    description: `Earn ${AFFILIATE_COMMISSION_PERCENT}% when someone you refer buys their first plan. Payouts go to your bank via Stripe Connect.`,
  },
] as const;

export const AFFILIATE_STATS = [
  {
    value: `${AFFILIATE_COMMISSION_PERCENT}%`,
    label: "Commission on first plan purchase",
  },
  {
    value: `$${AFFILIATE_MIN_PAYOUT_DOLLARS}`,
    label: "Minimum payout balance",
  },
  {
    value: `${AFFILIATE_HOLD_DAYS} days`,
    label: "Hold before payout (refund protection)",
  },
  {
    value: "Free",
    label: "No cost to join",
  },
] as const;

export const AFFILIATE_FAQ_ITEMS: FaqAccordionItem[] = [
  {
    question: "How does the Shoturo affiliate program work?",
    answer: `Share your link with hosts or sellers. When they sign up and complete their first plan purchase, you earn ${AFFILIATE_COMMISSION_PERCENT}% of what they paid. Commissions apply to that first plan purchase only.`,
  },
  {
    question: "How much can I earn per referral?",
    answer: `Commission is ${AFFILIATE_COMMISSION_PERCENT}% of the referred customer's first plan purchase. On the Casual host plan ($29.99), that's about $6 per referral. Higher plans pay more because the purchase amount is larger.`,
  },
  {
    question: "When and how do I get paid?",
    answer: `After a ${AFFILIATE_HOLD_DAYS}-day hold, approved commissions are paid via Stripe Connect transfer when your balance reaches at least $${AFFILIATE_MIN_PAYOUT_DOLLARS}. Complete payout setup in your Shoturo account.`,
  },
  {
    question: "Is there a cost to join?",
    answer:
      "No. You need an active Shoturo plan to generate a link, but there is no separate affiliate fee.",
  },
  {
    question: "Does my referral get a discount?",
    answer:
      "No. The program pays you cash; referred customers pay standard plan pricing.",
  },
  {
    question: "Who is eligible?",
    answer:
      "Customers who have purchased a Shoturo plan can participate. Credit-pack-only purchases do not unlock the affiliate link.",
  },
];
