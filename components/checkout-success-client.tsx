"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

const ACCESS_RETRY_DELAYS_MS = [0, 1500, 2500, 4000, 6000];
const LOGIN_FALLBACK_HREF = "/sign-in?reason=access-link";

type AccessLinkResponse = {
  email?: string;
  accessUrl?: string;
  error?: string;
  code?: string;
  retryable?: boolean;
  retryAfterMs?: number | null;
};

type AccessState =
  | { status: "loading"; attempt: number; totalAttempts: number; message: string }
  | { status: "ready"; email: string; accessUrl: string }
  | { status: "error"; message: string; loginHref: string };

export function CheckoutSuccessClient({ sessionId }: { sessionId: string }) {
  const [requestNonce, setRequestNonce] = useState(0);
  const [state, setState] = useState<AccessState>(() =>
    sessionId
      ? {
          status: "loading",
          attempt: 1,
          totalAttempts: ACCESS_RETRY_DELAYS_MS.length,
          message: "Finalizing your access. This usually takes a few seconds.",
        }
      : {
          status: "error",
          message: "Missing checkout session. Please contact support.",
          loginHref: LOGIN_FALLBACK_HREF,
        }
  );

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timeoutId = window.setTimeout(resolve, ms);
        if (cancelled) {
          window.clearTimeout(timeoutId);
          resolve();
        }
      });

    const resolveAccessLink = async () => {
      let nextDelayMs = 0;

      for (let attempt = 0; attempt < ACCESS_RETRY_DELAYS_MS.length; attempt += 1) {
        if (attempt > 0) {
          await wait(nextDelayMs);
          if (cancelled) return;
        }

        setState({
          status: "loading",
          attempt: attempt + 1,
          totalAttempts: ACCESS_RETRY_DELAYS_MS.length,
          message:
            attempt === 0
              ? "Finalizing your access. This usually takes a few seconds."
              : "Still preparing your account. Please keep this page open.",
        });

        try {
          const res = await fetch(`/api/checkout/access-link?session_id=${encodeURIComponent(sessionId)}`, {
            cache: "no-store",
          });
          const data = (await res.json()) as AccessLinkResponse;

          if (res.ok && data.accessUrl && data.email) {
            if (!cancelled) {
              setState({
                status: "ready",
                email: data.email,
                accessUrl: data.accessUrl,
              });
            }
            return;
          }

          const message = data.error || "We couldn't prepare your access link yet.";
          const retryable = Boolean(data.retryable);

          if (!retryable || attempt === ACCESS_RETRY_DELAYS_MS.length - 1) {
            if (!cancelled) {
              setState({
                status: "error",
                message,
                loginHref: LOGIN_FALLBACK_HREF,
              });
            }
            return;
          }

          nextDelayMs = Number(data.retryAfterMs) || ACCESS_RETRY_DELAYS_MS[attempt + 1] || 4000;
        } catch (error: unknown) {
          if (attempt === ACCESS_RETRY_DELAYS_MS.length - 1) {
            if (!cancelled) {
              setState({
                status: "error",
                message:
                  error instanceof Error
                    ? error.message
                    : "We couldn't prepare your access link yet.",
                loginHref: LOGIN_FALLBACK_HREF,
              });
            }
            return;
          }

          nextDelayMs = ACCESS_RETRY_DELAYS_MS[attempt + 1] || 4000;
        }
      }
    };

    void resolveAccessLink();

    return () => {
      cancelled = true;
    };
  }, [requestNonce, sessionId]);

  return (
    <main className="min-h-[calc(100vh-4rem)] px-4 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm md:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
          {state.status === "loading" ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <CheckCircle2 className="h-7 w-7" />
          )}
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Payment received
        </h1>
        <p className="mt-4 text-base text-muted-foreground md:text-lg">
          We created your Shoturo account and prepared your secure access link.
        </p>

        {state.status === "ready" ? (
          <>
            <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4 text-left">
              <div className="flex items-center gap-3 text-sm text-foreground">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{state.email}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Use this secure link to enter the tool and start editing photos.
              </p>
            </div>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={state.accessUrl}
                className={`${buttonVariants({ size: "lg" })} min-h-[52px] px-8`}
              >
                Enter Shoturo
              </Link>
              <Link
                href="/sign-in"
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[52px] px-8`}
              >
                Returning user? Log in
              </Link>
            </div>
          </>
        ) : null}

        {state.status === "loading" ? (
          <p className="mt-8 text-sm text-muted-foreground">
            {state.message} Attempt {state.attempt} of {state.totalAttempts}.
          </p>
        ) : null}

        {state.status === "error" ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p className="font-medium">We received your payment, but access is taking longer than expected.</p>
            <p className="mt-2">{state.message}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setRequestNonce((current) => current + 1)}
                className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}
              >
                Try again
              </button>
              <Link
                href={state.loginHref}
                className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-6`}
              >
                Log in
              </Link>
            </div>
            <p className="mt-3 text-xs text-amber-900/80">
              If you already have access, sign in with the same email used at checkout.
            </p>
          </div>
        ) : null}
      </div>
    </main>
  );
}
