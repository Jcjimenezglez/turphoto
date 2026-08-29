"use client";

import { useEffect, useRef } from "react";
import {
  ATTRIBUTION_STORAGE_KEY,
  captureFirstTouchFromWindow,
} from "@/lib/attribution";
/**
 * Persists first landing context (UTM, gclid, referrer) once per browser.
 * Must run on public pages before sign-in so "where they came from" is not lost.
 * Datadog context is applied later by the lazy RUM runtime.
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
    } catch {
      // localStorage blocked or private mode
    }
  }, []);

  return null;
}
