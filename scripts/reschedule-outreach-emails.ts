/**
 * PATCH Resend scheduled_at for every row in data/shoturo-outreach-schedule.json.
 *
 *   RESEND_API_KEY=re_... npx tsx scripts/reschedule-outreach-emails.ts
 *   RESEND_API_KEY=re_... npx tsx scripts/reschedule-outreach-emails.ts --dry-run
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Row = {
  name: string;
  email: string;
  resend_id: string | null;
  scheduled_at_utc: string;
  scheduled_local_et: string;
  error: string | null;
};

type ScheduleFile = {
  results: Row[];
};

const dryRun = process.argv.includes("--dry-run");
const path = resolve("data/shoturo-outreach-schedule.json");
const schedule = JSON.parse(readFileSync(path, "utf8")) as ScheduleFile;
const key = process.env.RESEND_API_KEY?.trim();

if (!dryRun && !key) {
  console.error("Missing RESEND_API_KEY");
  process.exit(1);
}

async function patch(id: string, scheduledAt: string): Promise<void> {
  const res = await fetch(`https://api.resend.com/emails/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ scheduled_at: scheduledAt }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${res.status} ${body}`);
  }
}

async function main() {
  let ok = 0;
  let err = 0;
  for (const row of schedule.results) {
    if (!row.resend_id) {
      console.error("skip missing id", row.email);
      err += 1;
      continue;
    }
    process.stdout.write(
      `${row.scheduled_local_et} ${row.email} ${row.resend_id} `
    );
    if (dryRun) {
      console.log("dry-run");
      ok += 1;
      continue;
    }
    try {
      await patch(row.resend_id, row.scheduled_at_utc);
      console.log("ok");
      ok += 1;
    } catch (e) {
      console.log("ERR", e instanceof Error ? e.message : e);
      err += 1;
    }
  }
  console.log(`DONE ok ${ok} err ${err}`);
  if (err) process.exit(1);
}

void main();
