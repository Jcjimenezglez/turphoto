#!/usr/bin/env node
/**
 * Get price ID(s) for a Stripe product.
 * Run: STRIPE_SECRET_KEY=sk_live_xxx PRODUCT_ID=prod_U8vmXVVKz9IJ4y node scripts/get-price-id.mjs
 */

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
const productId = process.env.PRODUCT_ID || "prod_U8vmXVVKz9IJ4y";

if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY");
  process.exit(1);
}

const stripe = new Stripe(secretKey);

async function main() {
  const prices = await stripe.prices.list({
    product: productId,
    active: true,
  });

  if (!prices.data.length) {
    console.error("No prices found for product", productId);
    console.log("Create a price in Stripe Dashboard: Products → this product → Add price");
    process.exit(1);
  }

  const monthly = prices.data.find((p) => p.recurring?.interval === "month");
  const price = monthly || prices.data[0];

  console.log("\n--- Use these in Vercel ---\n");
  console.log(`STRIPE_STARTER_PRICE_ID=${price.id}`);
  console.log(`NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID=${price.id}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
