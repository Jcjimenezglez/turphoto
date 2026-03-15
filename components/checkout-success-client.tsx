"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

type AccessState =
  | { status: "loading" }
  | { status: "ready"; email: string; accessUrl: string }
  | { status: "error"; message: string };

export function CheckoutSuccessClient({ sessionId }: { sessionId: string }) {
  const [state, setState] = useState<AccessState>(() =>
    sessionId
      ? { status: "loading" }
      : { status: "error", message: "Missing checkout session. Please contact support." }
  );

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    fetch(`/api/checkout/access-link?session_id=${encodeURIComponent(sessionId)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = (await res.json()) as { email?: string; accessUrl?: string; error?: string };
        if (!res.ok || !data.accessUrl || !data.email) {
          throw new Error(data.error || "We couldn't prepare your access link yet.");
        }
        if (!cancelled) {
          setState({
            status: "ready",
            email: data.email,
            accessUrl: data.accessUrl,
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "We couldn't prepare your access link yet.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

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
                Use this one-time secure link to enter the tool and start improving photos.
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
            Finalizing your access. This usually takes a few seconds.
          </p>
        ) : null}

        {state.status === "error" ? (
          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <p className="font-medium">We received your payment, but the access link is not ready yet.</p>
            <p className="mt-2">{state.message}</p>
            <p className="mt-2">
              Try again in a moment or use{" "}
              <Link href="/sign-in" className="underline">
                Log in
              </Link>{" "}
              if you already have access.
            </p>
          </div>
        ) : null}
      </div>
    </main>
  );
}
