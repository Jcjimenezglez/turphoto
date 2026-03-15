#!/usr/bin/env node
/**
 * Create Stripe products for one-time add-ons (25, 50, 100, 150 more photos).
 * Pricing: one-time add-ons for customers who need more edits later.
 * Run: STRIPE_SECRET_KEY=sk_test_xxx node scripts/setup-stripe-credit-packs.mjs
 */

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY. Run: STRIPE_SECRET_KEY=sk_test_xxx node scripts/setup-stripe-credit-packs.mjs");
  process.exit(1);
}

const stripe = new Stripe(secretKey);

const PACKS = [
  { credits: 25, price: 2499 }, // $24.99
  { credits: 50, price: 4499 }, // $44.99
  { credits: 100, price: 8499 }, // $84.99
  { credits: 150, price: 12499 }, // $124.99
];

async function main() {
  const keyPrefix = secretKey.startsWith("sk_live_") ? "LIVE" : "TEST";
  console.log(`Creating Stripe ${keyPrefix} add-on products...\n`);

  for (const pack of PACKS) {
    const product = await stripe.products.create({
      name: `${pack.credits} more photos`,
      description: `Shoturo one-time add-on - ${pack.credits} more edited photos`,
    });
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: pack.price,
      currency: "usd",
    });
    const envKey = `STRIPE_${pack.credits}_CREDITS_PRICE_ID`;
    console.log(`✓ ${pack.credits} more photos ($${(pack.price / 100).toFixed(2)}): ${price.id}`);
    console.log(`  ${envKey}=${price.id}`);
    console.log(`  NEXT_PUBLIC_${envKey}=${price.id}`);
    console.log();
  }

  console.log("--- Add these to .env.local / Vercel ---");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
