"use client";

import { useEffect, useRef } from "react";
import {
  ATTRIBUTION_STORAGE_KEY,
  captureFirstTouchFromWindow,
} from "@/lib/attribution";
import { applyFirstTouchContext } from "@/lib/datadog-product";
import { initDatadogRum } from "@/lib/datadog-rum-init";

/**
 * Persists first landing context (UTM, gclid, referrer) once per browser.
 * Must run on public pages before sign-in so "where they came from" is not lost.
 */
export function AttributionFirstTouch() {
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;
    try {
      if (typeof window === "undefined") return;
      if (localStorage.getItem(ATTRIBUTION_STORAGE_KEY)) return;
      const payload = captureFirstTouchFromWindow();
      localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(payload));
      initDatadogRum();
      applyFirstTouchContext(payload);
    } catch {
      // localStorage blocked or private mode
    }
  }, []);

  return null;
}
