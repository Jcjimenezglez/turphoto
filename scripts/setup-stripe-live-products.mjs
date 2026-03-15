#!/usr/bin/env node
/**
 * Create Stripe products and prices in LIVE mode only (one-time photo packages).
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
  { name: "Casual host", price: 2999, key: "casualHost", credits: 35 },
  { name: "Semi-pro", price: 8999, key: "semiPro", credits: 100 },
  { name: "Fleet", price: 21999, key: "fleet", credits: 250 },
  { name: "Large fleet", price: 49999, key: "largeFleet", credits: 600 },
];

async function main() {
  console.log("Creating Stripe LIVE photo packages (one-time)...\n");

  const priceIds = {};

  for (const plan of PLANS) {
    const product = await stripe.products.create({
      name: plan.name,
      description: `Shoturo one-time photo package - ${plan.credits} edited photos`,
    });
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.price,
      currency: "usd",
    });
    priceIds[plan.key] = price.id;
    console.log(`✓ ${plan.name} (${plan.credits} photos): ${price.id}`);
  }

  console.log("\n--- Update these in Vercel (Live) ---\n");
  console.log(`STRIPE_CASUAL_HOST_PRICE_ID=${priceIds.casualHost}`);
  console.log(`STRIPE_SEMIPRO_PRICE_ID=${priceIds.semiPro}`);
  console.log(`STRIPE_FLEET_PRICE_ID=${priceIds.fleet}`);
  console.log(`STRIPE_LARGE_FLEET_PRICE_ID=${priceIds.largeFleet}`);
  console.log(`NEXT_PUBLIC_STRIPE_CASUAL_HOST_PRICE_ID=${priceIds.casualHost}`);
  console.log(`NEXT_PUBLIC_STRIPE_SEMIPRO_PRICE_ID=${priceIds.semiPro}`);
  console.log(`NEXT_PUBLIC_STRIPE_FLEET_PRICE_ID=${priceIds.fleet}`);
  console.log(`NEXT_PUBLIC_STRIPE_LARGE_FLEET_PRICE_ID=${priceIds.largeFleet}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
