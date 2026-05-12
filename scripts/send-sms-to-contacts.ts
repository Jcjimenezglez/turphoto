#!/usr/bin/env tsx
/**
 * Send SMS to a list of phone numbers using Twilio (server-side script).
 *
 * Env (Vercel / .env.local):
 *   TWILIO_ACCOUNT_SID
 *   TWILIO_AUTH_TOKEN  OR  TWILIO_API_KEY_SID + TWILIO_API_KEY_SECRET (API key is preferred in prod)
 *   TWILIO_MESSAGING_SERVICE_SID  (recommended) OR TWILIO_FROM_NUMBER (E.164, e.g. +15551234567)
 *
 * Usage:
 *   npm run sms:send -- --dry-run
 *   npm run sms:send -- --file data/sms-contacts.json
 *
 * JSON file shape (see data/sms-contacts.example.json):
 *   { "body": "...", "recipients": ["+1...", { "phone": "+1...", "body": "optional" }] }
 *
 * US A2P 10DLC and consent rules apply for bulk / marketing SMS — verify your Twilio number is registered.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv";
import { sendSms } from "../lib/twilio-sms";

dotenv.config({ path: ".env.local" });
dotenv.config();

const E164 = /^\+[1-9]\d{6,14}$/;

type RecipientEntry = string | { phone: string; body?: string };

type ContactsFile = {
  body: string;
  recipients: RecipientEntry[];
};

function parseArgs(argv: string[]) {
  let dryRun = false;
  let file = path.join(process.cwd(), "data", "sms-contacts.json");
  let delayMs = 400;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--dry-run") dryRun = true;
    else if (a === "--file" && argv[i + 1]) {
      file = path.resolve(argv[i + 1]!);
      i += 1;
    } else if (a === "--delay-ms" && argv[i + 1]) {
      delayMs = Math.max(0, Number(argv[i + 1]!) || 0);
      i += 1;
    }
  }
  return { dryRun, file, delayMs };
}

function normalizeRecipients(data: ContactsFile): { to: string; body: string }[] {
  const defaultBody = data.body?.trim();
  if (!defaultBody) throw new Error('contacts file must include non-empty "body"');
  const out: { to: string; body: string }[] = [];
  for (const r of data.recipients) {
    const phone = typeof r === "string" ? r : r.phone;
    const body = typeof r === "string" ? defaultBody : (r.body?.trim() || defaultBody);
    const trimmed = phone.trim();
    if (!E164.test(trimmed)) {
      throw new Error(`Invalid E.164 phone (use +countrycode…): ${phone}`);
    }
    out.push({ to: trimmed, body });
  }
  return out;
}

async function main() {
  const { dryRun, file, delayMs } = parseArgs(process.argv.slice(2));
  const raw = await readFile(file, "utf8");
  const data = JSON.parse(raw) as ContactsFile;
  if (!Array.isArray(data.recipients) || data.recipients.length === 0) {
    throw new Error('contacts file must include a non-empty "recipients" array');
  }
  const list = normalizeRecipients(data);
  console.log(`Recipients: ${list.length}, file: ${file}, dryRun: ${dryRun}, delayMs: ${delayMs}`);

  for (let i = 0; i < list.length; i += 1) {
    const row = list[i]!;
    if (dryRun) {
      console.log(`[dry-run] ${i + 1}/${list.length} → ${row.to}: ${row.body.slice(0, 80)}${row.body.length > 80 ? "…" : ""}`);
    } else {
      const msg = await sendSms(row);
      console.log(`[sent] ${i + 1}/${list.length} → ${row.to} sid=${msg.sid}`);
      if (delayMs > 0 && i < list.length - 1) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
