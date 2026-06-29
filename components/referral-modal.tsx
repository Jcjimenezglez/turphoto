"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, CopyIcon, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatAffiliateCents } from "@/lib/affiliates-shared";

type AffiliateResponse = {
  eligible: boolean;
  code: string | null;
  link: string | null;
  commissionRate: number;
  holdDays: number;
  minPayoutCents: number;
  minPayoutLabel: string;
  connect: {
    hasConnectAccount: boolean;
    onboardingComplete: boolean;
  };
  stats: {
    invited: number;
    converted: number;
    earningsTotalCents: number;
    earningsPendingCents: number;
    earningsPaidCents: number;
    earningsPayableCents: number;
  };
};

export function ReferralModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const router = useRouter();
  const [state, setState] = useState<{
    data: AffiliateResponse | null;
    loading: boolean;
    error: string | null;
  }>({ data: null, loading: false, error: null });
  const [copied, setCopied] = useState(false);
  const [connectLoading, setConnectLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const task = async () => {
      setState({ data: null, loading: true, error: null });
      setCopied(false);
      try {
        const res = await fetch("/api/affiliates/me", { cache: "no-store" });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = (await res.json()) as AffiliateResponse;
        if (!cancelled) setState({ data: json, loading: false, error: null });
      } catch (err) {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: err instanceof Error ? err.message : "Failed to load",
          });
        }
      }
    };
    void task();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const { data, loading, error } = state;
  const commissionPercent = Math.round((data?.commissionRate ?? 0.2) * 100);

  const handleCopy = async () => {
    if (!data?.link) return;
    try {
      await navigator.clipboard.writeText(data.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setState((prev) => ({
        ...prev,
        error: "Could not copy to clipboard. Please copy manually.",
      }));
    }
  };

  const handleConnectOnboard = async () => {
    setConnectLoading(true);
    try {
      const res = await fetch("/api/affiliates/connect/onboard", { method: "POST" });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error ?? "Failed to start payout setup");
      }
      window.location.href = json.url;
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "Failed to start payout setup",
      }));
      setConnectLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Affiliate program</DialogTitle>
          <DialogDescription>
            Earn {commissionPercent}% cash when someone you refer buys their first plan. Payouts go
            to your bank via Stripe after a {data?.holdDays ?? 30}-day hold.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-4">
          {loading && (
            <p className="text-sm text-muted-foreground">Loading your affiliate link…</p>
          )}

          {error && !loading && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          {!loading && !error && data && !data.eligible && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Buy any plan to unlock your affiliate link and start earning cash commissions.
              </p>
              <Button
                onClick={() => {
                  onOpenChange(false);
                  router.push("/pricing");
                }}
              >
                See plans
              </Button>
            </div>
          )}

          {!loading && !error && data?.eligible && data.link && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={data.link}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Your affiliate link"
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  aria-label="Copy affiliate link"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="h-4 w-4" aria-hidden />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="h-4 w-4" aria-hidden />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>

              {!data.connect.onboardingComplete && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
                  <p className="text-sm text-foreground">
                    Connect your bank account to receive payouts.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleConnectOnboard}
                    disabled={connectLoading}
                  >
                    {connectLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                        <span>Opening Stripe…</span>
                      </>
                    ) : (
                      "Set up payouts"
                    )}
                  </Button>
                </div>
              )}

              <div
                className={cn(
                  "grid grid-cols-2 gap-2 rounded-lg border bg-muted/30 p-3 text-center sm:grid-cols-4"
                )}
              >
                <Stat label="Invited" value={String(data.stats.invited)} />
                <Stat label="Converted" value={String(data.stats.converted)} />
                <Stat
                  label="Pending"
                  value={formatAffiliateCents(data.stats.earningsPendingCents)}
                />
                <Stat label="Paid" value={formatAffiliateCents(data.stats.earningsPaidCents)} />
              </div>

              <p className="text-xs text-muted-foreground">
                Minimum payout {data.minPayoutLabel}. Commissions are verified when your referral
                completes their first plan purchase.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}
