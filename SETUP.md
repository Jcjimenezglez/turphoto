# Setup Shoturo

## 1. Environment variables

Copy `.env.example` to `.env.local` and fill in your keys:

```bash
cp .env.example .env.local
```

### Clerk
- Dashboard: https://dashboard.clerk.com
- API Keys → Copy **Publishable key** and **Secret key**
- For production, use the **live/production** Clerk instance keys in Vercel, not development keys
- **Local development** — Configure redirect URLs and domains to include:
  - `http://localhost:3000`
  - `http://localhost:3000/sign-in`
  - `http://localhost:3000/sign-up`
  - `http://localhost:3000/pricing`
- **Production** — Add:
  - `https://shoturo.com`
  - `https://shoturo.com/sign-in`
  - `https://shoturo.com/sign-up`
  - `https://shoturo.com/pricing`

### Supabase
- Dashboard: https://supabase.com/dashboard → your project
- **Project Settings** (gear icon) → **API**
- Copy:
  - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
  - **anon** or **Publishable key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - **service_role** (click "Reveal" to see it) → `SUPABASE_SERVICE_ROLE_KEY` — **required** for the backend

### Stripe
- Dashboard: https://dashboard.stripe.com
- Developers → API keys → **Publishable key** and **Secret key**
- Create one-time photo packages using `scripts/setup-stripe-test-products.mjs` (test) or `scripts/setup-stripe-live-products.mjs` (live)
- Create one-time add-ons using `scripts/setup-stripe-credit-packs.mjs`
- Copy the printed **Price ID** values into the matching `STRIPE_*` and `NEXT_PUBLIC_STRIPE_*` variables
- Developers → Webhooks:
  - **Local dev**: Add endpoint `https://your-ngrok-or-tunnel-url.ngrok.io/api/webhooks/stripe` (or use Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`)
  - **Production**: Add endpoint `https://your-domain.vercel.app/api/webhooks/stripe` → Events: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `account.updated`, `charge.refunded` → Copy **Signing secret**
- **Stripe Connect** (affiliate payouts):
  - Dashboard → Connect → Get started (Express accounts)
  - Affiliates onboard via **Set up payouts** in the app (Stripe-hosted onboarding)
  - Set `CRON_SECRET` in Vercel (random string) for daily affiliate payout cron at `/api/cron/affiliate-payouts`

### Image generation
- Required server-side key: `FAL_KEY`
- The enhance pipeline uses `google/nano-banana-3/edit` (fal.ai). Exterior and trunk location swaps first cut the car out with `fal-ai/bria/background/remove` and lock it with a mask.
- Rollback to `openai/gpt-image-2.5/flare/edit`: set `SHOTURO_ENHANCE_MODEL=gpt-image-2.5` in Vercel and redeploy. Unset it (or set `nano-banana-3`) to use Nano Banana 3 again. Jobs already running finish on the model they started with.
- Do not set `FAL_ENHANCE_MODEL`
- Do not set `FAL_ENHANCE_MODEL_HARD`
- If those deprecated variables exist in Vercel, remove them with `vercel env rm`

### Datadog RUM
- Dashboard: https://app.datadoghq.com → Digital Experience → RUM → application `shoturo` (React)
- Public **Application ID** and **Client Token** are in `lib/datadog-rum-config.ts` (or override with `NEXT_PUBLIC_DATADOG_APPLICATION_ID` / `NEXT_PUBLIC_DATADOG_CLIENT_TOKEN`)
- Site: `datadoghq.com` (US1). Cursor plugin domain: `mcp.datadoghq.com`
- Product actions: `signed_in`, `begin_checkout`, `purchase`, `upload_started`, `upload_succeeded`, `upload_failed`, `enhance_started`, `enhance_succeeded`, `enhance_failed`, `result_downloaded`, `credits_blocked` (plus first-touch UTMs as RUM global context)

## 2. Supabase migration

In Supabase SQL Editor, run the contents of `supabase/migrations/001_initial_schema.sql`.

Or with CLI:
```bash
npx supabase link --project-ref TU_PROJECT_REF
npx supabase db push
```

## 3. Vercel

1. Push your code to GitHub (if not yet)
2. Go to https://vercel.com/new
3. Import the Shoturo repository
4. Add all environment variables
5. For image generation, set `FAL_KEY` (and `SHOTURO_ENHANCE_MODEL` only to roll back, see above). Do not add `FAL_ENHANCE_MODEL` or `FAL_ENHANCE_MODEL_HARD`.
6. Deploy

For local development: `npm run dev`

## 4. Access in localhost

In production, access is based on real purchases and remaining photos. In localhost, Clerk often uses a separate development instance, so your local user might not match production purchase records.

Use a paid or provisioned local test user when validating the full flow.
