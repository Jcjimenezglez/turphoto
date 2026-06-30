#!/usr/bin/env node
/**
 * One-time affiliate Stripe setup:
 * - Verify Connect by creating/deleting a probe Express account
 * - Ensure production webhook includes account.updated + charge.refunded
 *
 * Run: vercel env run -e production -- node scripts/setup-affiliate-stripe.mjs
 */

import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
if (!secretKey) {
  console.error("Missing STRIPE_SECRET_KEY");
  process.exit(1);
}

const stripe = new Stripe(secretKey, {
  apiVersion: "2026-02-25.clover",
});

const REQUIRED_EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "account.updated",
  "charge.refunded",
];

const WEBHOOK_URL_HINTS = ["shoturo.com/api/webhooks/stripe", "/api/webhooks/stripe"];

function pickWebhook(endpoints) {
  return (
    endpoints.find((e) => WEBHOOK_URL_HINTS.some((hint) => e.url?.includes(hint))) ??
    endpoints[0] ??
    null
  );
}

function hasAllEvents(enabled) {
  return REQUIRED_EVENTS.every((event) => enabled.includes(event));
}

async function verifyConnect() {
  const probe = await stripe.accounts.create({
    type: "express",
    country: "US",
    capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
    metadata: { shoturo_probe: "affiliate_connect_setup" },
  });

  await stripe.accounts.del(probe.id);
  return { ok: true, message: "Connect Express accounts can be created" };
}

async function updateWebhook() {
  const listed = await stripe.webhookEndpoints.list({ limit: 20 });
  const endpoint = pickWebhook(listed.data);

  if (!endpoint) {
    const created = await stripe.webhookEndpoints.create({
      url: "https://shoturo.com/api/webhooks/stripe",
      enabled_events: REQUIRED_EVENTS,
      description: "Shoturo production (affiliate-enabled)",
    });
    return {
      action: "created",
      id: created.id,
      url: created.url,
      enabled_events: created.enabled_events,
    };
  }

  const current = new Set(endpoint.enabled_events ?? []);
  for (const event of REQUIRED_EVENTS) current.add(event);
  const merged = [...current].sort();

  if (hasAllEvents(endpoint.enabled_events ?? []) && merged.length === endpoint.enabled_events.length) {
    return {
      action: "unchanged",
      id: endpoint.id,
      url: endpoint.url,
      enabled_events: endpoint.enabled_events,
    };
  }

  const updated = await stripe.webhookEndpoints.update(endpoint.id, {
    enabled_events: merged,
  });

  return {
    action: "updated",
    id: updated.id,
    url: updated.url,
    enabled_events: updated.enabled_events,
  };
}

async function main() {
  console.log("Shoturo affiliate Stripe setup\n");

  try {
    const connect = await verifyConnect();
    console.log("Connect:", connect.message);
  } catch (error) {
    console.error(
      "Connect: FAILED — enable Connect in Stripe Dashboard → Settings → Connect",
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  }

  try {
    const webhook = await updateWebhook();
    console.log(`Webhook: ${webhook.action}`);
    console.log(`  id: ${webhook.id}`);
    console.log(`  url: ${webhook.url}`);
    console.log(`  events (${webhook.enabled_events.length}):`, webhook.enabled_events.join(", "));
    if (!hasAllEvents(webhook.enabled_events)) {
      console.error("Webhook: missing required events after update");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Webhook: FAILED", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

main();
