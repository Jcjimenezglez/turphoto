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

const EXPECTED_TURO_URLS: Record<string, string> = {
  Carlos:
    "https://turo.com/us/en/suv-rental/united-states/miramar-fl/chevrolet/suburban/3237939",
  "Shaddai Car Rental": "https://turo.com/us/en/host/21106842",
  Yainery:
    "https://turo.com/us/en/suv-rental/united-states/miami-fl/tesla/model-y/3704869",
  A: "https://turo.com/us/en/host/49468346",
  Yadira:
    "https://turo.com/us/en/suv-rental/united-states/miami-fl/tesla/model-y/3331085",
  Dariana: "https://turo.com/us/en/host/51265831",
  Luis:
    "https://turo.com/us/en/suv-rental/united-states/orlando-fl/kia/sorento/3324466",
  Julio:
    "https://turo.com/us/en/suv-rental/united-states/miami-fl/tesla/model-y/3642808",
};

assert("testimonials list 8 Turo hosts", TESTIMONIALS.length === 8);
assert("no invented Yai testimonial", TESTIMONIALS.every((t) => t.name !== "Yai"));
for (const testimonial of TESTIMONIALS) {
  const slug = TESTIMONIAL_STORY_SLUGS[testimonial.name];
  assert(`${testimonial.name} maps to a published story`, Boolean(slug && CUSTOMER_STORY_SLUGS.includes(slug)));
  assert(
    `${testimonial.name} turoUrl has no query string`,
    !testimonial.turoUrl.includes("?"),
    testimonial.turoUrl
  );
  assert(
    `${testimonial.name} turoUrl matches expected listing or host URL`,
    testimonial.turoUrl === EXPECTED_TURO_URLS[testimonial.name],
    `${testimonial.turoUrl} !== ${EXPECTED_TURO_URLS[testimonial.name]}`
  );
  const page = slug ? getCustomerStoryPageBySlug(slug) : undefined;
  assert(
    `${testimonial.name} story page turoUrl matches testimonial`,
    page?.turoUrl === testimonial.turoUrl,
    page?.turoUrl
  );
}

const LISTING_PHOTO_MARKERS: Record<string, string[]> = {
  "carlos-miami-host": ["chevrolet-suburban"],
  "luis-orlando-host": ["kia-sorento"],
  "yadira-miami-host": ["tesla-model-y"],
  "yainery-miami-host": ["tesla-model-y"],
};
const OTHER_FLEET_FORBIDDEN = [
  "lexus-nx",
  "nissan-sentra",
  "mercedes-glc",
  "tesla-model-3",
];
for (const [slug, markers] of Object.entries(LISTING_PHOTO_MARKERS)) {
  const srcs = (CUSTOMER_STORY_HOST_DATA[slug]?.listingImages ?? []).map((image) => image.src);
  assert(
    `${slug} gallery is from the specified listing vehicle`,
    srcs.length > 0 && srcs.every((src) => markers.some((marker) => src.includes(marker))),
    srcs.join(", ")
  );
  assert(
    `${slug} gallery is not other fleet cars`,
    srcs.every((src) => !OTHER_FLEET_FORBIDDEN.some((name) => src.includes(name))),
    srcs.join(", ")
  );
}

assert("Jordan seller story remains", CUSTOMER_STORY_SLUGS.includes("private-seller-marketplace"));
assert("Riverside dealer story remains", CUSTOMER_STORY_SLUGS.includes("indie-dealer-lot"));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
