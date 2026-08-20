import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = JSON.parse(
  readFileSync("data/shoturo-outreach-verified.json", "utf8")
) as {
  kept_count: number;
  dropped_count: number;
  results: { email: string; resend_id: string | null }[];
  dropped: { email: string }[];
};

assert.equal(data.kept_count, data.results.length);
assert.equal(data.dropped_count, data.dropped.length);
assert.equal(data.kept_count, 41);
assert.equal(data.dropped_count, 49);
assert.equal(data.kept_count + data.dropped_count, 90);

const bounced = [
  "info@supremerentacar.com",
  "support@embassyrentacar.com",
  "contact@miamionerentacar.com",
  "info@forzaexoticrentals.com",
];
for (const email of bounced) {
  assert.ok(
    !data.results.some((r) => r.email.toLowerCase() === email),
    `bounced address still in keep list: ${email}`
  );
}

const pending = data.results.filter((r) => !r.resend_id);
assert.equal(pending.length, 0);
assert.ok(
  data.dropped.some((d) => d.email.toLowerCase() === "info@snkworks.com")
);
assert.ok(
  !data.results.some((r) => r.email.toLowerCase() === "info@snkworks.com")
);

console.log("test-outreach-verified: ok");
