"use client";

import { useEffect, useRef } from "react";
import {
  ATTRIBUTION_STORAGE_KEY,
  ATTRIBUTION_SYNCED_USER_KEY,
} from "@/lib/attribution";
import { parseStoredFirstTouch } from "@/lib/attribution-parse";
import { applyFirstTouchContext, trackSignedIn } from "@/lib/datadog-product";
import { initDatadogRum } from "@/lib/datadog-rum-init";

type StatusResponse = { clerkUserId: string | null };

/**
 * Sends first-touch UTMs into Datadog RUM, and records signed_in once per user on this device.
 */
export function AttributionDatadogSync() {
  const running = useRef(false);

  useEffect(() => {
    if (running.current) return;
    running.current = true;

    (async () => {
      try {
        await initDatadogRum();
        let snapshot = null as ReturnType<typeof parseStoredFirstTouch>;
        try {
          const raw = localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
          snapshot = parseStoredFirstTouch(raw ? JSON.parse(raw) : null);
        } catch {
          snapshot = null;
        }
        applyFirstTouchContext(snapshot);

        if (localStorage.getItem(ATTRIBUTION_SYNCED_USER_KEY)) {
          return;
        }

        const statusRes = await fetch("/api/analytics/attribution-status", {
          credentials: "include",
        });
        if (!statusRes.ok) return;
        const { clerkUserId } = (await statusRes.json()) as StatusResponse;
        if (!clerkUserId) return;

        if (localStorage.getItem(ATTRIBUTION_SYNCED_USER_KEY) === clerkUserId) {
          return;
        }

        trackSignedIn({ clerkUserId, snapshot });
        localStorage.setItem(ATTRIBUTION_SYNCED_USER_KEY, clerkUserId);
      } catch {
        // ignore network / storage errors
      }
    })();
  }, []);

  return null;
}
