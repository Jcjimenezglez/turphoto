#!/usr/bin/env node
/**
 * Create Stripe products and prices in LIVE mode only (no webhook).
 * Run: STRIPE_SECRET_KEY=sk_live_xxx node scripts/setup-stripe-live-products.mjs
 */

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY. Run: STRIPE_SECRET_KEY=sk_live_xxx node scripts/setup-stripe-live-products.mjs");
  process.exit(1);
}

if (!secretKey.startsWith("sk_live_")) {
  console.error("Use a LIVE key (sk_live_...) to create live products.");
  process.exit(1);
}

const stripe = new Stripe(secretKey);

const PLANS = [
  { name: "Starter", price: 3900, key: "starter" },
  { name: "Pro", price: 9900, key: "growth" },
  { name: "Agency", price: 29900, key: "influencer" },
];

async function main() {
  console.log("Creating Stripe LIVE products and prices...\n");

  const priceIds = {};

  for (const plan of PLANS) {
    const product = await stripe.products.create({
      name: plan.name,
      description: `Shoturo ${plan.name} plan - monthly subscription`,
    });
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.price,
      currency: "usd",
      recurring: { interval: "month" },
    });
    priceIds[plan.key] = price.id;
    console.log(`✓ ${plan.name}: ${price.id}`);
  }

  console.log("\n--- Update these in Vercel (Live) ---\n");
  console.log(`STRIPE_STARTER_PRICE_ID=${priceIds.starter}`);
  console.log(`STRIPE_GROWTH_PRICE_ID=${priceIds.growth}`);
  console.log(`STRIPE_INFLUENCER_PRICE_ID=${priceIds.influencer}`);
  console.log(`NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID=${priceIds.starter}`);
  console.log(`NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID=${priceIds.growth}`);
  console.log(`NEXT_PUBLIC_STRIPE_INFLUENCER_PRICE_ID=${priceIds.influencer}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
