import {
  DATADOG_RUM_APPLICATION_ID,
  DATADOG_RUM_CLIENT_TOKEN,
  DATADOG_RUM_SERVICE,
  DATADOG_RUM_SITE,
} from "@/lib/datadog-rum-config";

let initialized = false;
let initPromise: Promise<void> | null = null;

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

/** Browser-only. Safe to call more than once. Loads the RUM SDK on demand. */
export function initDatadogRum(): Promise<void> {
  if (initialized || typeof window === "undefined") return Promise.resolve();
  if (!DATADOG_RUM_APPLICATION_ID || !DATADOG_RUM_CLIENT_TOKEN) return Promise.resolve();
  initPromise ??= (async () => {
    if (initialized) return;
    const [{ datadogRum }, { reactPlugin }] = await Promise.all([
      import(/* webpackPrefetch: false, webpackPreload: false */ "@datadog/browser-rum"),
      import(/* webpackPrefetch: false, webpackPreload: false */ "@datadog/browser-rum-react"),
    ]);
    if (initialized) return;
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
  })();
  return initPromise;
}
