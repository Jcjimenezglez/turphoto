"use client";

import { useEffect, useRef } from "react";
import {
  ATTRIBUTION_STORAGE_KEY,
  ATTRIBUTION_SYNCED_USER_KEY,
} from "@/lib/attribution";

type StatusResponse = { clerkUserId: string | null };

/**
 * After the user has a Clerk session, send first-touch data to Mixpanel once
 * per user (per device), without requiring ClerkProvider in the React tree.
 */
export function AttributionMixpanelSync() {
  const running = useRef(false);

  useEffect(() => {
    if (running.current) return;
    running.current = true;

    (async () => {
      try {
        const statusRes = await fetch("/api/analytics/attribution-status", {
          credentials: "include",
        });
        if (!statusRes.ok) return;
        const { clerkUserId } = (await statusRes.json()) as StatusResponse;
        if (!clerkUserId) return;

        if (localStorage.getItem(ATTRIBUTION_SYNCED_USER_KEY) === clerkUserId) {
          return;
        }

        let firstTouch: unknown = null;
        try {
          const raw = localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
          firstTouch = raw ? JSON.parse(raw) : null;
        } catch {
          firstTouch = null;
        }

        const postRes = await fetch("/api/analytics/attribution", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ firstTouch }),
        });

        if (postRes.ok) {
          localStorage.setItem(ATTRIBUTION_SYNCED_USER_KEY, clerkUserId);
        }
      } catch {
        // ignore network / storage errors
      }
    })();
  }, []);

  return null;
}
