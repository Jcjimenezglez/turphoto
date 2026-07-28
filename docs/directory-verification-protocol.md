# Directory verification protocol (`site:` + discovery)

Use after every listing goes live. One method alone lies (Product Hunt search proved that).

## Three-check verification

For each directory in [`directory-submission-tracker.csv`](./directory-submission-tracker.csv):

1. **Slug directo** — Open the exact Live URL (e.g. `…/products/shoturo`, `…/tool/shoturo`).
2. **Browser** — Confirm the page renders with product name **Shoturo** and a link to `shoturo.com` (JS/Cloudflare can hide this from curl).
3. **Google** — `"Shoturo" site:example.com` and `"shoturo.com"` (may take 7–21 days).

Log results in tracker columns: `Live URL`, `Backlink Verified`, `SiteSearchChecked`, `Notes`.

## Timeline

| When | Action |
|---|---|
| Submit day | Status = `Submitted`; note SubmitMethod |
| Live day | Paste Live URL; run slug + browser checks |
| +7 days | Google `"Shoturo" site:domain` + `"shoturo.com"` |
| +14 / +21 | Re-check if missing; do **not** spam re-submits |

## Product Hunt special case

PH product page can exist while:

- Internal PH search returns “No products found”
- Google `site:producthunt.com Shoturo` returns nothing / wrong products (Shotup, Shottr)

**Fix is not a `site:` hack.** Need a real **launch post**, activity, and external links to the launch URL. See [`directory-ph-launch-checklist.md`](./directory-ph-launch-checklist.md).

KPIs:

- Day 0 launch: launch post URL saved
- Day +3: PH internal search finds Shoturo
- Day +14: Google `"Shoturo" site:producthunt.com` ideally returns the launch/product page

## Own-channel boost (helps Google)

Once live, mention **Shoturo** + link the listing once from:

- Blog recap or changelog
- LinkedIn / X
- Medium or Indie Hackers

## Backlink check (optional)

```bash
curl -sIL "https://DIRECTORY/your-listing" | rg -i 'rel=|location:'
# If no rel=nofollow on the shoturo.com anchor, treat as dofollow unless HTML says otherwise
```

## Handoff note

If a Cloud Agent / browser submit blocks on login, CAPTCHA, email verify, or upload:

1. Stop
2. Message human with site URL + blocker + exact next step
3. Tracker status = `Blocked-needs-human`
