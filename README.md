# Shoturo

AI photo editor for car listings. Upload a real vehicle photo, replace the background, improve lighting, and download listing-ready images for Turo, marketplaces, private sales, and small lots.

**Live:** [shoturo.com](https://shoturo.com)

## Stack

- **Next.js 16** (App Router) + React
- **Clerk** — auth
- **Supabase** — users, credits, photo jobs, history
- **Stripe** — one-time plan checkout + credit top-ups (not a subscription)
- **fal.ai** — car detection and image enhance (`google/nano-banana-3/edit` with a Bria car cutout mask; `openai/gpt-image-2.5/flare/edit` as fallback)

## Pricing model

Shoturo sells **one-time plans with photo credits** (no auto-renew):

| Plan | Price | Credits |
|------|-------|---------|
| Casual host | $29.99 | 35 |
| Semi-pro | $89.99 | 100 |
| Fleet | $219.99 | 250 |
| Large fleet | $499.99 | 600 |

Each finished edit uses **1 credit**. After purchase, users can buy credit top-ups if they run out.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Dev server: [http://localhost:3000](http://localhost:3000) (webpack, port 3000).

Full env var and service setup: see [`SETUP.md`](./SETUP.md).

### Useful scripts

```bash
npm run lint
npm run build
```

## Product surface

| Area | Routes |
|------|--------|
| Marketing | `/`, `/product`, `/pricing`, `/compare`, `/tools`, `/use-cases`, `/blog` |
| Tool | `/home` (upload → enhance → download) |
| Account | `/history`, `/billing`, `/checkout` |
| Growth | `/affiliates` |
| Admin | `/admin/credits` |

Middleware lives in `proxy.ts` (Clerk auth + referral cookie capture).

## Deploy

Connected to Vercel: **push to `main` auto-deploys production**. Do not also run `vercel --prod` after a push (double deploy).
