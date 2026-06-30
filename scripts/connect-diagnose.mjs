#!/usr/bin/env node
/**
 * Diagnose Stripe Connect Express setup for Shoturo affiliates.
 * Run: STRIPE_SECRET_KEY=sk_live_... node scripts/connect-diagnose.mjs
 */

import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY?.trim();
if (!key) {
  console.error("Set STRIPE_SECRET_KEY (from Stripe Dashboard → Developers → API keys)");
  process.exit(1);
}

const stripe = new Stripe(key, { apiVersion: "2026-02-25.clover" });

async function main() {
  const accounts = await stripe.accounts.list({ limit: 20 });
  console.log(`\nConnected accounts: ${accounts.data.length}`);
  for (const acct of accounts.data) {
    console.log(`  - ${acct.id} | type=${acct.type} | email=${acct.email ?? "—"}`);
    console.log(`    transfers=${acct.capabilities?.transfers ?? "n/a"} | details_submitted=${acct.details_submitted}`);
    if (acct.requirements?.past_due?.length) {
      console.log(`    past_due (${acct.requirements.past_due.length}): ${acct.requirements.past_due.slice(0, 3).join(", ")}...`);
    }
  }

  console.log("\nProbing Express account creation (transfers only)...");
  let probeId = null;
  try {
    const probe = await stripe.accounts.create({
      type: "express",
      country: "US",
      capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
      metadata: { shoturo_probe: "connect_diagnose" },
    });
    probeId = probe.id;
    console.log(`  OK: created ${probe.id} (type=${probe.type})`);

    const link = await stripe.accountLinks.create({
      account: probe.id,
      refresh_url: "https://shoturo.com/affiliate/connect/refresh",
      return_url: "https://shoturo.com/affiliate/connect/return",
      type: "account_onboarding",
    });
    console.log(`  OK: onboarding link created (expires soon)`);
    console.log(`  ${link.url}`);
  } catch (err) {
    console.error(`  FAILED: ${err.message}`);
    if (err.code) console.error(`  code: ${err.code}`);
  } finally {
    if (probeId) {
      await stripe.accounts.del(probeId);
      console.log(`  Cleaned up probe ${probeId}`);
    }
  }

  const wrong = accounts.data.filter((a) => a.type !== "express");
  if (wrong.length) {
    console.log("\n⚠ Accounts that are NOT express (delete from Dashboard → Connect):");
    for (const a of wrong) {
      console.log(`  - ${a.id} (${a.type}, ${a.email ?? "no email"})`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
