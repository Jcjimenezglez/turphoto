# Agents

## Cursor Cloud specific instructions

### Overview

Shoturo is a single Next.js 16 (App Router) application — an AI-powered car photo editor for automotive listings. See `SETUP.md` for full environment variable reference and service setup.

### Running the dev server

```bash
npm run dev
```

Uses `--webpack` flag (not Turbopack). Runs on port 3000.

### Linting

```bash
npm run lint
```

The codebase has ~52 pre-existing ESLint warnings and 2 pre-existing errors (unused vars, `<img>` vs `<Image />`). Do not treat these as regressions.

### Building

```bash
npm run build
```

Build completes without env vars for marketing pages. Authenticated routes (`/home`, `/billing`, `/history`, `/admin`) require Clerk and Supabase env vars at runtime.

### Required external services

The marketing/landing pages render without any API keys. The authenticated tool flow (`/home`, photo upload, enhancement) requires:

- **Clerk** — `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`
- **Supabase** — `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Stripe** — `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, plus price ID env vars
- **fal.ai** — `FAL_KEY` (image analysis and enhancement)

Optional: `RESEND_API_KEY`, `MIXPANEL_TOKEN` (gracefully degrade when absent).

### Deployment

Vercel auto-deploys on push to `main`. Do not run `vercel --prod` after pushing — see `.cursor/rules/deploy.mdc`.

### Middleware

The file `proxy.ts` at the repo root acts as Next.js middleware (Clerk auth + referral cookie capture). Matched routes: `/`, `/admin`, `/billing`, `/checkout`, `/home`, `/history`, `/sign-in`, `/sign-up`, `/api`, `/trpc`.

### Environment variables in Cloud Agent

Secrets configured in the Cursor Cloud UI are injected as process environment variables on VM startup. Next.js picks them up automatically — no `.env.local` file is needed. If you need to override a value locally for debugging, create `.env.local` (it is gitignored by Next.js defaults).

The Stripe price ID env vars (`NEXT_PUBLIC_STRIPE_*_PRICE_ID`, `STRIPE_*_PRICE_ID`) are not stored as secrets. Without them, pricing/checkout pages will show undefined prices. These can be set up with `npm run stripe:setup` if `STRIPE_SECRET_KEY` is available.

### patch-package

The `postinstall` script runs `patch-package`. There is one patch: `patches/@base-ui+react+1.2.0.patch`. This runs automatically with `npm install`.

### Hello world verification

To verify the full authenticated flow works:
1. Start dev server: `npm run dev`
2. Open `http://localhost:3000/` — marketing pages should render
3. Navigate to `/sign-in` — Clerk sign-in form should appear (requires Clerk keys)
4. After sign-in, `/home` loads the photo upload dashboard (requires Supabase)
5. Photo upload + AI enhancement requires `FAL_KEY`
