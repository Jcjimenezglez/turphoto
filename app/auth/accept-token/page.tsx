"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useClerk, useSignIn } from "@clerk/nextjs";
import { AlertCircle, Loader2 } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

type State =
  | { status: "loading" }
  | { status: "error"; message: string };

function AcceptTokenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const clerk = useClerk();
  const { signIn } = useSignIn();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const token = searchParams.get("token")?.trim();

    if (!token) {
      setState({ status: "error", message: "Missing access token. Please try again from the checkout confirmation page." });
      return;
    }

    let cancelled = false;

    const completeAccess = async () => {
      try {
        const { error } = await signIn.ticket({
          ticket: token,
        });

        if (error) {
          throw new Error(error.longMessage || error.message || "Your access link is not ready yet. Please try again or log in manually.");
        }

        if (signIn.status !== "complete" || !signIn.createdSessionId) {
          throw new Error("Your access link is not ready yet. Please try again or log in manually.");
        }

        await clerk.setActive({
          session: signIn.createdSessionId,
          navigate: async ({ session, decorateUrl }) => {
            if (cancelled) return;

            if (session?.currentTask) {
              router.replace(decorateUrl("/home"));
              return;
            }

            router.replace(decorateUrl("/home"));
          },
        });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "We couldn't sign you in automatically. Please try again or log in manually.";

        if (!cancelled && message.toLowerCase().includes("already signed in")) {
          router.replace("/home");
          return;
        }

        if (!cancelled) {
          setState({
            status: "error",
            message,
          });
        }
      }
    };

    void completeAccess();

    return () => {
      cancelled = true;
    };
  }, [clerk, router, searchParams, signIn]);

  if (state.status === "error") {
    return (
      <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-foreground">We couldn&apos;t open Shoturo</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{state.message}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/sign-in" className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}>
              Log in
            </Link>
            <Link href="/pricing" className={`${buttonVariants({ variant: "outline", size: "lg" })} min-h-[48px] px-6`}>
              Back to pricing
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-foreground">Opening Shoturo</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Signing you in and taking you to your dashboard.
        </p>
      </div>
    </main>
  );
}

export default function AcceptTokenPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-foreground">Opening Shoturo</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Signing you in and taking you to your dashboard.
            </p>
          </div>
        </main>
      }
    >
      <AcceptTokenContent />
    </Suspense>
  );
}
