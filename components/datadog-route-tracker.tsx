"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { loadDatadogRum } from "@/lib/datadog-browser";
import { initDatadogRum } from "@/lib/datadog-rum-init";

/**
 * Next App Router does not use react-router, so Datadog's reactPlugin
 * is initialized with router: false. This starts a new RUM view on SPA navigations.
 */
export function DatadogRouteTracker() {
  const pathname = usePathname();
  const isFirst = useRef(true);

  useEffect(() => {
    void initDatadogRum();
  }, []);

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    void loadDatadogRum()
      .then((datadogRum) => {
        datadogRum.startView({ name: pathname });
      })
      .catch(() => {});
  }, [pathname]);

  return null;
}
