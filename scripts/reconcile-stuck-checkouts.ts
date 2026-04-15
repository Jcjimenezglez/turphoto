#!/usr/bin/env tsx

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import {
  getCheckoutPurchaseRecord,
  listPaidUnclaimedCheckoutPurchases,
  reconcilePendingCheckoutPurchases,
} from "@/lib/checkout-fulfillment";

function getFlagValue(args: string[], flag: string) {
  const index = args.indexOf(flag);
  if (index === -1) return null;
  return args[index + 1] ?? null;
}

function hasFlag(args: string[], flag: string) {
  return args.includes(flag);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = hasFlag(args, "--dry-run");
  const sessionId = getFlagValue(args, "--session");
  const limitValue = getFlagValue(args, "--limit");
  const limit = limitValue ? Number.parseInt(limitValue, 10) : 50;

  if (sessionId) {
    const record = await getCheckoutPurchaseRecord(sessionId);

    if (dryRun) {
      console.log(
        JSON.stringify(
          {
            mode: "single",
            sessionId: record.sessionId,
            purchaseType: record.purchaseType,
            checkoutEmail: record.checkoutEmail,
            initiatedClerkUserId: record.initiatedClerkUserId,
            creditsGranted: record.creditsGranted,
            claimStatus: record.claimStatus,
          },
          null,
          2
        )
      );
      return;
    }

    const [result] = await reconcilePendingCheckoutPurchases({ sessionIds: [sessionId] });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const records = await listPaidUnclaimedCheckoutPurchases(Number.isInteger(limit) ? limit : 50);

  if (dryRun) {
    console.log(
      JSON.stringify(
        records.map((record) => ({
          sessionId: record.sessionId,
          purchaseType: record.purchaseType,
          checkoutEmail: record.checkoutEmail,
          initiatedClerkUserId: record.initiatedClerkUserId,
          creditsGranted: record.creditsGranted,
          claimStatus: record.claimStatus,
        })),
        null,
        2
      )
    );
    return;
  }

  const results = await reconcilePendingCheckoutPurchases({ limit: Number.isInteger(limit) ? limit : 50 });
  const summary = results.reduce(
    (acc, result) => {
      acc[result.status] = (acc[result.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  console.log(
    JSON.stringify(
      {
        processed: results.length,
        summary,
        results,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
