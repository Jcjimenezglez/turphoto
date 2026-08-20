"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { datadogRum } from "@datadog/browser-rum";
import { initDatadogRum } from "@/lib/datadog-rum-init";

/**
 * Next App Router does not use react-router, so Datadog's reactPlugin
 * is initialized with router: false. This starts a new RUM view on SPA navigations.
 */
export function DatadogRouteTracker() {
  const pathname = usePathname();
  const isFirst = useRef(true);

  useEffect(() => {
    initDatadogRum();
  }, []);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    datadogRum.startView({ name: pathname });
  }, [pathname]);

  return null;
}
