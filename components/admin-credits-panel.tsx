"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SupportCreditsAudit } from "@/lib/support-credits";

type AdminCreditsPanelProps = {
  query: string;
  audit: SupportCreditsAudit | null;
};

type FeedbackState =
  | { type: "success"; message: string }
  | { type: "error"; message: string }
  | null;

export function AdminCreditsPanel({ query, audit }: AdminCreditsPanelProps) {
  const router = useRouter();
  const [delta, setDelta] = useState("0");
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [adjusting, setAdjusting] = useState(false);
  const [replayingSessionId, setReplayingSessionId] = useState<string | null>(null);

  const parsedDelta = useMemo(() => Number.parseInt(delta, 10), [delta]);

  async function handleAdjustCredits() {
    if (!audit) return;
    if (!Number.isInteger(parsedDelta) || parsedDelta === 0) {
      setFeedback({ type: "error", message: "Enter a non-zero whole-number adjustment." });
      return;
    }

    if (!reason.trim()) {
      setFeedback({ type: "error", message: "Add a short reason so the adjustment is auditable." });
      return;
    }

    setAdjusting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/credits/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: audit.user.id,
          delta: parsedDelta,
          reason,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Unable to adjust credits.");
      }

      setFeedback({ type: "success", message: "Credits adjusted successfully." });
      setDelta("0");
      setReason("");
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to adjust credits.",
      });
    } finally {
      setAdjusting(false);
    }
  }

  async function handleReplayClaim(sessionId: string) {
    setReplayingSessionId(sessionId);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/credits/replay-claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      const data = (await response.json()) as { error?: string; result?: { status?: string; reason?: string | null } };

      if (!response.ok) {
        throw new Error(data.error || "Unable to replay this claim.");
      }

      const message =
        data.result?.status === "claimed"
          ? "Pending purchase claimed successfully."
          : data.result?.reason || "Replay finished without applying credits.";
      setFeedback({ type: "success", message });
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to replay this claim.",
      });
    } finally {
      setReplayingSessionId(null);
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Find user</CardTitle>
          <CardDescription>Search by email or Clerk user ID.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action="/admin/credits" method="get" className="flex flex-col gap-3 sm:flex-row">
            <Input name="q" defaultValue={query} placeholder="fesalazar12@gmail.com or user_..." />
            <Button type="submit">Search</Button>
          </form>
        </CardContent>
      </Card>

      {feedback ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-destructive/30 bg-destructive/5 text-destructive"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      {!audit && query ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">No user found for that search.</CardContent>
        </Card>
      ) : null}

      {audit ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>User snapshot</CardTitle>
              <CardDescription>Current account identifiers and balance.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Metric label="Email" value={audit.user.email ?? "No email"} />
              <Metric label="Clerk user" value={audit.user.clerkUserId} />
              <Metric label="Plan" value={audit.user.plan ?? "No plan"} />
              <Metric label="Current balance" value={`${audit.summary.currentBalance} credits`} />
              <Metric label="Fulfilled credits" value={`${audit.summary.fulfilledCredits}`} />
              <Metric label="Used credits" value={`${audit.summary.usedCredits}`} />
              <Metric label="Pending credits" value={`${audit.summary.pendingCredits}`} />
              <Metric label="Manual adjustments" value={`${audit.summary.adjustedCredits}`} />
              <Metric label="Balance with pending" value={`${audit.summary.reconstructedBalanceWithPending}`} />
              <Metric
                label="Referrals"
                value={
                  audit.referrals.code
                    ? `${audit.referrals.invitedCount} invited • ${audit.referrals.convertedCount} converted`
                    : "No referral code yet"
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Referral program</CardTitle>
              <CardDescription>
                Who this user has invited, how many have converted, and blocked attempts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <Metric label="Referral code" value={audit.referrals.code ?? "Not generated yet"} />
                <Metric
                  label="Referral link"
                  value={audit.referrals.link ?? "Buy a plan to generate"}
                />
                <Metric
                  label="Referred by"
                  value={
                    audit.referrals.referredBy
                      ? audit.referrals.referredBy.email ??
                        audit.referrals.referredBy.clerkUserId
                      : "Not referred"
                  }
                />
                <Metric label="Invited" value={`${audit.referrals.invitedCount}`} />
                <Metric label="Converted" value={`${audit.referrals.convertedCount}`} />
                <Metric label="Blocked attempts" value={`${audit.referrals.blockedCount}`} />
                <Metric
                  label="Credits earned"
                  value={`${audit.referrals.creditsEarned} / ${audit.referrals.cap}`}
                />
                <Metric
                  label="Cap remaining"
                  value={`${audit.referrals.creditsRemainingCap}`}
                />
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Invited users</h3>
                {audit.referrals.invited.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                    No one has signed up with this user&apos;s referral link yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {audit.referrals.invited.map((invited) => {
                      const label =
                        invited.planPurchaseCount > 0
                          ? "converted"
                          : invited.creditPackPurchaseCount > 0
                            ? "credit pack only"
                            : "signed up";
                      return (
                        <div
                          key={invited.id}
                          className="rounded-xl border border-border px-4 py-3 text-sm"
                        >
                          <p className="font-medium text-foreground">
                            {invited.email ?? invited.clerkUserId}
                          </p>
                          <p className="text-muted-foreground">
                            {label} • {invited.planPurchaseCount} plan • {invited.creditPackPurchaseCount} credit packs
                          </p>
                          <p className="text-muted-foreground">
                            {new Date(invited.createdAt).toLocaleString()}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Reward log</h3>
                {audit.referrals.rewards.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                    No referral rewards yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {audit.referrals.rewards.map((reward) => (
                      <div
                        key={reward.id}
                        className="rounded-xl border border-border px-4 py-3 text-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium text-foreground">
                            {reward.referredEmail ??
                              reward.referredClerkUserId ??
                              reward.referredUserId}
                          </p>
                          <StatusBadge status={reward.status} />
                        </div>
                        <p className="text-muted-foreground">
                          {reward.creditsGranted} credits
                          {reward.blockReason ? ` • ${reward.blockReason}` : ""}
                          {" • "}
                          {reward.fulfillmentSessionId}
                        </p>
                        <p className="text-muted-foreground">
                          {new Date(reward.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manual adjustment</CardTitle>
              <CardDescription>Add or remove credits with an auditable reason.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-[160px_1fr]">
                <div className="space-y-2">
                  <label htmlFor="credit-adjustment-delta" className="text-sm font-medium text-foreground">
                    Delta
                  </label>
                  <Input
                    id="credit-adjustment-delta"
                    type="number"
                    step={1}
                    value={delta}
                    onChange={(event) => setDelta(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="credit-adjustment-reason" className="text-sm font-medium text-foreground">
                    Reason
                  </label>
                  <Textarea
                    id="credit-adjustment-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Example: Restoring stuck top-up from Stripe session ..."
                  />
                </div>
              </div>
              <Button onClick={() => void handleAdjustCredits()} disabled={adjusting}>
                {adjusting ? "Saving..." : "Apply adjustment"}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending purchases</CardTitle>
              <CardDescription>Replay claim on any purchase that was paid but not fully applied.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {audit.purchaseClaims.filter((purchase) => purchase.paymentStatus === "paid" && purchase.claimStatus !== "claimed").length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                  No pending paid purchases.
                </div>
              ) : (
                audit.purchaseClaims
                  .filter((purchase) => purchase.paymentStatus === "paid" && purchase.claimStatus !== "claimed")
                  .map((purchase) => (
                    <div key={purchase.sessionId} className="rounded-xl border border-border px-4 py-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-1 text-sm">
                          <p className="font-medium text-foreground">{purchase.sessionId}</p>
                          <p className="text-muted-foreground">
                            {purchase.creditsGranted} credits • {purchase.purchaseType} • {purchase.claimStatus}
                          </p>
                          <p className="text-muted-foreground">
                            {purchase.checkoutEmail ?? "No checkout email"}{purchase.claimReviewReason ? ` • ${purchase.claimReviewReason}` : ""}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => void handleReplayClaim(purchase.sessionId)}
                          disabled={replayingSessionId === purchase.sessionId}
                        >
                          {replayingSessionId === purchase.sessionId ? "Replaying..." : "Replay claim"}
                        </Button>
                      </div>
                    </div>
                  ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Purchase records</CardTitle>
              <CardDescription>Latest fulfillments and claim rows for support review.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 xl:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">Fulfillments</h3>
                {audit.fulfillments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                    No fulfillments yet.
                  </div>
                ) : (
                  audit.fulfillments.map((item) => (
                    <div key={item.sessionId} className="rounded-xl border border-border px-4 py-4 text-sm">
                      <p className="font-medium text-foreground">{item.sessionId}</p>
                      <p className="text-muted-foreground">
                        {item.creditsGranted} credits • {item.purchaseType} • {item.planKey ?? item.priceId}
                      </p>
                      <p className="text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">Claim rows</h3>
                {audit.purchaseClaims.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                    No checkout claim rows yet.
                  </div>
                ) : (
                  audit.purchaseClaims.map((item) => (
                    <div key={item.sessionId} className="rounded-xl border border-border px-4 py-4 text-sm">
                      <p className="font-medium text-foreground">{item.sessionId}</p>
                      <p className="text-muted-foreground">
                        {item.creditsGranted} credits • {item.claimStatus} • {item.paymentStatus}
                      </p>
                      <p className="text-muted-foreground">{new Date(item.createdAt).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Manual adjustment history</CardTitle>
              <CardDescription>Recent support changes to this user&apos;s balance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {audit.adjustments.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                  No manual adjustments recorded yet.
                </div>
              ) : (
                audit.adjustments.map((item) => (
                  <div key={item.id} className="rounded-xl border border-border px-4 py-4 text-sm">
                    <p className="font-medium text-foreground">
                      {item.delta > 0 ? "+" : ""}
                      {item.delta} credits
                    </p>
                    <p className="text-muted-foreground">
                      {item.beforeCredits} → {item.afterCredits}
                    </p>
                    <p className="text-muted-foreground">{item.reason}</p>
                    <p className="text-muted-foreground">
                      {item.adminEmail ?? item.adminClerkUserId} • {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm font-medium text-foreground break-all">{value}</p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status:
    | "granted"
    | "voided"
    | "blocked_abuse"
    | "blocked_cap"
    | "blocked_not_first_purchase";
}) {
  const styles: Record<typeof status, string> = {
    granted: "border-emerald-200 bg-emerald-50 text-emerald-700",
    voided: "border-border bg-muted text-muted-foreground",
    blocked_abuse: "border-destructive/30 bg-destructive/5 text-destructive",
    blocked_cap: "border-amber-200 bg-amber-50 text-amber-800",
    blocked_not_first_purchase: "border-amber-200 bg-amber-50 text-amber-800",
  };
  const labels: Record<typeof status, string> = {
    granted: "granted",
    voided: "voided",
    blocked_abuse: "blocked (abuse)",
    blocked_cap: "blocked (cap)",
    blocked_not_first_purchase: "blocked (not first purchase)",
  };
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
