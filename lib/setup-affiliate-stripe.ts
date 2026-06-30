import "server-only";

import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

const REQUIRED_EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "account.updated",
  "charge.refunded",
] as const;

const WEBHOOK_URL_HINTS = ["shoturo.com/api/webhooks/stripe", "/api/webhooks/stripe"];

export type AffiliateStripeSetupResult = {
  connect: { ok: boolean; message: string };
  webhook: {
    action: "created" | "updated" | "unchanged";
    id: string;
    url: string;
    enabled_events: string[];
  } | null;
  errors: string[];
};

function pickWebhook(endpoints: Array<{ id: string; url: string; enabled_events: string[] }>) {
  return (
    endpoints.find((e) => WEBHOOK_URL_HINTS.some((hint) => e.url?.includes(hint))) ??
    endpoints[0] ??
    null
  );
}

function hasAllEvents(enabled: string[]) {
  return REQUIRED_EVENTS.every((event) => enabled.includes(event));
}

export async function runAffiliateStripeSetup(): Promise<AffiliateStripeSetupResult> {
  const stripe = getStripe();
  const errors: string[] = [];
  let connect: AffiliateStripeSetupResult["connect"] = {
    ok: false,
    message: "Not verified",
  };
  let webhook: AffiliateStripeSetupResult["webhook"] = null;

  try {
    const probe = await stripe.accounts.create({
      type: "express",
      country: "US",
      capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
      metadata: { shoturo_probe: "affiliate_connect_setup" },
    });
    await stripe.accounts.del(probe.id);
    connect = { ok: true, message: "Connect Express accounts can be created" };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    connect = {
      ok: false,
      message: `Connect verification failed: ${message}`,
    };
    errors.push(connect.message);
  }

  try {
    const listed = await stripe.webhookEndpoints.list({ limit: 20 });
    const endpoint = pickWebhook(listed.data);

    if (!endpoint) {
      const created = await stripe.webhookEndpoints.create({
        url: "https://shoturo.com/api/webhooks/stripe",
        enabled_events: [...REQUIRED_EVENTS] as Stripe.WebhookEndpointCreateParams["enabled_events"],
        description: "Shoturo production (affiliate-enabled)",
      });
      webhook = {
        action: "created",
        id: created.id,
        url: created.url,
        enabled_events: created.enabled_events,
      };
    } else {
      const current = new Set(endpoint.enabled_events ?? []);
      for (const event of REQUIRED_EVENTS) current.add(event);
      const merged = [...current].sort();

      if (
        hasAllEvents(endpoint.enabled_events ?? []) &&
        merged.length === endpoint.enabled_events.length
      ) {
        webhook = {
          action: "unchanged",
          id: endpoint.id,
          url: endpoint.url,
          enabled_events: endpoint.enabled_events,
        };
      } else {
        const updated = await stripe.webhookEndpoints.update(endpoint.id, {
          enabled_events: merged as Stripe.WebhookEndpointUpdateParams["enabled_events"],
        });
        webhook = {
          action: "updated",
          id: updated.id,
          url: updated.url,
          enabled_events: updated.enabled_events,
        };
      }
    }

    if (webhook && !hasAllEvents(webhook.enabled_events)) {
      errors.push("Webhook is missing required events after update");
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errors.push(`Webhook setup failed: ${message}`);
  }

  return { connect, webhook, errors };
}
