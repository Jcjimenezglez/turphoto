#!/usr/bin/env node
/**
 * One-time script to create Stripe products, prices, and webhook.
 * Run: STRIPE_SECRET_KEY=sk_xxx node scripts/setup-stripe.mjs
 */

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY. Run: STRIPE_SECRET_KEY=sk_xxx node scripts/setup-stripe.mjs");
  process.exit(1);
}

const stripe = new Stripe(secretKey);

const PLANS = [
  { name: "Starter", price: 3900, key: "starter" }, // $39
  { name: "Pro", price: 9900, key: "growth" },      // $99
  { name: "Agency", price: 29900, key: "influencer" }, // $299
];

async function main() {
  console.log("Creating Stripe products and prices...\n");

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
    console.log(`✓ ${plan.name}: ${product.id} -> ${price.id}`);
  }

  console.log("\nCreating webhook endpoint...");
  const webhook = await stripe.webhookEndpoints.create({
    url: "https://shoturo.com/api/webhooks/stripe",
    description: "Shoturo production webhook",
    enabled_events: [
      "checkout.session.completed",
      "customer.subscription.created",
      "customer.subscription.updated",
      "customer.subscription.deleted",
    ],
  });
  console.log(`✓ Webhook created: ${webhook.id}`);
  console.log(`  Signing secret: ${webhook.secret.substring(0, 12)}...`);

  console.log("\n--- Add these to Vercel (production) ---\n");
  console.log("STRIPE_SECRET_KEY=<your-secret-key>");
  console.log("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<your-publishable-key>");
  console.log(`STRIPE_WEBHOOK_SECRET=${webhook.secret}`);
  console.log(`STRIPE_STARTER_PRICE_ID=${priceIds.starter}`);
  console.log(`STRIPE_GROWTH_PRICE_ID=${priceIds.growth}`);
  console.log(`STRIPE_INFLUENCER_PRICE_ID=${priceIds.influencer}`);
  console.log(`NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID=${priceIds.starter}`);
  console.log(`NEXT_PUBLIC_STRIPE_GROWTH_PRICE_ID=${priceIds.growth}`);
  console.log(`NEXT_PUBLIC_STRIPE_INFLUENCER_PRICE_ID=${priceIds.influencer}`);

  return { priceIds, webhookSecret: webhook.secret };
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
