"use client";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { analytics } from "@heycatch/sdk";

const SIGNUP_TRACKED_PREFIX = "heycatch_signup_completed:";

export function HeyCatchIdentity() {
  const { isLoaded, isSignedIn, user } = useUser();
  const identifiedId = useRef<string | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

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

    analytics.setIdentity(user.id, { email, name }, signupDate ? { signup_date: signupDate } : undefined);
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
  }, [isLoaded, isSignedIn, user]);

  return null;
}
