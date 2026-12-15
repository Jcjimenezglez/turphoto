# Garage and uploads history

Signed-in library: Garage (`/garage`) and Uploads (`/uploads`; `/history` redirects here). Sidebar labels in `tool-nav-drawer.tsx`. Retention: `HISTORY_RETENTION_DAYS` (copy “Last N days” on Uploads).

## Sub-features

- Nav: Garage `isGarageNavPath`, Uploads `isHistoryListPath`.
- Empty state vs list of photo sets / folders (`photos-screen.tsx` titles **Garage** / **Uploads**).
- Open a set → session path (`sessionPath` / `/c/[id]`).
- Folder: `aria-label="Back to Garage"`, `aria-label="Folder actions"`, `aria-label="Folder name"`.
- Recents in the sidebar from `GET /api/photo-sets?days=…`.

## How to get to it (user POV)

Sign in, open the tool. In **Tool navigation**, click **Garage**, then **Uploads**. Open a recent set if one exists. Rename/delete only on test data.

## Driving it with HTTP + browser

1. `/home` must stay in the tool (not `/pricing`).
2. Click sidebar text **Garage** → `/garage`. Desktop header title **Garage**.
3. Click **Uploads** → `/uploads`. Text `Last {HISTORY_RETENTION_DAYS} days`.
4. `GET /history` → 307/308 to `/uploads`.
5. If the list is empty and this run did not create a set, **fail**: precondition “at least one photo set” missing. Do not pass an empty list as proof of open/rename.
6. If a set exists, open it, confirm session URL and Recents link `aria-current="page"` when active.

## Gotchas

- Empty Garage on a brand-new test user is expected; the journey that needs a folder then fails until `editor-enhance` (or a prior session) created one.
- `/history/[id]` still exists for deep links; the list lives at `/uploads`.
- APIs `/api/garage`, `/api/photo-sets` require Clerk; 401 is not a UI pass.
