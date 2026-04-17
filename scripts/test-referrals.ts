#!/usr/bin/env tsx
// Minimal assertion-based tests for pure referral helpers.
// Run: npm run test:referrals

import {
  REFERRAL_CODE_LENGTH,
  REFERRAL_CREDITS_CAP,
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

console.log("constants");
assert("REFERRAL_CODE_LENGTH is 8", REFERRAL_CODE_LENGTH === 8);
assert("REFERRAL_CREDITS_CAP is 500", REFERRAL_CREDITS_CAP === 500);

console.log(`\n${passed} passed, ${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
