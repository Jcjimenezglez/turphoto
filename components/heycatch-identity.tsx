"use client";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";

const SIGNUP_TRACKED_PREFIX = "heycatch_signup_completed:";

function whenBrowserIdle(run: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(run, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const timer = window.setTimeout(run, 1);
  return () => window.clearTimeout(timer);
}

export function HeyCatchIdentity() {
  const { isLoaded, isSignedIn, user } = useUser();
  const identifiedId = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;

    const cancelIdle = whenBrowserIdle(() => {
      void import(
        /* webpackPrefetch: false, webpackPreload: false */ "@/lib/heycatch-browser"
      )
        .then(({ loadHeyCatchAnalytics }) => loadHeyCatchAnalytics())
        .then((analytics) => {
          if (cancelled) return;

          if (!isSignedIn || !user) {
            if (identifiedId.current) {
              analytics.resetIdentity();
              identifiedId.current = null;
            }
            return;
          }

          const email = user.primaryEmailAddress?.emailAddress;
          const name = user.fullName ?? user.firstName ?? undefined;
          const signupDate = user.createdAt ? new Date(user.createdAt).toISOString() : undefined;

          analytics.setIdentity(
            user.id,
            { email, name },
            signupDate ? { signup_date: signupDate } : undefined
          );
          identifiedId.current = user.id;

          if (!user.createdAt) return;
          const createdRecently = Date.now() - new Date(user.createdAt).getTime() < 30 * 60 * 1000;
          if (!createdRecently) return;

          try {
            const key = `${SIGNUP_TRACKED_PREFIX}${user.id}`;
            if (sessionStorage.getItem(key)) return;
            analytics.trackEvent("signup_completed");
            sessionStorage.setItem(key, "1");
          } catch {
            analytics.trackEvent("signup_completed");
          }
        })
        .catch(() => {
          // Analytics must not block the tool.
        });
    });

    return () => {
      cancelled = true;
      cancelIdle();
    };
  }, [isLoaded, isSignedIn, user]);

  return null;
}
