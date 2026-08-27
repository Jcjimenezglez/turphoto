#!/usr/bin/env tsx
import { existsSync } from "node:fs";
import { TESTIMONIALS } from "../lib/landing-testimonials";
import {
  CUSTOMER_STORY_HOST_DATA,
  TESTIMONIAL_STORY_SLUGS,
} from "../lib/seo/customer-story-data";
import { SEO_REDIRECTS } from "../lib/seo/redirects";
import {
  CUSTOMER_STORY_SLUGS,
  getCustomerStoryPageBySlug,
} from "../lib/seo/customer-stories-pages";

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

const requiredSlugs = [
  "carlos-miami-host",
  "shaddai-car-rental",
  "yainery-miami-host",
  "a-miami-host",
  "yadira-miami-host",
  "dariana-miami-host",
  "luis-orlando-host",
  "julio-miami-model-y",
];

for (const slug of requiredSlugs) {
  assert(`${slug} is published`, CUSTOMER_STORY_SLUGS.includes(slug));
  const page = getCustomerStoryPageBySlug(slug);
  assert(`${slug} has a story page`, Boolean(page && page.path === `/customer-stories/${slug}`));
  assert(`${slug} has a Turo URL`, Boolean(page?.turoUrl?.includes("turo.com")));
  const listing = CUSTOMER_STORY_HOST_DATA[slug]?.listingImages ?? [];
  assert(`${slug} has listing photos`, listing.length >= 1);
  for (const image of listing) {
    assert(
      `${image.src} exists`,
      existsSync(`public${image.src}`),
      image.src
    );
  }
  const redirected = SEO_REDIRECTS.some(
    (redirect) => redirect.source === `/customer-stories/${slug}`
  );
  assert(`${slug} is not redirected to the hub`, !redirected);
}

assert("testimonials list 8 Turo hosts", TESTIMONIALS.length === 8);
for (const testimonial of TESTIMONIALS) {
  const slug = TESTIMONIAL_STORY_SLUGS[testimonial.name];
  assert(`${testimonial.name} maps to a published story`, Boolean(slug && CUSTOMER_STORY_SLUGS.includes(slug)));
}

assert("Jordan seller story remains", CUSTOMER_STORY_SLUGS.includes("private-seller-marketplace"));
assert("Riverside dealer story remains", CUSTOMER_STORY_SLUGS.includes("indie-dealer-lot"));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
