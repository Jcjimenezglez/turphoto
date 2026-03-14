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
  { name: "Casual host", price: 2999, key: "casualHost", credits: 35 },
  { name: "Semi-pro", price: 8999, key: "semiPro", credits: 100 },
  { name: "Fleet", price: 21999, key: "fleet", credits: 250 },
  { name: "Large fleet", price: 49999, key: "largeFleet", credits: 600 },
];

async function main() {
  console.log("Creating Stripe products and prices (one-time)...\n");

  const priceIds = {};

  for (const plan of PLANS) {
    const product = await stripe.products.create({
      name: plan.name,
      description: `Shoturo ${plan.name} - ${plan.credits} image credits`,
    });
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.price,
      currency: "usd",
    });
    priceIds[plan.key] = price.id;
    console.log(`✓ ${plan.name} (${plan.credits} credits): ${product.id} -> ${price.id}`);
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
  console.log(`STRIPE_CASUAL_HOST_PRICE_ID=${priceIds.casualHost}`);
  console.log(`STRIPE_SEMIPRO_PRICE_ID=${priceIds.semiPro}`);
  console.log(`STRIPE_FLEET_PRICE_ID=${priceIds.fleet}`);
  console.log(`STRIPE_LARGE_FLEET_PRICE_ID=${priceIds.largeFleet}`);
  console.log(`NEXT_PUBLIC_STRIPE_CASUAL_HOST_PRICE_ID=${priceIds.casualHost}`);
  console.log(`NEXT_PUBLIC_STRIPE_SEMIPRO_PRICE_ID=${priceIds.semiPro}`);
  console.log(`NEXT_PUBLIC_STRIPE_FLEET_PRICE_ID=${priceIds.fleet}`);
  console.log(`NEXT_PUBLIC_STRIPE_LARGE_FLEET_PRICE_ID=${priceIds.largeFleet}`);

  return { priceIds, webhookSecret: webhook.secret };
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
