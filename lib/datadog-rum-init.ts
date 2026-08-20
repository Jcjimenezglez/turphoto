import { datadogRum } from "@datadog/browser-rum";
import { reactPlugin } from "@datadog/browser-rum-react";
import {
  DATADOG_RUM_APPLICATION_ID,
  DATADOG_RUM_CLIENT_TOKEN,
  DATADOG_RUM_SERVICE,
  DATADOG_RUM_SITE,
} from "@/lib/datadog-rum-config";

let initialized = false;

function resolveEnv(): string {
  const vercelEnv = process.env.NEXT_PUBLIC_VERCEL_ENV?.trim();
  if (vercelEnv) return vercelEnv;
  return process.env.NODE_ENV === "production" ? "prod" : "dev";
}

function resolveVersion(): string {
  const sha = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.trim();
  if (sha) return sha.slice(0, 7);
  return "0.1.0";
}

/** Browser-only. Safe to call more than once. */
export function initDatadogRum(): void {
  if (initialized || typeof window === "undefined") return;
  if (!DATADOG_RUM_APPLICATION_ID || !DATADOG_RUM_CLIENT_TOKEN) return;
  initialized = true;

  datadogRum.init({
    applicationId: DATADOG_RUM_APPLICATION_ID,
    clientToken: DATADOG_RUM_CLIENT_TOKEN,
    site: DATADOG_RUM_SITE,
    service: DATADOG_RUM_SERVICE,
    env: resolveEnv(),
    version: resolveVersion(),
    sessionSampleRate: 100,
    sessionReplaySampleRate: 20,
    trackResources: true,
    trackUserInteractions: true,
    trackLongTasks: true,
    defaultPrivacyLevel: "mask-user-input",
    plugins: [reactPlugin({ router: false })],
  });
}
