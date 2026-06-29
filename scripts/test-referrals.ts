#!/usr/bin/env tsx
// Minimal assertion-based tests for referral/affiliate helpers.
// Run: npm run test:referrals

import {
  AFFILIATE_COMMISSION_RATE,
  AFFILIATE_HOLD_DAYS,
  AFFILIATE_MIN_PAYOUT_CENTS,
  computeCommissionCents,
  formatAffiliateCents,
} from "../lib/affiliates-shared";
import {
  REFERRAL_CODE_LENGTH,
  buildReferralLink,
  normalizeReferralCode,
  randomReferralCode,
} from "../lib/referrals-shared";

let passed = 0;
let failed = 0;

function assert(name: string, cond: boolean, details?: string) {
  if (cond) {
    passed += 1;
    console.log(`  ok - ${name}`);
  } else {
    failed += 1;
    console.error(`  FAIL - ${name}${details ? `\n    ${details}` : ""}`);
  }
}

console.log("normalizeReferralCode");
assert("returns null for empty", normalizeReferralCode("") === null);
assert("returns null for undefined", normalizeReferralCode(undefined) === null);
assert("returns null for short code", normalizeReferralCode("ABC") === null);
assert("returns null for long code", normalizeReferralCode("ABCDEFGHI") === null);
assert(
  "returns null for invalid chars",
  normalizeReferralCode("ABCD-EFG") === null
);
assert(
  "uppercases and trims",
  normalizeReferralCode("  abc12345  ") === "ABC12345"
);
assert(
  "accepts valid code",
  normalizeReferralCode("JULIO42X") === "JULIO42X"
);

console.log("randomReferralCode");
const seen = new Set<string>();
let lengthOk = true;
let alphabetOk = true;
for (let i = 0; i < 200; i += 1) {
  const code = randomReferralCode();
  if (code.length !== REFERRAL_CODE_LENGTH) lengthOk = false;
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]+$/.test(code)) alphabetOk = false;
  seen.add(code);
}
assert("every code has correct length", lengthOk);
assert("every code uses only allowed alphabet", alphabetOk);
assert("generates varied codes (>100 unique of 200)", seen.size > 100);

console.log("buildReferralLink");
assert(
  "attaches ?ref= to origin with trailing slash",
  buildReferralLink("https://shoturo.com/", "ABC12345") ===
    "https://shoturo.com/?ref=ABC12345"
);
assert(
  "attaches ?ref= to origin without trailing slash",
  buildReferralLink("https://shoturo.com", "ABC12345") ===
    "https://shoturo.com/?ref=ABC12345"
);

console.log("affiliate constants");
assert("AFFILIATE_COMMISSION_RATE is 0.2", AFFILIATE_COMMISSION_RATE === 0.2);
assert("AFFILIATE_HOLD_DAYS is 30", AFFILIATE_HOLD_DAYS === 30);
assert("AFFILIATE_MIN_PAYOUT_CENTS is 2500", AFFILIATE_MIN_PAYOUT_CENTS === 2500);
assert(
  "computeCommissionCents on $29.99",
  computeCommissionCents(2999) === 599
);
assert(
  "formatAffiliateCents",
  formatAffiliateCents(2500) === "$25.00"
);

console.log(`\n${passed} passed, ${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
