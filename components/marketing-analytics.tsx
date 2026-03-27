"use client";

import { useEffect } from "react";

const GOOGLE_ADS_ID = "AW-17981379200";
const GA4_MEASUREMENT_ID = "G-RBPQ0XHD7P";
type MarketingWindow = Window & {
  __shoturoAnalyticsLoaded?: boolean;
  dataLayer?: unknown[][];
  gtag?: (...args: unknown[]) => void;
  requestIdleCallback?: (
    callback: IdleRequestCallback,
    options?: IdleRequestOptions
  ) => number;
};

export function MarketingAnalytics() {
  useEffect(() => {
    const analyticsWindow = window as MarketingWindow;

    function loadAnalytics() {
      if (analyticsWindow.__shoturoAnalyticsLoaded) {
        return;
      }

      analyticsWindow.__shoturoAnalyticsLoaded = true;
      analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.gtag =
        analyticsWindow.gtag ||
        function gtag(...args: unknown[]) {
          analyticsWindow.dataLayer?.push(args);
        };

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
      document.head.appendChild(script);

      analyticsWindow.gtag("js", new Date());
      analyticsWindow.gtag("config", GOOGLE_ADS_ID);
      analyticsWindow.gtag("config", GA4_MEASUREMENT_ID);
    }

    function scheduleAnalyticsLoad() {
      const requestIdle = analyticsWindow.requestIdleCallback?.bind(analyticsWindow);
      if (requestIdle) {
        requestIdle(() => {
          analyticsWindow.setTimeout(loadAnalytics, 1500);
        }, { timeout: 4000 });
        return;
      }

      analyticsWindow.setTimeout(loadAnalytics, 2500);
    }

    if (document.readyState === "complete") {
      scheduleAnalyticsLoad();
      return;
    }

    window.addEventListener("load", scheduleAnalyticsLoad, { once: true });
    return () => window.removeEventListener("load", scheduleAnalyticsLoad);
  }, []);

  return null;
}
