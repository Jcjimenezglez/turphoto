import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const schedule = JSON.parse(
  readFileSync("data/shoturo-outreach-schedule.json", "utf8")
) as {
  first_batch_local: string;
  last_batch_note: string;
  per_day: number;
  results: { scheduled_local_et: string; scheduled_at_utc: string }[];
};

assert.equal(schedule.per_day, 10);
assert.equal(schedule.results.length, 100);
assert.equal(schedule.first_batch_local, "2026-08-20T07:00:00-04:00");
assert.equal(schedule.results[0].scheduled_local_et, "2026-08-20T07:00:00-04:00");
assert.equal(schedule.results[0].scheduled_at_utc, "2026-08-20T11:00:00.000Z");
assert.equal(schedule.results[9].scheduled_local_et, "2026-08-20T07:18:00-04:00");
assert.equal(schedule.results[10].scheduled_local_et, "2026-08-21T07:00:00-04:00");
assert.equal(schedule.results[99].scheduled_local_et, "2026-08-29T07:18:00-04:00");
assert.equal(schedule.results[99].scheduled_at_utc, "2026-08-29T11:18:00.000Z");
assert.match(schedule.last_batch_note, /2026-08-29/);

const days = new Set(schedule.results.map((r) => r.scheduled_local_et.slice(0, 10)));
assert.deepEqual(
  [...days],
  [
    "2026-08-20",
    "2026-08-21",
    "2026-08-22",
    "2026-08-23",
    "2026-08-24",
    "2026-08-25",
    "2026-08-26",
    "2026-08-27",
    "2026-08-28",
    "2026-08-29",
  ]
);

console.log("test-outreach-schedule: ok");
