---
name: verify-shoturo
description: Verify Shoturo (Next.js car photo editor on Vercel project turphoto) in the real web UI — marketing, pricing/checkout, signed-in editor, garage/uploads, and billing. Use after UI, routing, auth, credits, Stripe, or enhance-pipeline changes, before a human reviews a PR.
---

# Verify Shoturo

Shoturo is a Next.js 16 App Router app (`package.json` name `supervideo`, product Shoturo, Vercel project `turphoto`). Primary surface is the **web UI** at `http://127.0.0.1:3000`. Secondary surfaces: App Router API under `app/api/` (upload, enhance, photo jobs, garage, Stripe checkout, `/api/me`) and inbound webhooks `POST /api/webhooks/stripe` and `POST /api/webhooks/clerk`. Cron routes exist (`/api/cron/affiliate-payouts`, `/api/cron/indexnow`) but are not user-facing.

There is **no Playwright (or other browser) harness in this repo**. Drive the UI with HTTP + a headed/headless browser (this skill’s helper, CDP, or Cursor `computerUseV2`). Unit-style scripts (`npm run test:garage`, `test:referrals`, …) assert **source text**, not a running app — do not treat them as user-path proof.

## Surface

| Surface | How users hit it | Auth |
|---|---|---|
| Marketing web | `/`, `/product`, `/pricing`, `/tools`, `/use-cases`, `/blog`, geo/SEO | Public. `ClerkProvider` in `app/(marketing)/layout.tsx`. Signed-in visitors to `/` are redirected to `/home` by `proxy.ts`. |
| Tool web | `/home`, `/garage`, `/uploads` (`/history` redirects here), `/locations`, `/studio`, `/lighting`, `/examples`, session `/c/[id]`, `/billing` | Clerk session. Pages call `requireToolPageAccess()` in `lib/tool-access.ts` (no session → `/sign-in`; no credits/purchase → `/pricing`). |
| Checkout | `/checkout/start`, `/checkout/success` | Start requires Clerk; unsigned users go to `/sign-up?checkout_price_id=…`. |
| Auth UI | `/sign-in`, `/sign-up` | Clerk hosted components. |
| HTTP APIs | `app/api/**/route.ts` | Tool APIs use `requireToolApiAccess()` (401/403 JSON). `/api/pricing-config` is public. |
| Webhooks | `/api/webhooks/stripe`, `/api/webhooks/clerk` | Stripe signing secret; Clerk webhook. Not a UI. |

Default port **3000** (`npm run dev` → `next dev --webpack`). Next.js will pick `3001` if 3000 is taken — record the bound port in evidence.

## Run (env, auth, seed)

Copy is documented as `cp .env.example .env.local` in `README.md` / `SETUP.md`, but **`.env.example` is not in the tree** (`.gitignore` has `.env*`). Agents must bring keys from a local secret store or Vercel **Preview/Development** env — never production live Stripe (`sk_live_`) or production customer data.

**Marketing-only** (`/`, `/pricing` HTML, `/product`, tool landing templates) can boot with empty env. `ClerkProvider` still wraps marketing; missing `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` often yields a Clerk runtime error on those layouts. Treat a 200 homepage with the hero heading as the doctor bar for “worth driving marketing.” Signed-in and payment flows **do not** work without the keys below.

Required for signed-in editor / credits / checkout (from `AGENTS.md` + `SETUP.md` + code):

- Clerk: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` (use the **development** Clerk instance). Allowed origins: `http://localhost:3000`, `/sign-in`, `/sign-up`, `/pricing`.
- Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Schema: `supabase/migrations/`. Optional `DATABASE_URL` for `npm run db:setup`.
- Stripe **test** mode: `STRIPE_SECRET_KEY` (`sk_test_…`), `STRIPE_WEBHOOK_SECRET`, plus `STRIPE_*_PRICE_ID` / `NEXT_PUBLIC_STRIPE_*` matching `lib/billing.ts` and `app/api/pricing-config/route.ts`. Forward webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
- Enhance: `FAL_KEY`. Mock only this (and live Stripe) if test mode is unavailable — never mock `/home` or `/api/enhance` with a fake in-app stub.

Optional: `RESEND_API_KEY`, Datadog public IDs (defaults in `lib/datadog-rum-config.ts`).

**Auth locally:** Clerk development (or Clerk testing tokens if you configure them in the Clerk dashboard — **none are committed**). There is no fixture user in the repo. `lib/tool-access.ts` grants **999 credits** in `NODE_ENV=development` only when the Clerk user’s primary email is `jcjimenezglez@gmail.com`. Everyone else: `getOrCreateUser` inserts `credits: 0`, `trial_granted: false` (`lib/supabase/user.ts`). `docs/paid-onboarding-qa.md` still describes a 1-credit trial — **that is stale**; journeys that assume a free generate will fail until a test purchase or the local email override.

**Seed:** no user/photo seed. Marketing copy and `/public` demo assets are enough for the marketing feature. Editor needs a real car JPEG/PNG/WebP (see `lib/upload-policy.ts`) and credits.

**Empty data:** a new Clerk user has zero credits and is sent from `/home` to `/pricing`. Garage/Uploads lists are empty until jobs exist.

## Isolate

Two `next dev` processes **can listen side by side** on different ports (`-p 3001`). They share `.env.local` and the **same remote Clerk, Supabase, and Stripe test account**. Concurrent editor runs will race credits, photo jobs, and checkout sessions. Do not assume isolation. Prefer one verifier per machine, or separate Clerk/Supabase projects.

## Launch

From the repo root, with Node.js able to run `npm`:

```bash
# 1. Install once
npm install

# 2. Evidence dir (survives process teardown)
EVIDENCE="${SHOTURO_EVIDENCE_DIR:-.cursor/skills/verify-shoturo/evidence/$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir -p "$EVIDENCE"
export SHOTURO_EVIDENCE_DIR="$EVIDENCE"
export SHOTURO_PORT="${SHOTURO_PORT:-3000}"
export SHOTURO_PID_FILE="$EVIDENCE/next.pid"
export SHOTURO_LOG="$EVIDENCE/next-dev.log"

# 3. Start webpack dev server; keep the PID you started
#    (do not use pkill/killall by name)
npm run dev -- -p "$SHOTURO_PORT" >"$SHOTURO_LOG" 2>&1 &
echo $! > "$SHOTURO_PID_FILE"

# 4. Wait until the log shows a ready line (Next prints "Ready" / Local URL)
#    Usable = GET / returns 200 and the hero string below (see Doctor).
```

Equivalent helper (records pid/log under the evidence dir):

```bash
./.cursor/skills/verify-shoturo/scripts/launch.sh
```

**Ready:** `GET http://127.0.0.1:$SHOTURO_PORT/` is HTTP 200 and the HTML contains `Change the background. Fix the light. Same car, listing-ready.` (`HOME_HERO.title` in `lib/seo/problem-hero-copy.ts`). If Clerk keys are missing, the response may be 500 — report that; do not call the instance worth driving for authenticated features.

**Teardown:** only the PID in `$SHOTURO_PID_FILE` (see Cleanup). Leave `$SHOTURO_EVIDENCE_DIR` on disk.

## Doctor

Read-only. Does not click, upload, or charge.

```bash
./.cursor/skills/verify-shoturo/scripts/doctor.sh
# or:
curl -sS -o /tmp/shoturo-home.html -w "%{http_code}" "http://127.0.0.1:${SHOTURO_PORT:-3000}/"
```

Pass when all of these hold:

1. Homepage status 200.
2. Body includes `Change the background. Fix the light. Same car, listing-ready.`
3. Body includes `aria-label="View Shoturo pricing and buy photo credits"` (`MARKETING_PRIMARY_CTA_ARIA_LABEL`).
4. Body includes `aria-label="Main navigation"` and a Pricing link to `/pricing`.
5. `GET /pricing` is 200 and includes `One-time credit packs`.
6. `GET /api/pricing-config` is 200 JSON with a `plans` array of length 4 (`casualHost`, `semiPro`, `fleet`, `largeFleet`). Empty `priceId` strings mean Stripe env is unset — marketing HTML still passes; checkout buttons stay disabled.

Fail the instance (do not drive editor/checkout) if homepage is not 200 or the hero string is missing.

## Drive

No in-repo E2E runner. Use:

1. This skill’s `drive-marketing.mjs` for the public marketing path (HTTP + saved bodies; headless Chrome screenshot if `google-chrome` is on PATH).
2. A browser with **ARIA names, link text, and paths** — never click coordinates.

Stable handles (from source, not guessed CSS):

| Intent | Handle |
|---|---|
| Skip to content | link “Skip to main content” → `#main-content` |
| Logo home | `aria-label="Shoturo - Home"` |
| Marketing nav | `aria-label="Main navigation"`; groups Product, Solutions, Resources; link **Pricing** → `/pricing` |
| Header login | link **Login** → `/sign-in` |
| Primary CTA (signed out) | `aria-label="View Shoturo pricing and buy photo credits"` → `/pricing` |
| Mobile menu | `aria-label="Open menu"` / `aria-label="Close menu"` |
| Tool sidebar | `aria-label="Tool navigation"`; **Upload** `aria-label="Upload photos"`; links Home `/home`, Garage `/garage`, Uploads `/uploads`, Locations `/locations`, Studio `/studio`, Lighting `/lighting`, Examples `/examples` |
| Open sidebar | `aria-label="Open sidebar"` / `aria-label="Close sidebar"` |
| Credits | `aria-label="{n} photos left. Add more."` |
| Account | `aria-label="User menu"` → Settings, Billing `/billing`, Affiliate, Feedback, Sign out |
| Upload input | `aria-label="Select photos to upload"` (and add-more `aria-label="Select photos to add"`) |
| Improve | `aria-label="Improve"` (or `Analyzing...` / `Improving...`) |
| Download | `aria-label="Download"` then preset labels |
| Share / Stop | `aria-label="Share"`, `aria-label="Stop"` |
| Pricing buy | button **Get started** (featured Semi-pro) or **Buy Casual host package** etc. Disabled when `priceId` is empty |
| Checkout | `/checkout/start?price_id=price_…` then Stripe-hosted Checkout (test card `4242…` only) |

Drive a mapped feature file under `features/`. Do not use `/api/*` as a substitute for the user path except to **observe** side effects after the UI action.

```bash
node .cursor/skills/verify-shoturo/scripts/drive-marketing.mjs
```

## Evidence

Write everything under `$SHOTURO_EVIDENCE_DIR` (default `.cursor/skills/verify-shoturo/evidence/<utc-stamp>/`). Also copy a summary into `/opt/cursor/artifacts/` when that directory exists (Cursor Cloud).

Capture:

- `next-dev.log` and `next.pid`
- `doctor.json` (status codes, pass/fail)
- HTML or truncated bodies: `home.html`, `pricing.html`
- `pricing-config.json` from `/api/pricing-config`
- Screenshots: `home.png`, `pricing.png` when a browser is available
- For editor (when keys exist): `/api/me` JSON, upload response, photo-job row via Supabase (tables `users`, `photo_sets`, jobs as used by `app/api/photo-jobs`), Stripe **test** Dashboard/CLI events `checkout.session.completed` — never live charges
- Say what was **not** exercised (fal, Stripe, Clerk) instead of faking it

Exercise the real user path. Mock only fal (`FAL_KEY` missing → `/api/enhance` returns 500 `fal_missing_key`) or Stripe when test keys are absent. Do not stub the Next routes.

## Cleanup

```bash
./.cursor/skills/verify-shoturo/scripts/cleanup.sh
# equivalent:
if [ -f "$SHOTURO_PID_FILE" ]; then
  PID=$(cat "$SHOTURO_PID_FILE")
  kill "$PID" 2>/dev/null || true
  # Next may spawn a child; kill the process group of that PID only
  kill -TERM -"$PID" 2>/dev/null || true
fi
```

Never `pkill -f next` or kill by process name. Do not delete `$SHOTURO_EVIDENCE_DIR`. Confirm evidence files still exist after cleanup.

## Helpers

All scripts are executable (`chmod +x`). Call from repo root:

| Script | Role |
|---|---|
| `.cursor/skills/verify-shoturo/scripts/launch.sh` | `npm install` if needed, start `npm run dev -- -p $SHOTURO_PORT`, wait for Ready, write pid/log under evidence |
| `.cursor/skills/verify-shoturo/scripts/doctor.sh` | Read-only homepage/pricing/pricing-config checks; writes `doctor.json` |
| `.cursor/skills/verify-shoturo/scripts/drive-marketing.mjs` | Public marketing user path; writes HTML (+ screenshot if Playwright can run) |
| `.cursor/skills/verify-shoturo/scripts/cleanup.sh` | SIGTERM only the launch PID / process group |

```bash
export SHOTURO_PORT=3000
./.cursor/skills/verify-shoturo/scripts/launch.sh
./.cursor/skills/verify-shoturo/scripts/doctor.sh
node .cursor/skills/verify-shoturo/scripts/drive-marketing.mjs
./.cursor/skills/verify-shoturo/scripts/cleanup.sh
ls -la "${SHOTURO_EVIDENCE_DIR}"
```
