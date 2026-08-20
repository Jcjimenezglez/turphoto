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

Optional: `RESEND_API_KEY`. Product analytics: Datadog RUM (`NEXT_PUBLIC_DATADOG_APPLICATION_ID`, `NEXT_PUBLIC_DATADOG_CLIENT_TOKEN`; defaults in `lib/datadog-rum-config.ts`). Funnel actions live in `lib/datadog-product.ts`.

### Deployment

Vercel auto-deploys on push to `main`. Do not run `vercel --prod` after pushing — see `.cursor/rules/deploy.mdc`.

**Always merge to `main` for production.** When work is done, push/merge onto `main`. Do not leave finished work only on a preview branch.

### Middleware

The file `proxy.ts` at the repo root acts as Next.js middleware (Clerk auth + referral cookie capture). Matched routes: `/`, `/admin`, `/billing`, `/checkout`, `/home`, `/history`, `/sign-in`, `/sign-up`, `/api`, `/trpc`.

### patch-package

The `postinstall` script runs `patch-package`. There is one patch: `patches/@base-ui+react+1.2.0.patch`. This runs automatically with `npm install`.

### Marketing page templates

Use these React templates for marketing/SEO routes (Photoroom-aligned layout):

| Template | Route pattern |
|----------|----------------|
| `ToolMarketingPage` | `/tools/[slug]` |
| `SolutionMarketingPage` | `/use-cases/[slug]`, `/platforms/[slug]`, programmatic lean pages (batch, glossary, background-library, tool categories, customer stories), `/cars/[make]/[model]` |
| `ArticleMarketingPage` | `/blog/[slug]` |
| `HubMarketingPage` | Resource hubs (`/blog`, `/batch`, `/glossary`, `/compare`, `/cars`, etc.) |
| `CompareMarketingPage` | `/compare/[slug]` |
| `LocationSeoPageTemplate` | Geo pages (`/usa`, `/canada`, cities, neighborhoods, spots) |

Shared primitives: `MarketingCtaBand` (footer CTA band), `SolutionFaqSection` (two-column FAQs), `SolutionPageHero` (split hero with image collage).
