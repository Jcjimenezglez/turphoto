import { getSiteUrl } from "@/lib/site-url";

/** Public IndexNow key (also served at /{key}.txt). Env overrides if set. */
export const INDEXNOW_KEY_DEFAULT = "f821881f758d1efb23a51d4957a958de";

const INDEXNOW_ENDPOINT = "https://www.bing.com/indexnow";
const BATCH_SIZE = 10_000;

export function getIndexNowKey(): string {
  return process.env.INDEXNOW_KEY?.trim() || INDEXNOW_KEY_DEFAULT;
}

function getHost(): string {
  return getSiteUrl().replace(/^https?:\/\//, "");
}

export async function submitIndexNowUrls(urls: string[]): Promise<{
  submitted: number;
  status: number;
  message?: string;
}> {
  const key = getIndexNowKey();
  const host = getHost();
  const unique = [...new Set(urls.filter((url) => typeof url === "string" && url.startsWith("http")))];
  if (!unique.length) {
    return { submitted: 0, status: 400, message: "No URLs to submit." };
  }

  let lastStatus = 0;
  let submitted = 0;

  for (let i = 0; i < unique.length; i += BATCH_SIZE) {
    const urlList = unique.slice(i, i + BATCH_SIZE);
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `https://${host}/${key}.txt`,
        urlList,
      }),
    });
    lastStatus = response.status;
    if (!response.ok) {
      const text = await response.text();
      return {
        submitted,
        status: lastStatus,
        message: text || "IndexNow request failed.",
      };
    }
    submitted += urlList.length;
  }

  return { submitted, status: lastStatus };
}

export async function submitSitemapToIndexNow(): Promise<{
  submitted: number;
  status: number;
  sitemapUrls: number;
  message?: string;
}> {
  const sitemapUrl = `${getSiteUrl()}/sitemap.xml`;
  const sitemapRes = await fetch(sitemapUrl, { cache: "no-store" });
  if (!sitemapRes.ok) {
    return {
      submitted: 0,
      status: sitemapRes.status,
      sitemapUrls: 0,
      message: `Failed to fetch sitemap (${sitemapRes.status}).`,
    };
  }

  const xml = await sitemapRes.text();
  const urls = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((match) => match[1]);
  const result = await submitIndexNowUrls(urls);
  return { ...result, sitemapUrls: urls.length };
}
