"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

const STATUS_RETRY_DELAYS_MS = [0, 1500, 2500, 4000];
const CLAIM_HINT_AFTER_MS = 8000;

type PurchaseStatusResponse = {
  sessionId: string;
  checkoutEmail: string | null;
  purchaseType: "plan" | "credit_pack";
  planKey: string | null;
  creditsGranted: number;
  claimStatus: "unclaimed" | "claimed" | "needs_review";
  claimReviewReason: string | null;
  isClaimedByCurrentUser: boolean;
  error?: string;
  code?: string;
  retryable?: boolean;
  retryAfterMs?: number | null;
};

type ClaimResponse =
  | {
      status: "claimed";
      sessionId: string;
      checkoutEmail: string | null;
      accountEmail: string | null;
      redirectUrl: string;
    }
  | {
      status: "needs_review";
      sessionId: string;
      checkoutEmail: string | null;
      accountEmail: string | null;
      reason: string;
    }
  | {
      status: "already_claimed";
      sessionId: string;
      checkoutEmail: string | null;
      claimedEmail: string | null;
    };

type CheckoutSuccessState =
  | {
      status: "loading";
      attempt: number;
      totalAttempts: number;
      message: string;
    }
  | {
      status: "awaiting_auth";
      purchase: PurchaseStatusResponse;
    }
  | {
      status: "claiming";
      purchase: PurchaseStatusResponse;
      message: string;
    }
  | {
      status: "claimed";
      purchase: PurchaseStatusResponse;
      accountEmail: string | null;
      redirectUrl: string;
    }
  | {
      status: "needs_review";
      purchase: PurchaseStatusResponse;
      accountEmail: string | null;
      reason: string;
    }
  | {
      status: "already_claimed";
      purchase: PurchaseStatusResponse;
      claimedEmail: string | null;
    }
  | {
      status: "error";
      message: string;
    };

export function CheckoutSuccessClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const clerk = useClerk();
  const { isLoaded, isSignedIn } = useAuth();
  const signInHref = useMemo(
    () => (sessionId ? `/sign-in?checkout_session_id=${encodeURIComponent(sessionId)}` : "/sign-in"),
    [sessionId]
  );
  const signUpHref = useMemo(
    () => (sessionId ? `/sign-up?checkout_session_id=${encodeURIComponent(sessionId)}` : "/sign-up"),
    [sessionId]
  );
  const [requestNonce, setRequestNonce] = useState(0);
  const claimAttemptedRef = useRef<string | null>(null);
  const [claimingStartedAt, setClaimingStartedAt] = useState<number | null>(null);
  const [claimingElapsedMs, setClaimingElapsedMs] = useState(0);
  const [state, setState] = useState<CheckoutSuccessState>(() =>
    sessionId
      ? {
          status: "loading",
          attempt: 1,
          totalAttempts: STATUS_RETRY_DELAYS_MS.length,
          message: "Confirming your purchase details.",
        }
      : { status: "error", message: "Missing checkout session. Please contact support." }
  );

  useEffect(() => {
    if (!sessionId) return;

    const purchase = "purchase" in state ? state.purchase : null;
    console.info("[checkout-success-client]", {
      sessionId,
      state: state.status,
      isLoaded,
      isSignedIn,
      claimStatus: purchase?.claimStatus ?? null,
      isClaimedByCurrentUser: purchase?.isClaimedByCurrentUser ?? null,
      purchaseType: purchase?.purchaseType ?? null,
      planKey: purchase?.planKey ?? null,
    });
  }, [isLoaded, isSignedIn, sessionId, state]);

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;
    claimAttemptedRef.current = null;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timeoutId = window.setTimeout(resolve, ms);
        if (cancelled) {
          window.clearTimeout(timeoutId);
          resolve();
        }
      });

    const loadPurchaseStatus = async () => {
      let nextDelayMs = 0;

      for (let attempt = 0; attempt < STATUS_RETRY_DELAYS_MS.length; attempt += 1) {
        if (attempt > 0) {
          await wait(nextDelayMs);
          if (cancelled) return;
        }

        setState({
          status: "loading",
          attempt: attempt + 1,
          totalAttempts: STATUS_RETRY_DELAYS_MS.length,
          message:
            attempt === 0
              ? "Confirming your purchase details."
              : "Still preparing your purchase. Please keep this page open.",
        });

        try {
          const res = await fetch(`/api/checkout/purchase-status?session_id=${encodeURIComponent(sessionId)}`, {
            cache: "no-store",
          });
          const data = (await res.json()) as PurchaseStatusResponse;

          if (res.ok) {
            if (!cancelled) {
              setState({ status: "awaiting_auth", purchase: data });
            }
            return;
          }

          const message = data.error || "We couldn't prepare your access link yet.";
          const retryable = Boolean(data.retryable);

          if (!retryable || attempt === STATUS_RETRY_DELAYS_MS.length - 1) {
            if (!cancelled) {
              setState({ status: "error", message });
            }
            return;
          }

          nextDelayMs = Number(data.retryAfterMs) || STATUS_RETRY_DELAYS_MS[attempt + 1] || 4000;
        } catch (error: unknown) {
          if (attempt === STATUS_RETRY_DELAYS_MS.length - 1) {
            if (!cancelled) {
              setState({
                status: "error",
                message:
                  error instanceof Error
                    ? error.message
                    : "We couldn't load your purchase status.",
              });
            }
            return;
          }

          nextDelayMs = STATUS_RETRY_DELAYS_MS[attempt + 1] || 4000;
        }
      }
    };

    void loadPurchaseStatus();

    return () => {
      cancelled = true;
    };
  }, [requestNonce, sessionId]);

  useEffect(() => {
    if (state.status !== "claiming") {
      setClaimingStartedAt(null);
      setClaimingElapsedMs(0);
      return;
    }

    const startedAt = Date.now();
    setClaimingStartedAt(startedAt);
    setClaimingElapsedMs(0);

    const intervalId = window.setInterval(() => {
      setClaimingElapsedMs(Date.now() - startedAt);
    }, 500);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [state.status]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    if (state.status !== "awaiting_auth") return;
    if (state.purchase.isClaimedByCurrentUser) {
      router.replace("/home");
      return;
    }
    if (claimAttemptedRef.current === sessionId) return;

    claimAttemptedRef.current = sessionId;
    setState({
      status: "claiming",
      purchase: state.purchase,
      message: "Linking this purchase to your account.",
    });

    let cancelled = false;

    const claimPurchase = async () => {
      try {
        const res = await fetch("/api/checkout/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });
        const data = (await res.json()) as ClaimResponse & { error?: string };

        if (!res.ok) {
          throw new Error(data.error || "We couldn't claim your purchase automatically.");
        }

        if (cancelled) return;

        if (data.status === "claimed") {
          console.info("[checkout-success-client]", {
            sessionId,
            event: "claim_succeeded",
            redirectUrl: data.redirectUrl,
            accountEmail: data.accountEmail,
          });
          setState({
            status: "claimed",
            purchase: state.purchase,
            accountEmail: data.accountEmail,
            redirectUrl: data.redirectUrl,
          });
          router.replace(data.redirectUrl);
          return;
        }

        if (data.status === "needs_review") {
          console.warn("[checkout-success-client]", {
            sessionId,
            event: "claim_needs_review",
            reason: data.reason,
            accountEmail: data.accountEmail,
          });
          setState({
            status: "needs_review",
            purchase: state.purchase,
            accountEmail: data.accountEmail,
            reason: data.reason,
          });
          return;
        }

        console.warn("[checkout-success-client]", {
          sessionId,
          event: "claim_already_claimed",
          claimedEmail: data.claimedEmail,
        });
        setState({
          status: "already_claimed",
          purchase: state.purchase,
          claimedEmail: data.claimedEmail,
        });
      } catch (error) {
        console.error("[checkout-success-client]", {
          sessionId,
          event: "claim_failed",
          error: error instanceof Error ? error.message : String(error),
        });
        if (!cancelled) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We couldn't claim your purchase automatically.",
          });
        }
      }
    };

    void claimPurchase();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, router, sessionId, state]);

  const showingClaimingHint =
    state.status === "claiming" && (claimingStartedAt !== null || claimingElapsedMs >= CLAIM_HINT_AFTER_MS);
  const showingExtendedClaimingHint =
    state.status === "claiming" && claimingElapsedMs >= CLAIM_HINT_AFTER_MS;

  return (
    <main className="min-h-[calc(100vh-4rem)] px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm md:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
          {state.status === "loading" || state.status === "claiming" ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <CheckCircle2 className="h-7 w-7" />
          )}
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Payment received
        </h1>
        <p className="mt-4 text-base text-muted-foreground md:text-lg">
          Your purchase is confirmed. Claim it with the account you want to use in Shoturo.
        </p>

        {"purchase" in state && state.purchase.checkoutEmail ? (
          <>
            <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4 text-left">
              <div className="flex items-center gap-3 text-sm text-foreground">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{state.purchase.checkoutEmail}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                This is the checkout email we recorded for this purchase.
              </p>
            </div>
          </>
        ) : null}

        {state.status === "loading" ? (
          <p className="mt-8 text-sm text-muted-foreground">
            {state.message} Attempt {state.attempt} of {state.totalAttempts}.
          </p>
        ) : null}

        {state.status === "awaiting_auth" && !isSignedIn ? (
          <div className="mt-8 space-y-4">
            <p className="text-sm text-muted-foreground">
              Sign in or create your account to claim this purchase and continue to your dashboard.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={signUpHref}
                className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-8`}
              >
                Create account
              </Link>
              <Link
                href={signInHref}
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[52px] px-8`}
              >
                Log in
              </Link>
            </div>
          </div>
        ) : null}

        {state.status === "claiming" ? (
          <div className="mt-8 space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4 text-left">
              <p className="text-sm font-medium text-foreground">{state.message}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                This usually takes a few seconds. You can stay on this page while we finish linking your purchase.
              </p>
              {showingClaimingHint ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  If you already logged in and this still looks stuck, try refreshing the claim or sign in again with the same email used for checkout.
                </p>
              ) : null}
            </div>
            {showingExtendedClaimingHint ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={() => setRequestNonce((current) => current + 1)}
                  className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}
                >
                  Refresh claim
                </button>
                <Link
                  href={signInHref}
                  className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-6`}
                >
                  Log in again
                </Link>
              </div>
            ) : null}
            <p className="text-xs text-muted-foreground">
              Purchase reference: <span className="font-mono">{sessionId}</span>
            </p>
          </div>
        ) : null}

        {state.status === "claimed" ? (
          <div className="mt-8 space-y-4">
            <p className="text-sm text-muted-foreground">
              Purchase claimed{state.accountEmail ? ` for ${state.accountEmail}` : ""}. Taking you to the tool.
            </p>
            <Link href={state.redirectUrl} className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-8`}>
              Go to Home
            </Link>
          </div>
        ) : null}

        {state.status === "needs_review" ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p className="font-medium">We found a different account than the one used at checkout.</p>
            <p className="mt-2">{state.reason}</p>
            <p className="mt-2">
              Try signing in with the purchase email. If that is not possible, contact support and include your purchase reference:
              <span className="ml-1 font-mono">{sessionId}</span>
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => void clerk.signOut({ redirectUrl: signInHref })}
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}
              >
                Use another account
              </button>
              <Link href={signInHref} className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-6`}>
                Log in again
              </Link>
            </div>
          </div>
        ) : null}

        {state.status === "already_claimed" ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p className="font-medium">This purchase has already been claimed.</p>
            <p className="mt-2">
              {state.claimedEmail
                ? `It is already linked to ${state.claimedEmail}.`
                : "It is already linked to another account."}
            </p>
            <p className="mt-2">
              If this was your purchase, contact support and include your purchase reference:
              <span className="ml-1 font-mono">{sessionId}</span>
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Link href={signInHref} className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}>
                Log in
              </Link>
              <button
                type="button"
                onClick={() => setRequestNonce((current) => current + 1)}
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-6`}
              >
                Refresh status
              </button>
            </div>
          </div>
        ) : null}

        {state.status === "error" ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p className="font-medium">We received your payment, but we couldn&apos;t finish the claim flow automatically.</p>
            <p className="mt-2">{state.message}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setRequestNonce((current) => current + 1)}
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}
              >
                Try again
              </button>
              <Link href={signInHref} className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-6`}>
                Log in
              </Link>
            </div>
            <p className="mt-3 text-xs text-amber-900/80">
              If needed, contact support and include your purchase reference: <span className="font-mono">{sessionId}</span>
            </p>
          </div>
        ) : null}
      </div>
    </main>
  );
}
