"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, useSignIn } from "@clerk/nextjs";
import { AlertCircle, Loader2 } from "lucide-react";
import { buttonVariants } from "@/lib/button-variants";

type State =
  | { status: "loading" }
  | { status: "error"; message: string; loginHref: string };

const TOKEN_ATTEMPT_WINDOW_MS = 10_000;

function getTokenAttemptKey(token: string) {
  return `shoturo-access-token:${token}`;
}

function AcceptTokenContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded, isSignedIn } = useAuth();
  const { signIn } = useSignIn();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn) {
      router.replace("/home");
      return;
    }

    const token = searchParams.get("token")?.trim();

    if (!token) {
      setState({
        status: "error",
        message: "Missing access token. Please try again from the checkout confirmation page.",
        loginHref: "/sign-in?reason=access-link",
      });
      return;
    }

    let cancelled = false;

    const lastAttemptAtRaw = window.sessionStorage.getItem(getTokenAttemptKey(token));
    const lastAttemptAt = lastAttemptAtRaw ? Number(lastAttemptAtRaw) : 0;
    if (lastAttemptAt && Date.now() - lastAttemptAt < TOKEN_ATTEMPT_WINDOW_MS) {
      setState({
        status: "error",
        message: "We just tried to sign you in. Please wait a few seconds, then try again or log in manually.",
        loginHref: "/sign-in?reason=rate-limit",
      });
      return;
    }

    const completeAccess = async () => {
      try {
        window.sessionStorage.setItem(getTokenAttemptKey(token), String(Date.now()));

        const { error: ticketError } = await signIn.ticket({
          ticket: token,
        });

        if (ticketError) {
          const message = ticketError.longMessage || ticketError.message || "We couldn't sign you in automatically.";

          if (message.toLowerCase().includes("already signed in")) {
            router.replace("/home");
            return;
          }

          if (message.toLowerCase().includes("too many requests")) {
            setState({
              status: "error",
              message: "Too many sign-in attempts were made. Please wait a few seconds, then try again or use manual sign in.",
              loginHref: "/sign-in?reason=rate-limit",
            });
            return;
          }

          throw new Error(message);
        }

        const { error: finalizeError } = await signIn.finalize({
          navigate: async ({ session, decorateUrl }) => {
            if (cancelled) return;

            const destination = session?.currentTask ? "/home" : "/home";
            router.replace(decorateUrl(destination));
          },
        });

        if (finalizeError) {
          const message =
            finalizeError.longMessage ||
            finalizeError.message ||
            "We couldn't finish signing you in automatically.";

          if (message.toLowerCase().includes("already signed in")) {
            router.replace("/home");
            return;
          }

          if (message.toLowerCase().includes("too many requests")) {
            setState({
              status: "error",
              message: "Too many sign-in attempts were made. Please wait a few seconds, then try again or use manual sign in.",
              loginHref: "/sign-in?reason=rate-limit",
            });
            return;
          }

          throw new Error(message);
        }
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
            loginHref: "/sign-in?reason=access-link",
          });
        }
      }
    };

    void completeAccess();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, router, searchParams, signIn]);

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
            <Link href={state.loginHref} className={`${buttonVariants({ size: "lg" })} min-h-[48px] px-6`}>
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
