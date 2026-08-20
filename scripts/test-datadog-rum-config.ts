import assert from "node:assert/strict";
import {
  DATADOG_RUM_APPLICATION_ID,
  DATADOG_RUM_CLIENT_TOKEN,
  DATADOG_RUM_SERVICE,
  DATADOG_RUM_SITE,
} from "../lib/datadog-rum-config";
import { inferAcquisitionChannel } from "../lib/attribution";

assert.equal(DATADOG_RUM_SERVICE, "shoturo");
assert.equal(DATADOG_RUM_SITE, "datadoghq.com");
assert.match(DATADOG_RUM_APPLICATION_ID, /^[0-9a-f-]{36}$/i);
assert.match(DATADOG_RUM_CLIENT_TOKEN, /^pub[0-9a-f]+$/i);

assert.equal(
  inferAcquisitionChannel({
    landingPath: "/",
    landingUrl: "https://shoturo.com/?utm_medium=email&utm_source=outreach",
    referrer: null,
    utmSource: "outreach",
    utmMedium: "email",
    utmCampaign: "hosts",
    utmContent: null,
    utmTerm: null,
    gclid: null,
    gbraid: null,
    wbraid: null,
    msclkid: null,
    fbclid: null,
    capturedAt: new Date().toISOString(),
    userAgent: "Mozilla/5.0",
    language: "en",
  }),
  "email"
);

console.log("test-datadog-rum-config: ok");
