#!/usr/bin/env tsx
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  buildContinueEditInputs,
  defaultContinueEditSelection,
  listContinueEditPhotosFromGarage,
} from "../lib/continue-edit";
import {
  GARAGE_STORAGE_PREFIX,
  garageIdentityFromPhotos,
  garageIdentityKey,
  garagePhotosToSave,
  garageCoverPhotoIds,
  garageKnownCoverPhotoIds,
  garageMissingCoverPhotoIds,
  garageCarIdsNeedingCoverFallback,
  garageCoversToPersist,
  garageListCanCountFromPhotoIds,
  garageListRpcCoversToPersist,
  isMissingGarageListRpc,
  mapGarageListRpcRows,
  historyPhotoResultsPath,
  garageCarResultsPath,
  garagePhotosToResults,
  isGarageStoragePath,
  matchGarageCarId,
  normalizeListingUrl,
  resolveGarageCoverUrl,
} from "../lib/garage";

assert.equal(isGarageStoragePath("garage/user/car/photo-enhanced.jpg"), true);
assert.equal(isGarageStoragePath("/garage/user/car/a.jpg"), true);
assert.equal(isGarageStoragePath("garage"), true);
assert.equal(isGarageStoragePath(`${GARAGE_STORAGE_PREFIX}abc`), true);
assert.equal(isGarageStoragePath("user-id/2026-01-01/photo.jpg"), false);
assert.equal(isGarageStoragePath("photos/user/photo.jpg"), false);

assert.equal(normalizeListingUrl(""), null);
assert.equal(normalizeListingUrl("not a url"), null);
assert.equal(normalizeListingUrl("javascript:alert(1)"), null);
assert.equal(
  normalizeListingUrl("turo.com/us/en/car/tesla"),
  "https://turo.com/us/en/car/tesla"
);
assert.equal(
  normalizeListingUrl("https://www.facebook.com/marketplace/item/1"),
  "https://www.facebook.com/marketplace/item/1"
);

assert.equal(garageIdentityKey("Tesla", "model_y"), "tesla|model y");
assert.equal(garageIdentityKey("Tesla", "Model Y"), "tesla|model y");
assert.equal(garageIdentityKey(null, "Model Y"), null);

const identity = garageIdentityFromPhotos([
  {
    manualIdentity: { make: "Tesla", model: "Model Y", year: 2023 },
    analysis: { make: "Tesla", model: "model_y", yearGuess: 2022 },
  },
]);
assert.equal(identity.make, "Tesla");
assert.equal(identity.model, "Model Y");
assert.equal(identity.year, 2023);
assert.match(identity.title, /Tesla/i);

const matched = matchGarageCarId(
  [
    { id: "car-a", make: "Honda", model: "Civic" },
    { id: "car-b", make: "Tesla", model: "model_y" },
  ],
  identity
);
assert.equal(matched, "car-b");

const saved = garagePhotosToSave(
  [
    {
      originalUrl: "https://cdn.example/original.jpg",
      enhancedUrl: "https://cdn.example/enhanced.jpg",
    },
    { originalUrl: "https://cdn.example/skip.jpg" },
  ],
  { keepOriginal: false, keepEnhanced: true }
);
assert.equal(saved.length, 1);
assert.equal(saved[0]?.enhancedUrl, "https://cdn.example/enhanced.jpg");
assert.equal(saved[0]?.originalUrl, null);

const none = garagePhotosToSave(
  [{ originalUrl: "https://cdn.example/original.jpg", enhancedUrl: "https://cdn.example/enhanced.jpg" }],
  { keepOriginal: false, keepEnhanced: false }
);
assert.equal(none.length, 0);

const garageContinue = listContinueEditPhotosFromGarage([
  {
    originalUrl: null,
    enhancedUrl: "https://cdn.example/kept-after.jpg",
    shotId: "front_3_4",
  },
]);
assert.equal(garageContinue.length, 1);
assert.equal(garageContinue[0]?.enhancedUrl, "https://cdn.example/kept-after.jpg");
assert.equal(garageContinue[0]?.originalUrl, "https://cdn.example/kept-after.jpg");

const fromAfter = buildContinueEditInputs(garageContinue[0], defaultContinueEditSelection());
assert.equal(fromAfter.length, 1);
assert.equal(fromAfter[0]?.from, "enhanced");
assert.equal(fromAfter[0]?.url, "https://cdn.example/kept-after.jpg");

console.log("ok - garage helpers and retention skip");

import { formatGarageQuotaLine, garageQuotaForPlan } from "../lib/garage-quota";
import {
  compactEnhancedPhotos,
  dedupeHistoryListRowsBySignature,
  flattenHistoryPhotos,
  getHistoryListDedupeSignature,
  historyListPayloadBytes,
  parseHistoryPhotoId,
} from "../lib/history-photos";
import { photoJobNeedsAdvance, photoJobsNeedAdvance } from "../lib/photo-job-status";
import { isGarageNavPath, isHistoryListPath, isPhotosSectionPath } from "../lib/photos-nav";
import { consumeEditReturnPath } from "../lib/edit-return";
import { isSessionPath, sessionIdFromPath, sessionPath } from "../lib/session-url";
import {
  photosDataCanOverlapAccess,
  photosGarageCanOverlapAccess,
  photosTabFetchPlan,
  photosTabNeedsClientFetch,
} from "../lib/photos-tab-fetch";
import { idleHomeFallbackKind, shouldMountHomeEditor } from "../lib/home-editor-gate";
import { isGenericSetTitle, getPreferredSetTitle, isTransientSetTitle, isListablePhotoSetRow } from "../lib/photo-set-title";
import { isToolHomePath, toolListHeaderTitle } from "../lib/tool-chrome";
import {
  HOME_STARTER_CAROUSEL_LIMIT,
  HOME_STARTER_SECTIONS,
  getHomeStarterCarouselCards,
  homeStarterSectionHasMore,
  rememberHomeStarterSelection,
  selectionFromHomeStarterCard,
} from "../lib/home-starter-catalog";
import { KEEP_BACKGROUND_ID, KEEP_LIGHTING_ID, TURO_BACKGROUND_OPTIONS } from "../lib/create-options";
import {
  buildColorBackgroundId,
  getStudioColorLabel,
  STUDIO_PICKER_COLOR_SWATCHES,
  TRANSPARENT_BACKGROUND_ID,
} from "../lib/background-modes";
import { getBackgroundSummaryLabel } from "../lib/background-summary";
import {
  consumePendingHomeStarterSelection,
  getPreferredCreateEditSelection,
  peekPendingHomeStarterSelection,
} from "../lib/last-edit-selection";
import { getToolExamples } from "../lib/seo/page-visuals";
import {
  getFilmstripThumbnailUrl,
  getHistoryListThumbnailUrl,
  getResultsScreenPreviewUrl,
} from "../lib/photo-display-url";
import { isGaragePublicPhotoUrl } from "../lib/supabase-photo-url";
import { toPublicApiError } from "../lib/public-api-error";
import {
  isPhotoSetId,
  shouldFetchPhotoSetRestore,
  shouldFetchPhotoSetResume,
} from "../lib/photo-set-resume";

const casual = garageQuotaForPlan("casualHost");
assert.equal(casual.planName, "Casual host");
assert.equal(casual.maxPhotos, 35);
assert.equal(
  formatGarageQuotaLine({
    carCount: 3,
    photoCount: 12,
    maxPhotos: 35,
    planName: "Casual host",
  }),
  "3 cars • 12 of 35 photos • Casual host"
);
assert.equal(garageQuotaForPlan("not-a-plan").planKey, "casualHost");
assert.equal(garageQuotaForPlan("Semi-pro").planName, "Semi-pro");
assert.equal(garageQuotaForPlan("semiPro").maxPhotos, 100);

const photos = flattenHistoryPhotos([
  {
    id: "set-new",
    title: "2019 Toyota Camry",
    created_at: "2026-08-28T12:00:00.000Z",
    original_urls: ["https://cdn.example/a.jpg", "https://cdn.example/b.jpg"],
    enhanced_urls: ["https://cdn.example/a-e.jpg", "https://cdn.example/b-e.jpg"],
  },
  {
    id: "set-old",
    title: "Tesla Model Y",
    created_at: "2026-08-27T12:00:00.000Z",
    original_urls: ["https://cdn.example/c.jpg"],
    enhanced_urls: ["https://cdn.example/c-e.jpg"],
  },
]);
assert.equal(photos.length, 3);
assert.equal(photos[0]?.displayUrl, "https://cdn.example/b-e.jpg");
assert.equal(photos[1]?.displayUrl, "https://cdn.example/a-e.jpg");
assert.equal(photos[2]?.setId, "set-old");
assert.deepEqual(parseHistoryPhotoId(photos[0]!.id), { setId: "set-new", index: 1 });

const skipped = flattenHistoryPhotos([
  {
    id: "set-empty",
    created_at: "2026-08-28T12:00:00.000Z",
    original_urls: ["https://cdn.example/x.jpg"],
    enhanced_urls: [""],
  },
]);
assert.equal(skipped.length, 0);

const enhancedOnly = flattenHistoryPhotos([
  {
    id: "set-enhanced-only",
    title: "No originals in list payload",
    created_at: "2026-08-28T12:00:00.000Z",
    enhanced_urls: ["https://cdn.example/e1.jpg", "https://cdn.example/e2.jpg"],
  },
]);
assert.equal(enhancedOnly.length, 2);
assert.equal(enhancedOnly[0]?.originalUrl, "https://cdn.example/e2.jpg");
assert.equal(enhancedOnly[0]?.enhancedUrl, "https://cdn.example/e2.jpg");

const compactSlots = compactEnhancedPhotos(["https://cdn.example/e1.jpg", "", "https://cdn.example/e3.jpg"]);
assert.deepEqual(compactSlots, [
  { index: 0, url: "https://cdn.example/e1.jpg" },
  { index: 2, url: "https://cdn.example/e3.jpg" },
]);
const compactPhotos = flattenHistoryPhotos([
  {
    id: "set-compact",
    title: "Sparse slots",
    created_at: "2026-08-28T12:00:00.000Z",
    enhanced_photos: compactSlots,
  },
]);
assert.equal(compactPhotos.length, 2);
assert.equal(compactPhotos[0]?.index, 2);
assert.equal(compactPhotos[1]?.index, 0);

const clerkResumeCopy = {
  id: "c06eff66-1111-4111-8111-111111111111",
  title: "Session 8/28/2026",
  created_at: "2026-08-28T20:00:00.000Z",
  enhanced_photos: [{ index: 0, url: "https://fal.media/files/x86tcTS5xs4bbHocWAXJ3.jpg" }],
};
const clerkOriginalCopy = {
  id: "aaafd401-2222-4222-8222-222222222222",
  title: "tesla Model Y 2024 black",
  created_at: "2026-08-28T18:00:00.000Z",
  enhanced_photos: [{ index: 0, url: "https://fal.media/files/x86tcTS5xs4bbHocWAXJ3.jpg?expires=1" }],
};
assert.equal(getHistoryListDedupeSignature(clerkResumeCopy), getHistoryListDedupeSignature(clerkOriginalCopy));
const clerkDeduped = dedupeHistoryListRowsBySignature([clerkResumeCopy, clerkOriginalCopy]);
assert.equal(clerkDeduped.length, 1);
assert.equal(clerkDeduped[0]?.id, clerkResumeCopy.id);

const distinctClerk = dedupeHistoryListRowsBySignature([
  clerkResumeCopy,
  {
    id: "b71c0a45-3333-4333-8333-333333333333",
    title: "tesla Model 3",
    created_at: "2026-08-28T19:00:00.000Z",
    enhanced_photos: [{ index: 0, url: "https://fal.media/files/HU9Y64KwRWNRuCNlAzxCG.jpg" }],
  },
]);
assert.equal(distinctClerk.length, 2);
const fatHistory = [
  {
    id: "set-fat",
    title: "Fat",
    enhanced_photos: compactEnhancedPhotos(["https://cdn.example/a-e.jpg", "", "https://cdn.example/c-e.jpg"]),
    created_at: "2026-08-28T12:00:00.000Z",
  },
];
assert.equal(fatHistory[0]?.enhanced_photos.length, 2);
assert.ok(
  historyListPayloadBytes(fatHistory) <
    new TextEncoder().encode(
      JSON.stringify({
        sets: [
          {
            id: "set-fat",
            title: "Fat",
            original_urls: ["https://cdn.example/a.jpg", "https://cdn.example/b.jpg", "https://cdn.example/c.jpg"],
            enhanced_urls: ["https://cdn.example/a-e.jpg", "", "https://cdn.example/c-e.jpg"],
            created_at: "2026-08-28T12:00:00.000Z",
          },
        ],
      })
    ).length
);

assert.equal(photoJobNeedsAdvance("done"), false);
assert.equal(photoJobNeedsAdvance("failed"), false);
assert.equal(photoJobNeedsAdvance("queued"), true);
assert.equal(photoJobNeedsAdvance("provider_pending"), true);
assert.equal(photoJobsNeedAdvance([{ status: "done" }, { status: "failed" }]), false);
assert.equal(photoJobsNeedAdvance([{ status: "done" }, { status: "queued" }]), true);

assert.equal(isPhotosSectionPath("/photos"), true);
assert.equal(isPhotosSectionPath("/photos?tab=history"), true);
assert.equal(isPhotosSectionPath("/history/abc"), true);
assert.equal(isPhotosSectionPath("/c/abc"), true);
assert.equal(sessionPath("abc-123"), "/c/abc-123");
assert.equal(isSessionPath("/c/abc-123"), true);
assert.equal(isSessionPath("/home"), false);
assert.equal(sessionIdFromPath("/c/abc-123"), "abc-123");
assert.equal(sessionIdFromPath("/home"), null);
assert.equal(consumeEditReturnPath(), "/home");
assert.equal(isPhotosSectionPath("/garage/abc"), true);
assert.equal(isPhotosSectionPath("/home"), false);
assert.equal(isHistoryListPath("/history"), true);
assert.equal(isHistoryListPath("/uploads"), true);
assert.equal(isHistoryListPath("/history/abc"), false);
assert.equal(isPhotosSectionPath("/uploads"), true);
assert.equal(isGarageNavPath("/garage"), true);
assert.equal(isGarageNavPath("/garage/abc"), true);
assert.equal(isGarageNavPath("/history"), false);

assert.deepEqual(photosTabFetchPlan("garage", null), {
  garage: true,
  history: false,
  folder: false,
});
assert.deepEqual(photosTabFetchPlan("history", null), {
  garage: false,
  history: true,
  folder: false,
});
assert.deepEqual(photosTabFetchPlan("garage", "car-1"), {
  garage: false,
  history: false,
  folder: true,
});
assert.equal(photosGarageCanOverlapAccess("garage", null), true);
assert.equal(photosGarageCanOverlapAccess("history", null), false);
assert.equal(photosGarageCanOverlapAccess("garage", "car-1"), false);
assert.equal(photosDataCanOverlapAccess("garage", null), true);
assert.equal(photosDataCanOverlapAccess("history", null), true);
assert.equal(photosDataCanOverlapAccess("garage", "car-1"), true);
assert.deepEqual(
  photosTabNeedsClientFetch({
    tab: "garage",
    folderId: null,
    skipGarage: true,
    skipHistory: false,
    garageLoaded: true,
    historyLoaded: false,
  }),
  { garage: false, history: false }
);
assert.deepEqual(
  photosTabNeedsClientFetch({
    tab: "history",
    folderId: null,
    skipGarage: false,
    skipHistory: false,
    garageLoaded: true,
    historyLoaded: true,
  }),
  { garage: false, history: false }
);
assert.deepEqual(
  photosTabNeedsClientFetch({
    tab: "history",
    folderId: null,
    skipGarage: false,
    skipHistory: false,
    garageLoaded: true,
    historyLoaded: false,
  }),
  { garage: false, history: true }
);
assert.deepEqual(
  photosTabNeedsClientFetch({
    tab: "garage",
    folderId: "car-1",
    skipGarage: false,
    skipHistory: false,
    garageLoaded: false,
    historyLoaded: false,
  }),
  { garage: false, history: false }
);

const coverPhotos = [
  { id: "p1", coverUrl: "https://cdn.example/first.jpg" },
  { id: "p2", coverUrl: "https://cdn.example/second.jpg" },
];
assert.equal(resolveGarageCoverUrl(coverPhotos, null), "https://cdn.example/first.jpg");
assert.equal(resolveGarageCoverUrl(coverPhotos, "p2"), "https://cdn.example/second.jpg");
assert.equal(resolveGarageCoverUrl(coverPhotos, "missing"), "https://cdn.example/first.jpg");
assert.equal(resolveGarageCoverUrl([], "p1"), null);
assert.deepEqual(
  garageCoverPhotoIds(
    [
      { id: "car-a", cover_photo_id: "p2" },
      { id: "car-b", cover_photo_id: null },
    ],
    [
      { id: "p1", car_id: "car-a" },
      { id: "p2", car_id: "car-a" },
      { id: "p3", car_id: "car-b" },
    ]
  ),
  ["p2", "p3"]
);
assert.deepEqual(
  garageKnownCoverPhotoIds([
    { cover_photo_id: "p2" },
    { cover_photo_id: null },
    { cover_photo_id: "p2" },
    { cover_photo_id: "  " },
  ]),
  ["p2"]
);
assert.deepEqual(
  garageMissingCoverPhotoIds(["p2", "p3"], ["p2"]),
  ["p3"]
);
assert.deepEqual(
  garageMissingCoverPhotoIds(["p2", "p3"], ["p2", "p3"]),
  []
);
assert.deepEqual(
  garageCarIdsNeedingCoverFallback(
    [
      { id: "car-a", cover_photo_id: "p2" },
      { id: "car-b", cover_photo_id: null },
      { id: "car-c", cover_photo_id: "p9" },
    ],
    ["p2"]
  ),
  ["car-b", "car-c"]
);
assert.deepEqual(
  garageCarIdsNeedingCoverFallback(
    [
      { id: "car-a", cover_photo_id: "p2" },
      { id: "car-b", cover_photo_id: "p3" },
    ],
    ["p2", "p3"]
  ),
  []
);
assert.deepEqual(
  garageCoversToPersist(
    [
      { id: "car-a", cover_photo_id: null },
      { id: "car-b", cover_photo_id: "p3" },
      { id: "car-c", cover_photo_id: "" },
    ],
    new Map([
      ["car-a", "p1"],
      ["car-b", "p9"],
      ["car-c", "p4"],
    ])
  ),
  [
    { carId: "car-a", coverPhotoId: "p1" },
    { carId: "car-c", coverPhotoId: "p4" },
  ]
);
assert.deepEqual(
  garageCoversToPersist([{ id: "car-a", cover_photo_id: "p2" }], new Map([["car-a", "p2"]])),
  []
);
assert.equal(
  garageListCanCountFromPhotoIds([
    { cover_photo_id: null },
    { cover_photo_id: "" },
  ]),
  true
);
assert.equal(
  garageListCanCountFromPhotoIds([
    { cover_photo_id: null },
    { cover_photo_id: "p2" },
  ]),
  false
);
assert.equal(garageListCanCountFromPhotoIds([]), false);
assert.equal(
  isMissingGarageListRpc({ code: "PGRST202", message: "Could not find the function" }),
  true
);
assert.equal(isMissingGarageListRpc({ message: "function list_garage_cars_for_user does not exist" }), true);
assert.equal(isMissingGarageListRpc({ message: "Failed to load Garage" }), false);
assert.deepEqual(
  mapGarageListRpcRows([
    {
      id: "car-a",
      title: "Tesla",
      make: "Tesla",
      model: "Model Y",
      year: 2023,
      cover_photo_id: null,
      resolved_cover_photo_id: "p1",
      photo_count: 12,
      cover_url: "https://cdn.example/cover.jpg",
    },
  ]),
  [
    {
      id: "car-a",
      title: "Tesla",
      make: "Tesla",
      model: "Model Y",
      year: 2023,
      coverUrl: "https://cdn.example/cover.jpg",
      photoCount: 12,
    },
  ]
);
assert.deepEqual(
  garageListRpcCoversToPersist([
    {
      id: "car-a",
      title: "Tesla",
      make: "Tesla",
      model: "Model Y",
      year: 2023,
      cover_photo_id: null,
      resolved_cover_photo_id: "p1",
      photo_count: 12,
      cover_url: "https://cdn.example/cover.jpg",
    },
    {
      id: "car-b",
      title: "Civic",
      make: "Honda",
      model: "Civic",
      year: 2020,
      cover_photo_id: "p3",
      resolved_cover_photo_id: "p3",
      photo_count: 4,
      cover_url: "https://cdn.example/civic.jpg",
    },
  ]),
  [{ carId: "car-a", coverPhotoId: "p1" }]
);
{
  const listed = [
    { id: "car-a", cover_photo_id: "p2" },
    { id: "car-b", cover_photo_id: "p3" },
  ];
  const photos = [
    { id: "p1", car_id: "car-a" },
    { id: "p2", car_id: "car-a" },
    { id: "p3", car_id: "car-b" },
  ];
  assert.deepEqual(
    garageMissingCoverPhotoIds(garageCoverPhotoIds(listed, photos), garageKnownCoverPhotoIds(listed)),
    []
  );
}

const bulkyGaragePhotos = Array.from({ length: 200 }, (_, index) => ({
  id: `p${index}`,
  car_id: `c${index % 10}`,
  original_url: `https://cdn.example/${"o".repeat(160)}-${index}.jpg`,
  enhanced_url: `https://cdn.example/${"e".repeat(160)}-${index}.jpg`,
}));
const garageCars = Array.from({ length: 10 }, (_, index) => ({
  id: `c${index}`,
  cover_photo_id: null as string | null,
}));
const coverOnlyIds = garageCoverPhotoIds(garageCars, bulkyGaragePhotos);
const fullGarageJsonBytes = JSON.stringify(bulkyGaragePhotos).length;
const slimGarageJsonBytes = JSON.stringify({
  ids: bulkyGaragePhotos.map(({ id, car_id }) => ({ id, car_id })),
  covers: bulkyGaragePhotos.filter((photo) => coverOnlyIds.includes(photo.id)),
}).length;
assert.equal(coverOnlyIds.length, 10);
assert.ok(
  slimGarageJsonBytes * 3 < fullGarageJsonBytes,
  `Garage cover payload ${slimGarageJsonBytes} should be far smaller than ${fullGarageJsonBytes}`
);

const fullHistoryJson = JSON.stringify({
  sets: [
    {
      id: "set-1",
      title: "Car",
      original_urls: ["https://cdn.example/original-aaaaaaaaaaaaaaaa.jpg"],
      enhanced_urls: ["https://cdn.example/enhanced-bbbbbbbbbbbbbbbb.jpg"],
      created_at: "2026-08-28T12:00:00.000Z",
    },
  ],
});
const slimHistoryJson = JSON.stringify({
  sets: [
    {
      id: "set-1",
      title: "Car",
      enhanced_urls: ["https://cdn.example/enhanced-bbbbbbbbbbbbbbbb.jpg"],
      created_at: "2026-08-28T12:00:00.000Z",
    },
  ],
});
assert.ok(slimHistoryJson.length < fullHistoryJson.length);
assert.equal(historyPhotoResultsPath("set-new"), "/c/set-new");
assert.equal(garageCarResultsPath("car-1"), "/c/car-1");
assert.deepEqual(
  garagePhotosToResults([
    { original_url: "https://cdn.example/orig.jpg", enhanced_url: "https://cdn.example/enh.jpg" },
    { original_url: null, enhanced_url: null },
  ]),
  [{ url: "https://cdn.example/orig.jpg", enhanced: "https://cdn.example/enh.jpg", shotId: undefined }]
);
assert.deepEqual(
  garagePhotosToResults([
    {
      original_url: "https://cdn.example/garage-copy.jpg",
      enhanced_url: "https://cdn.example/garage-enh.jpg",
      source_original_url: "https://cdn.example/source-orig.jpg",
      source_enhanced_url: "https://cdn.example/source-enh.jpg",
    },
  ]),
  [{ url: "https://cdn.example/source-orig.jpg", enhanced: "https://cdn.example/source-enh.jpg", shotId: undefined }]
);
assert.equal(toolListHeaderTitle("/history"), "Uploads");
assert.equal(toolListHeaderTitle("/uploads"), "Uploads");
assert.equal(toolListHeaderTitle("/garage"), "Garage");
assert.equal(toolListHeaderTitle("/locations"), "Locations");
assert.equal(toolListHeaderTitle("/studio"), "Studio");
assert.equal(toolListHeaderTitle("/lighting"), "Lighting");
assert.equal(toolListHeaderTitle("/examples"), "Examples");
assert.equal(toolListHeaderTitle("/home"), null);
assert.equal(isToolHomePath("/home"), true);
assert.equal(isToolHomePath("/history"), false);

const garageCover =
  "https://example.supabase.co/storage/v1/object/public/photos/garage/user/car/photo-enhanced.png";
assert.equal(isGaragePublicPhotoUrl(garageCover), true);
assert.equal(
  getHistoryListThumbnailUrl(garageCover),
  `/api/thumb?url=${encodeURIComponent(garageCover)}&w=480&q=72`
);
const falHistory = "https://v3b.fal.media/files/b/abc/photo.png";
assert.equal(
  getHistoryListThumbnailUrl(falHistory),
  `/api/thumb?url=${encodeURIComponent(falHistory)}&w=480&q=72`
);
assert.equal(getFilmstripThumbnailUrl(""), "");
assert.equal(getFilmstripThumbnailUrl("blob:http://localhost/1"), "blob:http://localhost/1");
assert.equal(getFilmstripThumbnailUrl("data:image/png;base64,abc"), "data:image/png;base64,abc");
assert.equal(
  getFilmstripThumbnailUrl(falHistory),
  `/api/thumb?url=${encodeURIComponent(falHistory)}&w=480&q=72`
);
assert.equal(
  getResultsScreenPreviewUrl(garageCover, { width: 1600, quality: 100 }),
  `/api/image-preview?url=${encodeURIComponent(garageCover)}&w=1600&q=100`
);

assert.equal(
  toPublicApiError("<html><title>522</title></html>", "Could not load Garage"),
  "Your database took too long to respond. Try again in a moment."
);
assert.equal(
  toPublicApiError("column garage_cars.cover_photo_id does not exist", "Could not load Garage"),
  "column garage_cars.cover_photo_id does not exist"
);
assert.equal(toPublicApiError("", "Could not load Garage"), "Could not load Garage");

assert.equal(isPhotoSetId("e841600c-58eb-4ed1-848d-885c01c01786"), true);
assert.equal(isPhotoSetId("not-a-set"), false);
assert.equal(
  shouldFetchPhotoSetResume("e841600c-58eb-4ed1-848d-885c01c01786", {
    set: { id: "e841600c-58eb-4ed1-848d-885c01c01786" },
  }),
  false
);
assert.equal(
  shouldFetchPhotoSetResume("e841600c-58eb-4ed1-848d-885c01c01786", null),
  true
);
assert.equal(
  shouldFetchPhotoSetResume("e841600c-58eb-4ed1-848d-885c01c01786", {
    error: "Could not load this session.",
  }),
  false
);
assert.equal(
  shouldFetchPhotoSetRestore("e841600c-58eb-4ed1-848d-885c01c01786", {
    set: { id: "e841600c-58eb-4ed1-848d-885c01c01786" },
  }),
  false
);
assert.equal(shouldFetchPhotoSetRestore(null, { set: { id: "e841600c-58eb-4ed1-848d-885c01c01786" } }), false);

assert.equal(shouldMountHomeEditor({ hasResumeSeed: false, draftStage: "idle", hasStoredActiveSet: false }), false);
assert.equal(shouldMountHomeEditor({ hasResumeSeed: true, draftStage: "idle", hasStoredActiveSet: false }), true);
assert.equal(shouldMountHomeEditor({ hasResumeSeed: false, draftStage: "editing", hasStoredActiveSet: false }), false);
assert.equal(shouldMountHomeEditor({ hasResumeSeed: false, draftStage: "idle", hasStoredActiveSet: true }), false);
assert.equal(idleHomeFallbackKind(false), "examples");
assert.equal(idleHomeFallbackKind(true), "examples");

assert.equal(isGenericSetTitle("Untitled"), true);
assert.equal(isGenericSetTitle("untitled session"), true);
assert.equal(isGenericSetTitle("Session Aug 31, 2026"), true);
assert.equal(isGenericSetTitle("Tesla Model Y White"), false);
assert.equal(isTransientSetTitle("Analyzing..."), true);
assert.equal(isTransientSetTitle("Ford Thunderbird 1957 light blue"), false);
assert.equal(isListablePhotoSetRow({ title: "Ford Thunderbird 1957 light blue" }), true);
assert.equal(isListablePhotoSetRow({ title: "Untitled" }), false);
assert.equal(isListablePhotoSetRow({ title: "Untitled", enhanced_count: 1 }), true);
assert.equal(getPreferredSetTitle({ title: "Session Aug 31, 2026" }), "Untitled");
assert.equal(getPreferredSetTitle({ title: "Tesla Model 3" }), "Tesla Model 3");

{
  const src = (rel: string) => readFileSync(resolve(rel), "utf8");
  const homeEntry = src("components/home-tool-entry.tsx");
  assert.equal(homeEntry.includes("@/components/home-dashboard"), false);
  assert.equal(homeEntry.includes("@/components/car-photo-upload\""), false);
  assert.match(homeEntry, /CarPhotoUploadLazy/);
  assert.match(homeEntry, /idleSlot/);
  assert.match(homeEntry, /addPhotos\?\.draftStage \?\? "idle"/);

  const lazyEditor = src("components/car-photo-upload-lazy.tsx");
  assert.match(lazyEditor, /ssr:\s*false/);
  assert.match(lazyEditor, /webpackPrefetch:\s*false/);
  assert.match(lazyEditor, /webpackPreload:\s*false/);

  const homePage = src("app/(tool)/home/page.tsx");
  const homeDefault = homePage.slice(homePage.indexOf("export default"));
  assert.match(homeDefault, /<Suspense/);
  assert.doesNotMatch(homeDefault, /requireToolPageAccess/);
  assert.match(homeDefault, /<HomeDashboard/);
  assert.match(homePage, /<HomeToolEntry idleSlot=\{<HomeDashboard \/>\} \/>/);
  assert.match(homePage, /<HomeAccessGate/);
  assert.doesNotMatch(homePage, /loadPhotoSetWithJobsForClerk/);
  assert.doesNotMatch(homePage, /redirect\(`\/c\/\$\{resumeId\}`\)/);
  assert.match(src("app/(tool)/home/loading.tsx"), /<HomeDashboard/);
  assert.doesNotMatch(src("app/(tool)/home/loading.tsx"), /idleHomeFallbackKind/);
  assert.match(homeEntry, /fetchToolMe/);

  const photosPage = src("app/(tool)/photos/page.tsx");
  const photosDefault = photosPage.slice(photosPage.indexOf("export default"));
  assert.match(photosDefault, /redirect\("\/garage"\)/);
  assert.match(photosPage, /redirect\("\/uploads"\)/);
  assert.match(photosPage, /redirect\(`\/c\/\$\{encodeURIComponent\(params\.folder\.trim\(\)\)\}`\)/);

  const garagePage = src("app/(tool)/garage/page.tsx");
  assert.match(garagePage, /PhotosSectionPage/);
  assert.match(garagePage, /section="garage"/);

  const historyList = src("app/(tool)/history/page.tsx");
  assert.match(historyList, /redirect\("\/uploads"\)/);
  assert.doesNotMatch(historyList, /PhotosSectionPage/);

  const uploadsList = src("app/(tool)/uploads/page.tsx");
  assert.match(uploadsList, /PhotosSectionPage/);
  assert.match(uploadsList, /section="history"/);

  assert.match(src("app/(tool)/photos-section.tsx"), /loadPhotosOverlapped/);
  assert.match(src("lib/photos-bootstrap.ts"), /listGarageCarsForClerkUser/);
  assert.match(src("lib/photos-bootstrap.ts"), /listHistoryPhotoSetsForClerk/);
  assert.match(src("lib/photos-bootstrap.ts"), /getGarageCarForClerkUser/);
  assert.match(src("lib/photos-bootstrap.ts"), /loadPhotosOverlapped/);

  const historyDetail = src("app/(tool)/history/[id]/page.tsx");
  assert.match(historyDetail, /sessionPath/);
  assert.match(historyDetail, /redirect/);

  const sessionPage = src("app/(tool)/c/[id]/page.tsx");
  assert.match(sessionPage, /CarPhotoUploadLazy/);
  assert.match(sessionPage, /PublicResultsView/);
  assert.match(sessionPage, /loadPhotoSetWithJobsForClerk/);
  assert.match(sessionPage, /GarageCarResultsView/);
  assert.match(sessionPage, /getGarageCar/);
  assert.equal((sessionPage.match(/<CarPhotoUploadLazy/g) ?? []).length, 2);

  assert.match(src("proxy.ts"), /"\/c\(\.\*\)"/);
  assert.match(src("proxy.ts"), /"\/uploads\(\.\*\)"/);
  assert.match(src("proxy.ts"), /"\/locations"/);
  assert.match(src("components/tool-nav-drawer.tsx"), />Recents</);
  assert.doesNotMatch(src("components/tool-nav-drawer.tsx"), /href="\/history"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/uploads"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/locations"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/studio"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/lighting"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/examples"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /isGenericSetTitle/);
  assert.match(src("components/tool-shell.tsx"), /useDesktopSidebarOpen\(\)/);
  assert.match(src("components/tool-shell.tsx"), /prefetchSidebarRecents/);
  assert.match(src("components/tool-shell.tsx"), /<DropdownMenu/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /aria-label="Download size"/);
  assert.match(src("components/tool-shell.tsx"), /<ToolNavDrawer desktopCredits=\{credits\}/);
  assert.match(src("components/tool-shell.tsx"), /justify-start/);
  assert.match(src("components/tool-nav-drawer.tsx"), /PHOTO_SETS_CHANGED_EVENT/);
  assert.match(src("components/tool-nav-drawer.tsx"), /aria-label="Reload page"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /window\.location\.reload/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/home"/);
  assert.match(src("components/car-photo-upload.tsx"), /snap-x snap-mandatory/);
  assert.match(src("components/car-photo-upload.tsx"), /notifyPhotoSetsChanged/);
  assert.match(src("components/car-photo-upload.tsx"), /isTransientSetTitle/);
  assert.match(src("lib/history-photo-sets.ts"), /isListablePhotoSetRow/);
  assert.doesNotMatch(src("components/tool-nav-drawer.tsx"), /autoClose/);
  assert.match(src("components/tool-nav-drawer.tsx"), /prefetchSidebarRecents/);
  assert.match(src("components/tool-nav-drawer.tsx"), /shoturo-sidebar-recents-v1/);
  assert.doesNotMatch(src("components/tool-nav-drawer.tsx"), /if \(forceClosed\)/);
  assert.match(src("lib/seo/redirects.ts"), /\/history\/:id/);
  assert.match(src("lib/seo/redirects.ts"), /\/garage\/:id/);
  assert.match(src("components/car-photo-upload.tsx"), /sessionPath/);
  assert.match(src("components/car-photo-upload.tsx"), /EditorOptionsToolbar/);
  assert.match(src("components/car-photo-upload.tsx"), /variant="toolbar"/);
  assert.match(src("components/car-photo-upload.tsx"), /flex shrink-0 justify-center px-3 py-3/);
  assert.match(src("components/car-photo-upload.tsx"), /<PhotoFilmstrip/);
  assert.match(src("components/car-photo-upload.tsx"), /canAddPhotos=\{photos\.length < maxPhotosInSet\}/);
  const uploadSrc = src("components/car-photo-upload.tsx");
  const resultsCall = uploadSrc.slice(uploadSrc.indexOf("<DeferredResultsSection"));
  assert.doesNotMatch(resultsCall, /onAddPhotos/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /1 \/ \$\{photos\.length\}/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /underline.*Add photos|Add photos.*underline/);
  assert.match(src("components/photo-filmstrip.tsx"), /aria-label="Add photos"/);
  assert.match(src("components/photo-filmstrip.tsx"), /Boolean\(onAddPhotos\) && canAddPhotos/);
  assert.doesNotMatch(src("components/photo-filmstrip.tsx"), /bg-background/);
  assert.doesNotMatch(src("components/results-section.tsx"), /border-t border-border bg-background/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /border-t border-border bg-background/);
  assert.match(src("components/tool-shell.tsx"), /headerState.type === "edition" \|\| headerState.type === "results"/);
  assert.match(src("components/tool-shell.tsx"), /function SessionTitle/);
  assert.match(src("components/tool-shell.tsx"), /TITLE_LONG_PRESS_MS = 500/);
  assert.match(src("components/tool-shell.tsx"), /\[@media\(hover:hover\)\]:hover:underline/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /Pencil/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /You selected/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /fit in this set/);
  assert.match(src("components/car-photo-upload.tsx"), /toAdd\.slice\(0, slotsLeft\)/);
  assert.match(src("components/car-photo-upload.tsx"), /onEditTitle: openEditTitle/);
  assert.match(src("components/garage-car-results-view.tsx"), /onEditTitle:/);
  assert.match(src("components/garage-car-results-view.tsx"), /carId/);
  assert.match(src("components/garage-car-results-view.tsx"), /TitleRenameDialog/);
  assert.match(src("components/session-results-view.tsx"), /TitleRenameDialog/);
  assert.match(src("components/title-rename-dialog.tsx"), /Update the name shown for this car/);
  assert.match(src("components/car-photo-upload.tsx"), /for \(const file of preparedFiles\)/);
  assert.match(src("lib/photo-display-url.ts"), /export function getFilmstripThumbnailUrl/);
  assert.match(src("components/results-section.tsx"), /<PhotoFilmstrip/);
  assert.match(src("components/results-section.tsx"), /toFilmstripItems\(setPhotos/);
  assert.match(src("components/results-section.tsx"), /canAddPhotos=\{canAddPhotos\}/);
  assert.doesNotMatch(src("components/results-section.tsx"), /1 \/ \{enhancedPhotos\.length\}/);
  assert.doesNotMatch(src("components/results-section.tsx"), /from ["']@\/components\/lazy-mount["']/);
  assert.match(src("components/car-photo-upload.tsx"), /queuePhotoSetPersist\(persistable\)/);
  assert.match(src("components/car-photo-upload.tsx"), /res.status !== 404/);
  assert.match(src("components/car-photo-upload.tsx"), /view === "edition" && photos.length === 0/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /createOnly && photos.length === 0/);
  assert.match(src("components/car-photo-upload.tsx"), /if \(!photo\?\.url\) return photo/);
  assert.match(src("components/car-photo-upload.tsx"), /if \(!activePhoto\?\.url\)/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /w-\[340px\]/);
  assert.match(sessionPage, /createOnly/);
  assert.match(src("components/add-photos-trigger.tsx"), /createDraftPhotoSet/);
  assert.match(src("components/add-photos-trigger.tsx"), /newPhotoSetId/);
  assert.match(src("components/add-photos-trigger.tsx"), /router.push\(sessionPath\(id\)\)/);
  assert.match(src("components/add-photos-trigger.tsx"), /newSession: true/);
  assert.match(src("components/add-photos-trigger.tsx"), /rememberEditReturnPath/);
  assert.match(src("components/photos-screen.tsx"), /newPhotoSetId/);
  assert.match(src("components/tool-shell.tsx"), /Download\n/);
  assert.match(src("components/tool-shell.tsx"), /Improve/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /aria-label="Close"/);
  assert.match(src("components/results-section.tsx"), /ViewModeToolbar/);
  assert.doesNotMatch(src("components/results-section.tsx"), /w-\[340px\]/);
  assert.match(src("lib/create-draft-session.ts"), /original_urls: \[\]/);
  assert.match(src("lib/create-draft-session.ts"), /body.id = id.trim/);
  assert.match(src("lib/photo-set-title.ts"), /isGenericSetTitle/);
  assert.doesNotMatch(src("components/home-recent-sessions.tsx"), /Session \$\{/);
  assert.match(src("components/garage-car-results-view.tsx"), /onDownload: \(preset\) =>/);
  assert.match(src("components/garage-car-results-view.tsx"), /onShare:/);
  assert.match(src("components/garage-car-results-view.tsx"), /ShareModal/);
  assert.match(src("lib/share-photo-set.ts"), /loadPublicGarageCarShare/);
  assert.match(src("lib/share-photo-set.ts"), /export async function loadPublicShare/);
  assert.match(src("app/(tool)/c/[id]/page.tsx"), /loadPublicShare/);
  assert.doesNotMatch(src("app/(tool)/c/[id]/page.tsx"), /loadPublicShareSet/);
  assert.match(src("app/(marketing)/share/[id]/page.tsx"), /loadPublicShare/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /<Download /);
  assert.doesNotMatch(src("components/garage-car-results-view.tsx"), /onClose: close/);
  assert.match(src("components/share-modal.tsx"), /Copy this link to open the same session/);

  const creditsBadge = src("components/credits-badge.tsx");
  assert.match(creditsBadge, /BuyMorePhotosDialog/);
  assert.doesNotMatch(creditsBadge, /from "@\/components\/buy-more-photos-form"/);

  const garagePersist = src("lib/garage-persist.ts");
  assert.match(garagePersist, /list_garage_cars_for_user/);
  assert.match(garagePersist, /list_garage_cars_for_clerk_user/);
  assert.match(garagePersist, /get_garage_folder_for_clerk_user/);
  assert.match(garagePersist, /getGarageCarForClerkUser/);
  assert.match(garagePersist, /listGarageCarsViaClerkRpc/);
  assert.match(garagePersist, /listGarageCarsViaRpc/);
  assert.match(garagePersist, /isMissingGarageListRpc/);
  assert.match(src("lib/garage.ts"), /list_history_photo_sets_for_clerk_user/);
  assert.match(src("lib/garage.ts"), /load_photo_set_for_clerk_user/);
  assert.match(src("lib/garage.ts"), /list_photo_jobs_client_for_clerk_user/);
  assert.match(src("lib/history-photo-sets.ts"), /list_history_photo_sets_for_clerk_user/);
  assert.match(src("lib/photo-set-load.ts"), /load_photo_set_for_clerk_user/);
  assert.match(src("lib/photo-jobs.ts"), /list_photo_jobs_client_for_clerk_user/);
  assert.match(src("lib/tool-overlapped-read.ts"), /requireToolApiAccess/);
  assert.match(src("app/api/garage/route.ts"), /loadToolApiWithClerkRead/);
  assert.match(src("app/api/photo-sets/route.ts"), /listHistoryPhotoSetsForClerk/);
  assert.match(src("app/api/photo-sets/[id]/route.ts"), /loadPhotoSetWithJobsForClerk/);
  assert.match(src("app/api/garage/[id]/route.ts"), /getGarageCarForClerkUser/);
  assert.match(src("app/api/photo-jobs/route.ts"), /listPhotoJobsForClientForClerk/);
  assert.doesNotMatch(src("app/api/photo-jobs/route.ts"), /from ["']@fal-ai\/client["']/);
  assert.doesNotMatch(
    src("app/api/photo-jobs/route.ts"),
    /action === "cancel"[\s\S]*listPhotoJobsForClient/
  );
  assert.match(src("lib/photo-jobs.ts"), /syncPhotoSetFromJobs\(photoSetId, userId, jobs\)/);
  assert.match(src("lib/photo-jobs.ts"), /fal\.queue\.cancel/);
  assert.match(src("supabase/migrations/019_clerk_keyed_tool_reads.sql"), /list_history_photo_sets_for_clerk_user/);
  assert.match(src("supabase/migrations/020_slim_history_clerk_list.sql"), /enhanced_photos jsonb/);
  assert.match(
    src("supabase/migrations/021_enable_rls_public_tables.sql"),
    /alter table if exists public\.affiliate_commissions enable row level security/
  );
  assert.doesNotMatch(src("lib/history-photo-sets.ts"), /listSelectWithSummary[\s\S]*original_urls/);
  assert.match(src("lib/history-photo-sets.ts"), /dedupeHistoryListRowsBySignature/);
  assert.match(src("lib/photo-set-write.ts"), /after\(\(\) =>/);
  assert.match(src("lib/photo-set-write.ts"), /insertPhotoSetForUser/);
  assert.match(src("lib/photo-set-write.ts"), /\.select\("id"\)/);
  assert.match(src("app/api/photo-sets/route.ts"), /insertPhotoSetForUser/);
  assert.match(src("app/api/photo-sets/route.ts"), /loadToolApiWithJson/);
  assert.match(src("app/api/photo-jobs/route.ts"), /createSet/);
  assert.match(src("app/api/photo-jobs/route.ts"), /insertPhotoSetForUser/);
  assert.match(src("app/api/upload/route.ts"), /mapPool\(normalizedFiles, 3/);
  assert.match(src("app/api/upload/route.ts"), /loadToolApiWithFormData/);
  assert.match(src("app/api/detect-car/route.ts"), /loadToolApiWithJson/);
  assert.match(src("components/car-photo-upload.tsx"), /formData.append\("files", file, file.name\)/);
  assert.match(src("components/car-photo-upload.tsx"), /One file per request/);
  assert.match(src("components/car-photo-upload.tsx"), /requestPhotoAnalysisBatch/);
  assert.match(src("components/car-photo-upload.tsx"), /createSet/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /UPLOAD_BATCH_SIZE/);
  assert.match(src("components/car-photo-upload.tsx"), /if \(hadSet\) await queuePhotoSetPersist/);
  assert.match(src("lib/history-photo-sets.ts"), /enhanced_photos/);
  assert.match(src("lib/history-photos.ts"), /compactEnhancedPhotos/);
  assert.match(src("components/home-tool-entry.tsx"), /getCachedToolMe/);
  assert.match(src("components/credits-badge.tsx"), /seedToolMeFromUser/);
  assert.match(src("components/credits-badge.tsx"), /if \(isLoaded && !isSignedIn\) return null/);
  assert.match(garagePersist, /Promise\.all\(\[\s*selectGaragePhotoCarIds/);
  assert.match(garagePersist, /garageCarIdsNeedingCoverFallback/);
  assert.match(garagePersist, /garageCoversToPersist/);
  assert.match(garagePersist, /garageListCanCountFromPhotoIds/);
  assert.match(garagePersist, /persistResolvedGarageCovers/);
  assert.match(garagePersist, /carPatch\.cover_photo_id = firstPhotoId/);
  assert.match(garagePersist, /getGarageCar\(options\.userId, carId, \{ fields: "grid" \}\)/);
  assert.match(garagePersist, /Promise\.all\(\[carQuery, photosQuery\]\)/);
  const photosScreen = src("components/photos-screen.tsx");
  assert.match(photosScreen, /title=\{tab === "history" \? "Uploads" : "Garage"\}/);
  assert.match(photosScreen, /max-w-6xl/);
  assert.match(photosScreen, /md:grid-cols-4/);
  assert.doesNotMatch(photosScreen, /h-\[3px\] bg-foreground/);
  assert.doesNotMatch(photosScreen, /grid grid-cols-2">/);
  assert.doesNotMatch(photosScreen, /md:grid-cols-3 lg:grid-cols-4/);
  assert.doesNotMatch(photosScreen, /rounded-2xl/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /text-brand/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /rounded-\[100px\]/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /absolute top-4 right-4/);
  assert.match(src("components/tool-shell.tsx"), /ToolNavDrawer/);
  assert.match(src("components/tool-nav-drawer.tsx"), /href: "\/garage"/);
  assert.doesNotMatch(src("components/tool-nav-drawer.tsx"), /href="\/photos"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /variant="sidebar"/);
  assert.match(src("app/(tool)/layout.tsx"), /ServerCreditsBadge compact/);
  assert.match(src("components/photos-screen.tsx"), /ToolPageHeader/);
  assert.match(src("app/(tool)/billing/page.tsx"), /ToolPageHeader/);
  assert.match(src("app/globals.css"), /--sidebar: #FAFAFA/);
  assert.doesNotMatch(src("components/tool-nav-drawer.tsx"), /text-brand/);
  assert.doesNotMatch(src("app/(tool)/layout.tsx"), /border-brand/);
  assert.doesNotMatch(src("components/home-dashboard.tsx"), /HomeExamplesShowcase/);
  assert.match(src("components/home-dashboard.tsx"), /HomeStarterBoard/);
  assert.doesNotMatch(src("components/home-dashboard.tsx"), /HomeExamplesGallery/);
  assert.doesNotMatch(src("lib/tool-chrome.ts"), /toolPageTitle/);
  assert.match(src("components/tool-nav-drawer.tsx"), /SquarePen/);
  assert.match(src("components/tool-nav-drawer.tsx"), /aria-label="Edit photos"/);
  assert.match(src("components/tool-nav-drawer.tsx"), /ToolDesktopSidebar/);
  assert.match(src("components/tool-nav-drawer.tsx"), /w-56/);
  assert.match(src("components/tool-shell.tsx"), /ToolDesktopSidebar/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /logotipo\.png/);
  assert.match(src("components/tool-shell.tsx"), /toolListHeaderTitle/);
  assert.match(src("components/ui/dialog.tsx"), /bg-black\/50/);
  assert.doesNotMatch(src("components/user-menu.tsx"), /Credit\n/);
  assert.doesNotMatch(src("components/user-menu.tsx"), />Pricing</);
  assert.match(src("components/user-menu.tsx"), /Affiliate/);
  assert.doesNotMatch(src("components/user-menu.tsx"), /affiliateEligible/);
  assert.doesNotMatch(src("components/photos-screen.tsx"), /formatGarageQuotaLine/);
  assert.match(src("app/(tool)/garage/[id]/page.tsx"), /sessionPath/);
  assert.match(src("app/(tool)/garage/[id]/page.tsx"), /redirect/);
  assert.doesNotMatch(src("app/(tool)/garage/[id]/page.tsx"), /GarageCarResultsView/);
  assert.doesNotMatch(src("app/(tool)/garage/[id]/page.tsx"), /PhotosSectionPage/);
  assert.doesNotMatch(src("components/tool-shell.tsx"), /toolPageTitle/);
  assert.doesNotMatch(src("app/(tool)/billing/page.tsx"), /tracking-widest/);
  assert.doesNotMatch(src("components/credits-badge.tsx"), /photos left<\/Button>/);
  assert.doesNotMatch(photosScreen, /from ["']@\/lib\/datadog-product["']/);
  assert.match(photosScreen, /from ["']@\/lib\/datadog-product-lazy["']/);
  assert.match(src("lib/datadog-product-lazy.ts"), /webpackPrefetch:\s*false/);
  assert.match(photosScreen, /const EAGER_ITEMS = 4/);
  assert.match(photosScreen, /photosTabNeedsClientFetch/);
  assert.match(photosScreen, /webpackPrefetch:\s*false/);
  assert.doesNotMatch(photosScreen, /from ["']@\/components\/history-photo-sheet["']/);
  assert.doesNotMatch(photosScreen, /from ["']@\/components\/folder-actions-sheet["']/);
  assert.doesNotMatch(photosScreen, /from ["']@\/components\/set-cover-sheet["']/);
  assert.match(photosScreen, /\{activePhoto && !moveOpen \?/);
  assert.match(photosScreen, /\{folderSheetOpen \?/);
  assert.match(photosScreen, /\{coverTargetId \?/);
  assert.match(photosScreen, /\{moveOpen \?/);
  assert.match(photosScreen, /GarageCardOverflow/);
  assert.match(photosScreen, /hidden md:inline-flex/);
  assert.match(photosScreen, /TitleRenameDialog/);
  assert.match(photosScreen, /DropdownMenuTrigger/);

  assert.doesNotMatch(src("instrumentation-client.ts"), /@heycatch\/sdk/);
  assert.doesNotMatch(src("instrumentation-client.ts"), /@datadog\/browser-rum/);
  assert.match(src("instrumentation-client.ts"), /webpackPrefetch:\s*false/);
  assert.doesNotMatch(src("app/layout.tsx"), /from ["']@\/components\/datadog-route-tracker["']/);
  assert.doesNotMatch(src("app/layout.tsx"), /from ["']@\/components\/attribution-datadog-sync["']/);
  assert.match(src("app/layout.tsx"), /DatadogRuntimeLazy/);
  assert.doesNotMatch(src("lib/datadog-product.ts"), /from ["']@datadog\/browser-rum["']/);
  assert.doesNotMatch(src("lib/datadog-rum-init.ts"), /from ["']@datadog\/browser-rum["']/);
  assert.match(src("lib/datadog-browser.ts"), /webpackPrefetch:\s*false/);
  assert.match(src("components/datadog-runtime-lazy.tsx"), /webpackPrefetch:\s*false/);
  assert.doesNotMatch(src("components/attribution-first-touch.tsx"), /datadog-product|datadog-rum-init|@datadog\/browser-rum/);
  assert.match(src("lib/photo-set-load.ts"), /SET_CONTEXT_CLIENT_KEYS/);
  assert.match(src("lib/photo-jobs.ts"), /return toClientJobs\(jobs\)/);
  assert.doesNotMatch(src("lib/photo-jobs.ts"), /\n\s+jobs = await listPhotoJobsFull/);
  assert.doesNotMatch(src("components/car-photo-upload.tsx"), /ensureActivePhotoSetId/);
  assert.doesNotMatch(src("components/heycatch-identity.tsx"), /from ["']@heycatch\/sdk["']/);
  assert.doesNotMatch(src("components/heycatch-identity.tsx"), /from ["']@\/lib\/heycatch-browser["']/);
  assert.match(src("components/heycatch-identity.tsx"), /webpackPrefetch:\s*false/);
  assert.match(src("app/(tool)/layout.tsx"), /HeyCatchIdentityLazy/);
  assert.doesNotMatch(src("app/(tool)/layout.tsx"), /from ["']@\/components\/heycatch-identity["']/);
  assert.doesNotMatch(src("app/not-found.tsx"), /HeyCatchIdentity|@\/components\/header|@\/components\/footer/);
  assert.doesNotMatch(src("app/(marketing)/layout.tsx"), /from ["']@\/components\/heycatch-identity["']/);
  assert.match(src("app/(marketing)/layout.tsx"), /HeyCatchIdentityLazy/);
  assert.doesNotMatch(src("app/sign-in/[[...sign-in]]/layout.tsx"), /from ["']@\/components\/heycatch-identity["']/);
  assert.doesNotMatch(src("app/sign-up/[[...sign-up]]/layout.tsx"), /from ["']@\/components\/heycatch-identity["']/);
  assert.match(src("components/heycatch-identity-lazy.tsx"), /webpackPrefetch:\s*false/);
  assert.match(src("lib/photo-set-load.ts"), /slimPhotoSetForClient/);
  assert.match(src("lib/photos-initial.ts"), /toFolderGridPhotos/);
  assert.match(src("app/api/garage/[id]/route.ts"), /toFolderGridPhotos/);
  assert.match(src("lib/heycatch-browser.ts"), /webpackPrefetch:\s*false/);
  assert.match(src("lib/heycatch-browser.ts"), /webpackPreload:\s*false/);
  assert.match(src("lib/photo-display-url.ts"), /HISTORY_GRID_THUMB_WIDTH = 480/);
  assert.match(src("components/home-examples-gallery.tsx"), /priority=\{index < 2\}/);
  assert.doesNotMatch(src("components/home-dashboard.tsx"), /^["']use client["']/m);
  assert.doesNotMatch(src("components/home-examples-gallery.tsx"), /^["']use client["']/m);
  assert.doesNotMatch(src("components/home-dashboard.tsx"), /from ["']@\/components\/home-examples-showcase["']/);
  assert.match(src("components/home-dashboard-client.tsx"), /["']use client["']/);
  assert.match(src("components/car-photo-upload.tsx"), /HomeDashboardClient/);
  assert.match(src("components/home-dashboard-client.tsx"), /HomeStarterBoard/);
  assert.match(src("components/home-starter-row.tsx"), /View more/);
  assert.match(src("components/home-starter-row.tsx"), /overflow-x-auto/);
  assert.match(src("components/home-starter-row.tsx"), /ChevronRight/);
  assert.doesNotMatch(src("components/home-starter-row.tsx"), /setPointerCapture/);
  assert.doesNotMatch(src("components/home-starter-row.tsx"), /suppressClick/);
  assert.doesNotMatch(src("components/home-starter-row.tsx"), /addEventListener\("wheel"/);
  assert.doesNotMatch(src("components/home-starter-row.tsx"), /cursor-grab/);
  assert.doesNotMatch(src("components/tool-nav-drawer.tsx"), /useState<SidebarRecentSet\[\]>\(readCachedRecents\)/);
  assert.match(src("components/tool-nav-drawer.tsx"), /useState<SidebarRecentSet\[\]>\(\[\]\)/);
  assert.match(src("app/(tool)/locations/page.tsx"), /section="locations"/);
  assert.match(src("app/(tool)/studio/page.tsx"), /section="studio"/);
  assert.match(src("app/(tool)/lighting/page.tsx"), /section="lighting"/);
  assert.match(src("app/(tool)/examples/page.tsx"), /section="examples"/);
  assert.match(src("components/home-starter-card.tsx"), /Start edit with/);
  assert.match(src("components/home-starter-card.tsx"), /data-quick-action/);
  assert.doesNotMatch(src("lib/home-starter-catalog.ts"), /if \(card\.kind === "example"\) return/);
  assert.match(src("lib/home-starter-catalog.ts"), /card\.kind === "example"/);
  assert.match(src("lib/home-starter-catalog.ts"), /queuePendingHomeStarterSelection/);
  assert.match(src("components/car-photo-upload.tsx"), /getPreferredCreateEditSelection/);
  assert.match(src("components/car-photo-upload.tsx"), /applyEmptyDraftStarterSelectionRef/);
  assert.match(src("components/car-photo-upload.tsx"), /useLayoutEffect/);
  assert.match(src("components/before-after-slider.tsx"), /beforeAlt \?\? beforeLabel/);
  assert.match(src("lib/seo/blog-visuals.ts"), /MATCHED_BLOG_PAIRS/);
}

assert.deepEqual(
  HOME_STARTER_SECTIONS.map((section) => section.id),
  ["background", "locations", "studio", "lighting", "examples"]
);
assert.equal(HOME_STARTER_SECTIONS[0]?.title, "Background");
assert.equal(HOME_STARTER_SECTIONS[0]?.cards[0]?.label, "Remove background");
assert.equal(HOME_STARTER_SECTIONS[0]?.cards[0]?.background, TRANSPARENT_BACKGROUND_ID);
assert.equal(HOME_STARTER_SECTIONS[0]?.cards[1]?.label, "Same background");
assert.equal(HOME_STARTER_SECTIONS[0]?.cards[1]?.background, KEEP_BACKGROUND_ID);
assert.equal(HOME_STARTER_SECTIONS[1]?.title, "Locations");
assert.equal(HOME_STARTER_SECTIONS[2]?.title, "Studio");
assert.equal(HOME_STARTER_SECTIONS[3]?.title, "Lighting");
assert.equal(HOME_STARTER_SECTIONS[4]?.title, "Examples");
const studioLabels = HOME_STARTER_SECTIONS[2]?.cards.map((card) => card.label) ?? [];
assert.ok(!studioLabels.includes("Remove background"));
assert.ok(!studioLabels.includes("In place"));
assert.ok(!studioLabels.includes("Same background"));
for (const swatch of STUDIO_PICKER_COLOR_SWATCHES) {
  assert.ok(studioLabels.includes(swatch.label), `studio starters include ${swatch.label}`);
}
assert.ok((HOME_STARTER_SECTIONS[1]?.cards.length ?? 0) > HOME_STARTER_CAROUSEL_LIMIT);
const locationPreviewCount = TURO_BACKGROUND_OPTIONS.filter(
  (option) => option.id !== "none" && option.previewImage
).length;
assert.equal(HOME_STARTER_SECTIONS[1]?.cards.length, locationPreviewCount);
assert.ok((HOME_STARTER_SECTIONS[1]?.groups?.length ?? 0) > 1);
assert.ok(HOME_STARTER_SECTIONS[1]?.groups?.some((group) => group.title === "Miami"));
assert.equal(
  HOME_STARTER_SECTIONS[1]?.groups?.reduce((sum, group) => sum + group.cards.length, 0),
  locationPreviewCount
);
assert.ok(HOME_STARTER_SECTIONS[1]?.cards.every((card) => Boolean(card.subtitle)));
const locationCarousel = getHomeStarterCarouselCards(HOME_STARTER_SECTIONS[1]!);
assert.ok(new Set(locationCarousel.map((card) => card.subtitle)).size > 1);
const lightingImages = new Set(HOME_STARTER_SECTIONS[3]?.cards.map((card) => card.image) ?? []);
assert.equal(lightingImages.size, HOME_STARTER_SECTIONS[3]?.cards.length);
const studioImages = new Set(HOME_STARTER_SECTIONS[2]?.cards.map((card) => card.image) ?? []);
assert.equal(studioImages.size, HOME_STARTER_SECTIONS[2]?.cards.length);
for (const section of HOME_STARTER_SECTIONS) {
  assert.ok(getHomeStarterCarouselCards(section).length <= HOME_STARTER_CAROUSEL_LIMIT);
  assert.equal(homeStarterSectionHasMore(section), section.cards.length > HOME_STARTER_CAROUSEL_LIMIT);
}
assert.equal(getToolExamples("white-background")?.[0]?.afterImage, "/starters/studio-white-porsche.webp");
assert.equal(getToolExamples("change-background-color")?.[0]?.afterImage, "/starters/studio-navy-mustang.webp");
assert.equal(getToolExamples("change-background-color")?.[0]?.beforeImage, "/starters/before-studio-navy-mustang.webp");
assert.equal(getToolExamples("background-remover")?.[0]?.afterImage, "/starters/remove-background-bmw.webp");
assert.equal(getToolExamples("background-remover")?.[0]?.beforeImage, "/starters/before-remove-background-bmw.webp");
assert.equal(getToolExamples("instant-shadows")?.[1]?.beforeImage, "/starters/before-studio-sand-jeep.webp");
assert.match(getToolExamples("change-background-color")?.[0]?.alt ?? "", /red Ford Mustang GT/);
assert.match(getToolExamples("change-background-color")?.[0]?.beforeAlt ?? "", /^Before:/);
assert.match(getToolExamples("change-background-color")?.[0]?.afterAlt ?? "", /^After:/);
assert.equal(
  HOME_STARTER_SECTIONS[3]?.cards.find((card) => card.id === "night")?.image,
  "/starters/lighting-night-white-bmw.webp"
);

consumePendingHomeStarterSelection();
const sunriseCard = HOME_STARTER_SECTIONS[3]?.cards.find((card) => card.id === "dawn");
assert.ok(sunriseCard);
assert.equal(selectionFromHomeStarterCard(sunriseCard!).lighting, "dawn");
assert.equal(selectionFromHomeStarterCard(sunriseCard!).background, KEEP_BACKGROUND_ID);
rememberHomeStarterSelection(sunriseCard!);
assert.equal(peekPendingHomeStarterSelection()?.lighting, "dawn");
assert.equal(getPreferredCreateEditSelection().lighting, "dawn");

const navyCard = HOME_STARTER_SECTIONS[2]?.cards.find((card) => card.label === "Navy");
assert.ok(navyCard);
assert.equal(navyCard!.background, buildColorBackgroundId("#0B1F3A"));
assert.equal(getStudioColorLabel(navyCard!.background!), "Navy");
assert.equal(getBackgroundSummaryLabel(navyCard!.background!), "Navy");
rememberHomeStarterSelection(navyCard!);
assert.equal(peekPendingHomeStarterSelection()?.background, navyCard!.background);
assert.equal(peekPendingHomeStarterSelection()?.lighting, "dawn");

const removeCard = HOME_STARTER_SECTIONS[0]?.cards[0];
assert.equal(removeCard?.background, TRANSPARENT_BACKGROUND_ID);
rememberHomeStarterSelection(removeCard!);
assert.equal(peekPendingHomeStarterSelection()?.background, TRANSPARENT_BACKGROUND_ID);
assert.equal(peekPendingHomeStarterSelection()?.lighting, KEEP_LIGHTING_ID);
assert.equal(getBackgroundSummaryLabel(TRANSPARENT_BACKGROUND_ID), "No background PNG");

const locationCard = HOME_STARTER_SECTIONS[1]?.cards[0];
assert.ok(locationCard?.background);
rememberHomeStarterSelection(locationCard!);
assert.equal(peekPendingHomeStarterSelection()?.background, locationCard!.background);

const exampleCard = HOME_STARTER_SECTIONS[4]?.cards[0];
assert.equal(exampleCard?.kind, "example");
const leftover = getPreferredCreateEditSelection();
assert.equal(leftover.background, locationCard!.background);
rememberHomeStarterSelection(exampleCard!);
assert.equal(peekPendingHomeStarterSelection()?.background, KEEP_BACKGROUND_ID);
assert.equal(peekPendingHomeStarterSelection()?.lighting, KEEP_LIGHTING_ID);
assert.equal(
  selectionFromHomeStarterCard(exampleCard!, leftover).background,
  KEEP_BACKGROUND_ID
);
assert.equal(selectionFromHomeStarterCard(exampleCard!, leftover).lighting, KEEP_LIGHTING_ID);
consumePendingHomeStarterSelection();

console.log("ok - garage quota, history flatten, photos nav");

