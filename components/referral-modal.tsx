"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, CopyIcon } from "lucide-react";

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

type ReferralResponse = {
  eligible: boolean;
  code: string | null;
  link: string | null;
  cap: number;
  stats: {
    invited: number;
    converted: number;
    creditsEarned: number;
    creditsRemainingCap: number;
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
    data: ReferralResponse | null;
    loading: boolean;
    error: string | null;
  }>({ data: null, loading: false, error: null });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const task = async () => {
      setState({ data: null, loading: true, error: null });
      setCopied(false);
      try {
        const res = await fetch("/api/referrals/me", { cache: "no-store" });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = (await res.json()) as ReferralResponse;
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

  const atCap = Boolean(data?.eligible && (data.stats.creditsRemainingCap ?? 0) <= 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite friends, earn photos</DialogTitle>
          <DialogDescription>
            Every friend who buys a plan earns you the same number of photos they buy, up to{" "}
            {data?.cap ?? 500} total.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-4">
          {loading && (
            <p className="text-sm text-muted-foreground">Loading your referral link…</p>
          )}

          {error && !loading && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          {!loading && !error && data && !data.eligible && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Buy any plan to unlock your referral link and start earning free photos.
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
                  aria-label="Your referral link"
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  disabled={atCap}
                  aria-label="Copy referral link"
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

              <div
                className={cn(
                  "grid grid-cols-3 gap-2 rounded-lg border bg-muted/30 p-3 text-center"
                )}
              >
                <Stat label="Invited" value={data.stats.invited} />
                <Stat label="Converted" value={data.stats.converted} />
                <Stat label="Photos earned" value={data.stats.creditsEarned} />
              </div>

              {atCap ? (
                <p className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                  You&apos;ve reached the {data.cap}-photo referral cap. Thanks for spreading the
                  word!
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  {data.stats.creditsRemainingCap} photos left until you reach the {data.cap}-photo cap.
                </p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-lg font-semibold tabular-nums">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}
