"use client";

import dynamic from "next/dynamic";

/** Keep the Datadog RUM SDK off the first-paint JS graph. */
const DatadogRouteTracker = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/datadog-route-tracker"
    ).then((mod) => ({ default: mod.DatadogRouteTracker })),
  { ssr: false }
);

const AttributionDatadogSync = dynamic(
  () =>
    import(
      /* webpackPrefetch: false, webpackPreload: false */ "@/components/attribution-datadog-sync"
    ).then((mod) => ({ default: mod.AttributionDatadogSync })),
  { ssr: false }
);

export function DatadogRuntimeLazy() {
  return (
    <>
      <DatadogRouteTracker />
      <AttributionDatadogSync />
    </>
  );
}
