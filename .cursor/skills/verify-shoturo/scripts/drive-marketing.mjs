#!/usr/bin/env node
/**
 * Drive the public marketing journey (features/marketing-landing.md).
 * HTTP first. Optional Playwright screenshot if playwright is installed.
 */
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
let evidence = process.env.SHOTURO_EVIDENCE_DIR;
if (!evidence) {
  const sessionCandidates = [];
  // latest session.env if launch.sh ran
  try {
    const { readdirSync, statSync } = await import("node:fs");
    const dir = join(root, ".cursor/skills/verify-shoturo/evidence");
    if (existsSync(dir)) {
      const stamps = readdirSync(dir)
        .map((name) => join(dir, name))
        .filter((p) => statSync(p).isDirectory())
        .sort();
      const last = stamps.at(-1);
      if (last) evidence = last;
    }
  } catch {
    evidence = join(root, ".cursor/skills/verify-shoturo/evidence/ad-hoc");
  }
}
evidence = evidence || join(root, ".cursor/skills/verify-shoturo/evidence/ad-hoc");
mkdirSync(evidence, { recursive: true });

const port = process.env.SHOTURO_PORT || (existsSync(join(evidence, "port.txt"))
  ? readFileSync(join(evidence, "port.txt"), "utf8").trim()
  : "3000");
const base = `http://127.0.0.1:${port}`;

const checks = [];

async function get(path) {
  const url = `${base}${path}`;
  let last = { url, status: 0, text: "", finalUrl: url };
  for (let attempt = 1; attempt <= 8; attempt += 1) {
    const res = await fetch(url, { redirect: "follow" });
    const text = await res.text();
    last = { url, status: res.status, text, finalUrl: res.url };
    const compiling =
      res.status === 500 &&
      (text.includes("Unexpected end of JSON input") ||
        text.includes("loadManifest") ||
        text.includes("Compiling"));
    if (!compiling && res.status !== 0) return last;
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
  return last;
}

function save(name, body) {
  const p = join(evidence, name);
  writeFileSync(p, body);
  return p;
}

function assert(id, ok, detail) {
  checks.push({ id, ok, detail });
  if (!ok) console.error(`FAIL ${id}: ${detail}`);
  else console.log(`PASS ${id}: ${detail}`);
}

const home = await get("/");
save("home.html", home.text);
assert("home-200", home.status === 200, `status ${home.status}`);
assert(
  "home-hero",
  home.text.includes("Change the background. Fix the light. Same car, listing-ready."),
  "hero H1 string"
);
assert(
  "home-cta",
  home.text.includes('aria-label="View Shoturo pricing and buy photo credits"'),
  "primary CTA aria-label"
);
assert("home-login", home.text.includes('href="/sign-in"') && home.text.includes("Login"), "Login → /sign-in");
assert("home-nav", home.text.includes('aria-label="Main navigation"'), "main navigation");
assert(
  "home-cta-href-pricing",
  home.text.includes('href="/pricing"'),
  "signed-out CTA / Pricing link"
);

const pricing = await get("/pricing");
save("pricing.html", pricing.text);
assert("pricing-200", pricing.status === 200, `status ${pricing.status}`);
assert("pricing-copy", pricing.text.includes("One-time credit packs"), "pricing kicker");

const product = await get("/product");
save("product.html", product.text);
assert("product-200", product.status === 200, `status ${product.status}`);

const tool = await get("/tools/background-remover");
save("tool-background-remover.html", tool.text);
assert("tool-200", tool.status === 200, `status ${tool.status}`);

const config = await get("/api/pricing-config");
save("pricing-config.json", config.text);
let plans = [];
try {
  plans = JSON.parse(config.text).plans ?? [];
} catch {
  plans = [];
}
assert("pricing-config-200", config.status === 200, `status ${config.status}`);
assert("pricing-config-4-plans", plans.length === 4, `plans.length=${plans.length}`);

const emptyPriceIds = plans.filter((p) => !String(p.priceId || "").trim()).map((p) => p.key);
save(
  "drive-marketing.json",
  JSON.stringify(
    {
      feature: "marketing-landing",
      base,
      checks,
      emptyPriceIds,
      note:
        emptyPriceIds.length > 0
          ? "Stripe price IDs empty — pricing-checkout journey must fail; marketing HTML can still pass."
          : "Stripe price IDs present on /api/pricing-config.",
    },
    null,
    2
  )
);

let screenshotNote = "no screenshot binary";
function which(bin) {
  const r = spawnSync("sh", ["-c", `command -v ${bin}`], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "";
}
const chromeBin =
  process.env.CHROME_PATH ||
  ["google-chrome", "google-chrome-stable", "chromium-browser", "chromium"]
    .map(which)
    .find(Boolean);
if (chromeBin) {
  const shots = [];
  for (const [url, name] of [
    [`${base}/`, "home.png"],
    [`${base}/pricing`, "pricing.png"],
  ]) {
    const dest = join(evidence, name);
    const profile = join(evidence, `.chrome-profile-${name}`);
    mkdirSync(profile, { recursive: true });
    const r = spawnSync(
      chromeBin,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--hide-scrollbars",
        `--user-data-dir=${profile}`,
        "--window-size=1280,800",
        "--virtual-time-budget=15000",
        `--screenshot=${dest}`,
        url,
      ],
      { encoding: "utf8", timeout: 25_000 }
    );
    shots.push(
      `${name}:${existsSync(dest) ? "ok" : `status=${r.status} ${(r.stderr || r.error?.message || r.stdout || "fail").slice(0, 180)}`}`
    );
  }
  screenshotNote = `chrome ${chromeBin}: ${shots.join("; ")}`;
}

writeFileSync(
  join(evidence, "screenshots.txt"),
  screenshotNote + "\n"
);
console.log(screenshotNote);

const failed = checks.filter((c) => !c.ok);
if (failed.length) {
  console.error(`Marketing drive failed ${failed.length} check(s). Evidence: ${evidence}`);
  process.exit(1);
}
console.log(`Marketing drive passed. Evidence: ${evidence}`);
