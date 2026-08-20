/** Public RUM app credentials (safe in the browser). Override with env in Vercel if needed. */
export const DATADOG_RUM_APPLICATION_ID =
  process.env.NEXT_PUBLIC_DATADOG_APPLICATION_ID?.trim() ||
  "814f2165-0947-4124-86f6-6c1ce8f72b49";

export const DATADOG_RUM_CLIENT_TOKEN =
  process.env.NEXT_PUBLIC_DATADOG_CLIENT_TOKEN?.trim() ||
  "pub1e2801e229219b9a4b7a13acf27c903a";

export const DATADOG_RUM_SITE =
  process.env.NEXT_PUBLIC_DATADOG_SITE?.trim() || "datadoghq.com";

export const DATADOG_RUM_SERVICE = "shoturo";
