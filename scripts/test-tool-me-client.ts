#!/usr/bin/env tsx
import assert from "node:assert/strict";
import { fetchToolMe, clearToolMeCache, getCachedToolMe, hydrateToolMe, seedToolMeFromUser } from "../lib/tool-me-client";

async function main() {
  let fetchCalls = 0;
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async () => {
    fetchCalls += 1;
    return {
      ok: true,
      json: async () => ({ user: { credits: 7, hasAccess: true, hasPaidEntitlement: true } }),
    } as Response;
  }) as typeof fetch;

  try {
    clearToolMeCache();
    const [a, b] = await Promise.all([fetchToolMe(), fetchToolMe()]);
    assert.equal(fetchCalls, 1, "concurrent fetchToolMe shares one in-flight /api/me request");
    assert.equal(a.user?.credits, 7);
    assert.equal(b.user?.credits, 7);

    const cached = await fetchToolMe();
    assert.equal(fetchCalls, 1, "TTL cache avoids a second /api/me within 15s");
    assert.equal(cached.user?.credits, 7);

    await fetchToolMe({ force: true });
    assert.equal(fetchCalls, 2, "force refresh bypasses the TTL cache");

    hydrateToolMe({ user: { credits: 9, hasAccess: true, hasPaidEntitlement: true } });
    assert.equal(getCachedToolMe()?.user?.credits, 9);
    const seeded = await fetchToolMe();
    assert.equal(fetchCalls, 2, "hydrateToolMe seeds the cache without another /api/me");
    assert.equal(seeded.user?.credits, 9);

    seedToolMeFromUser({ credits: 4, hasAccess: true, hasPaidEntitlement: false });
    assert.equal(getCachedToolMe()?.user?.credits, 4);
    seedToolMeFromUser(null);
    assert.equal(getCachedToolMe()?.user?.credits, 4, "null seed leaves the existing cache");
  } finally {
    clearToolMeCache();
    globalThis.fetch = originalFetch;
  }

  console.log("ok - fetchToolMe coalesces duplicate /api/me calls");
}

void main();
