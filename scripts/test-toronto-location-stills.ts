#!/usr/bin/env tsx
import { existsSync } from "node:fs";
import { TURO_PHASE1_CITY_SLUGS, TURO_BACKGROUND_OPTIONS } from "../lib/create-options";
import { LOCATION_CATALOG_BY_ID } from "../lib/location-catalog";
import { getLocationSeoCityPage } from "../lib/seo/location-pages";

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

const TORONTO_STILL_IDS = [
  "toronto_distillery_district",
  "toronto_yorkville",
  "toronto_toronto_waterfront",
  "toronto_distillery_district_stone_lane_district",
  "toronto_distillery_district_parliament_street_edge",
  "toronto_distillery_district_brick_courtyard",
  "toronto_yorkville_bloor_luxury_row",
  "toronto_yorkville_hazelton_lanes",
  "toronto_yorkville_cumberland_street",
  "toronto_toronto_waterfront_harbourfront_promenade",
  "toronto_toronto_waterfront_queens_quay",
  "toronto_toronto_waterfront_polson_pier_view",
] as const;

const EXPECTED_HUBS = ["Distillery District", "Yorkville", "Toronto Waterfront"];
const EXPECTED_SPOTS = [
  "Stone Lane",
  "Parliament Street Edge",
  "Brick Courtyard",
  "Bloor Luxury Row",
  "Hazelton Lanes",
  "Cumberland",
  "Harbourfront",
  "Queens Quay",
  "Polson Pier",
];

assert("Toronto is not a Pick-location city", !TURO_PHASE1_CITY_SLUGS.has("toronto"));
assert(
  "Toronto is not in the editor picker",
  TURO_BACKGROUND_OPTIONS.every((option) => option.citySlug !== "toronto")
);

for (const id of TORONTO_STILL_IDS) {
  const entry = LOCATION_CATALOG_BY_ID.get(id);
  assert(`${id} exists in catalog`, Boolean(entry));
  const preview = entry?.previewImage;
  assert(`${id} has a generated preview`, Boolean(preview?.startsWith("/locations/previews/toronto_")));
  if (preview) {
    assert(`${preview} file exists`, existsSync(`public${preview}`), preview);
  }
}

const toronto = getLocationSeoCityPage("canada", "toronto");
assert("Toronto city page exists", Boolean(toronto));
if (toronto) {
  assert("signed meta title", toronto.metaTitle === "Toronto Car Listing Photos | Shoturo");
  assert("signed H1", toronto.title === "Car photography in Toronto");
  assert(
    "signed lead",
    toronto.heroDescription ===
      "Cluttered driveways and flat light lose opens in Toronto. Fix both on the photos you already shot — sell online or refresh listings."
  );

  const blob = JSON.stringify(toronto);
  assert("Toronto copy does not say in the editor", !blob.includes("in the editor"));

  const titles = toronto.examples.map((example) => example.title);
  assert(`3 hubs then 9 spots (${titles.length})`, titles.length === 12, titles.join(", "));
  assert("hubs first", titles.slice(0, 3).join("|") === EXPECTED_HUBS.join("|"), titles.slice(0, 3).join(", "));
  assert("spots below", titles.slice(3).join("|") === EXPECTED_SPOTS.join("|"), titles.slice(3).join(", "));
  for (const example of toronto.examples) {
    assert(`${example.title} has a still`, Boolean(example.afterImage?.includes("/locations/previews/toronto_")));
  }

  assert(
    "highlight lists mapped hubs",
    toronto.highlightItems.some((item) => item.includes("Distillery District") && item.includes("3 hubs") && item.includes("9 spots"))
  );
}

const montreal = getLocationSeoCityPage("canada", "montreal");
assert("Montreal city page exists", Boolean(montreal));
if (montreal) {
  assert("Montreal still says in the editor", JSON.stringify(montreal).includes("in the editor"));
  assert(
    "Montreal scenes unchanged",
    montreal.highlightItems.some((item) => item.includes("Old Montreal") && item.includes("in the editor today"))
  );
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
