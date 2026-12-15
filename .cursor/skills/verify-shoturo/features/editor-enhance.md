# Editor: upload, improve, download

Core tool at `/home`: upload a real car photo, run enhance (fal), download a listing image. Uses `HomeToolEntry` / `car-photo-upload.tsx` and `POST /api/upload`, `POST /api/enhance`, `POST /api/detect-car`.

## Sub-features

- Access: signed in + `hasAccess` (credits > 0, paid fulfillment, or local override email).
- Sidebar **Upload** (`aria-label="Upload photos"`) or empty-home add photos.
- File input `aria-label="Select photos to upload"`; formats in `SUPPORTED_UPLOAD_EXTENSIONS`.
- **Improve** (`aria-label="Improve"`) spends 1 credit per finished edit (`README.md`).
- Poll job; **Stop** (`aria-label="Stop"`); **Download** presets; **Share**.
- Failure: no credits → paywall toward `/pricing`; no `FAL_KEY` → JSON `fal_missing_key`.

## How to get to it (user POV)

Sign in at `/sign-in` (Clerk development). Open `/home`. If redirected to `/pricing`, you have no entitlement — stop (see Gotchas). Upload a car photo from the machine. Wait for analysis, click **Improve**. When complete, **Download**. Confirm the credit badge (`aria-label="{n} photos left. Add more."`) dropped by one.

## Driving it with HTTP + browser

There is no in-repo browser test. Drive the DOM:

1. Navigate `/home`. Fail if URL becomes `/sign-in` or `/pricing`.
2. Click `aria-label="Upload photos"` or the file control `aria-label="Select photos to upload"`. Attach a JPEG/PNG/WebP of a car (not a screenshot of the UI).
3. Click `aria-label="Improve"`.
4. Wait until Improve is gone and `aria-label="Download"` is enabled (jobs can take minutes).
5. Observe: `next-dev.log` lines from `api/enhance`; Supabase job/photo_set rows; storage in bucket `photos`; credits decrement via `/api/me`.

Pass: before/after on screen, credit change, persisted set listed under Recents or `/uploads`.

## Gotchas

- New users get **0 credits** (`getOrCreateUser`). A free-trial generate (as in `docs/paid-onboarding-qa.md`) **must be reported failed** until product or seed grants a credit. Local override: Clerk email `jcjimenezglez@gmail.com` in development → 999 credits (`lib/tool-access.ts`).
- Missing `FAL_KEY`: do not mock the button; the real `/api/enhance` error is the result.
- Do not use production customer photos.
- Source-level `npm run test:garage` / `test:preset-enhance` are not this journey.
