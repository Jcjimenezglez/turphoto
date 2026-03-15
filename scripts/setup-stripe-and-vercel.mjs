#!/usr/bin/env node
/**
 * 1. Create Stripe products/prices (photo packages + add-ons)
 * 2. Add env vars to Vercel production
 *
 * Run with Vercel env (recommended):
 *   vercel env run -e production -- node scripts/setup-stripe-and-vercel.mjs
 *
 * Or with key explicitly:
 *   STRIPE_SECRET_KEY=sk_live_xxx node scripts/setup-stripe-and-vercel.mjs
 */

import Stripe from "stripe";
import { execSync } from "child_process";

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey?.trim()) {
  console.error("Missing STRIPE_SECRET_KEY. Run: STRIPE_SECRET_KEY=sk_xxx node scripts/setup-stripe-and-vercel.mjs");
  process.exit(1);
}

const isLive = secretKey.startsWith("sk_live_");

const PLANS = [
  { name: "Casual host", price: 2999, key: "CASUAL_HOST", credits: 35 },
  { name: "Semi-pro", price: 8999, key: "SEMIPRO", credits: 100 },
  { name: "Fleet", price: 21999, key: "FLEET", credits: 250 },
  { name: "Large fleet", price: 49999, key: "LARGE_FLEET", credits: 600 },
];

const CREDIT_PACKS = [
  { credits: 25, price: 2499, key: "25_CREDITS" },
  { credits: 50, price: 4499, key: "50_CREDITS" },
  { credits: 100, price: 8499, key: "100_CREDITS" },
  { credits: 150, price: 12499, key: "150_CREDITS" },
];

const stripe = new Stripe(secretKey);

async function main() {
  const mode = isLive ? "LIVE" : "TEST";
  console.log(`\nCreating Stripe ${mode} products and prices...\n`);

  const envVars = [];

  // Plans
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
    const varName = `STRIPE_${plan.key}_PRICE_ID`;
    envVars.push({ name: varName, value: price.id });
    envVars.push({ name: `NEXT_PUBLIC_${varName}`, value: price.id });
    console.log(`✓ ${plan.name} (${plan.credits} photos): ${price.id}`);
  }

  // Add-ons
  for (const pack of CREDIT_PACKS) {
    const product = await stripe.products.create({
      name: `${pack.credits} more photos`,
      description: `Shoturo one-time add-on - ${pack.credits} more edited photos`,
    });
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: pack.price,
      currency: "usd",
    });
    const varName = `STRIPE_${pack.key}_PRICE_ID`;
    envVars.push({ name: varName, value: price.id });
    envVars.push({ name: `NEXT_PUBLIC_${varName}`, value: price.id });
    console.log(`✓ ${pack.credits} more photos ($${(pack.price / 100).toFixed(2)}): ${price.id}`);
  }

  console.log("\n--- Adding to Vercel Production ---\n");

  for (const { name, value } of envVars) {
    try {
      execSync(`echo "${value}" | vercel env add ${name} production -y --force`, {
        stdio: "inherit",
        encoding: "utf8",
        shell: true,
      });
      console.log(`✓ ${name}`);
    } catch (err) {
      console.error(`Failed ${name}: ${err.message}`);
      console.log(`  Run: echo "${value}" | vercel env add ${name} production -y --force`);
    }
  }

  console.log("\nDone. Redeploy for changes to take effect.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
