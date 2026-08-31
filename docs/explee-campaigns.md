# Explee AutoGTM — Shoturo campaign setup

Paste-ready copy for the Shoturo project in Explee. Source of truth for prices: [`lib/billing.ts`](../lib/billing.ts) and https://shoturo.com/pricing.

Structured fields: [`data/explee/campaigns.json`](../data/explee/campaigns.json).  
Do-not-contact list: [`data/explee/suppress-already-contacted.csv`](../data/explee/suppress-already-contacted.csv).

## Why this order

Explee writes outreach and auto-replies from **Project docs + Reply facts**. The company profile is already filled. **Reply facts are empty** — if you launch campaigns first, the agent will guess prices and book demos for a $29.99 self-serve product.

Do this in order. Do not start sending until step 5.

1. Tighten Project docs (description below).
2. Paste Reply facts (pricing, capabilities, proof).
3. Upload the suppress list (already emailed via Resend).
4. Set booking / reply behavior (self-serve, not calendar-spam).
5. Create **Campaign 1 only**, review sample emails, then start with a small daily budget.
6. Add Campaign 2 after you see real replies. Campaign 3 is optional.

Explee’s database is **companies**, not solo Turo hosts with no website. Campaign 1 is P2P / exotic **rental companies**. Individual hosts stay on SEO, Turo, and the Miami Resend list — not AutoGTM.

## 1. Project docs

Keep name `Shoturo`, website `shoturo.com`, location `US`.

**Company description** (replace the current one):

```
AI car photo editor for Turo hosts, private sellers, and small fleets. Upload a real car photo; Shoturo cleans the background, improves lighting, and exports a listing-ready image. Batches typically finish in about 10 minutes. One-time credit packs, no subscription. We keep the real car — we do not generate a fake vehicle.
```

Competitors already listed (`carpixai.com`, `cropy.ai`, `curbly.io`, …) are fine. Do not add PhotoRoom/Spyne unless you want the agent to mention them unprompted; they are already covered in Reply facts **if asked**.

**Files:** optional. If you attach something, use one before/after from https://shoturo.com (PDF or image, ≤25 MB). First emails should **not** auto-attach it — save it for replies that ask for an example.

## 2. Reply facts

Paste each block into the matching Explee card.

### Pricing

```
Shoturo sells one-time photo credit packs. There is no subscription and no auto-renew. Credits do not expire. One finished photo uses one credit; a retry with a new background or lighting also uses one credit.

Live plans (confirm on https://shoturo.com/pricing before quoting anything else):
- Casual host: $29.99 for 35 credits (~$0.86 per finished edit). Best for 1–2 cars. A typical 10-photo Turo gallery is about $9 in credits with room to retry.
- Semi-pro: $89.99 for 100 credits. Best for 3–9 cars.
- Fleet: $219.99 for 250 credits. Best for 10–29 cars.
- Large fleet: $499.99 for 600 credits. Best for 30+ cars.

There is no free plan and new accounts start at 0 credits. Checkout is Stripe (Visa, Mastercard, Amex). Add more credits anytime; leftover credits stay on the account. We do not offer unauthorized discounts. If someone asks for a refund or has a bad result, collect the issue and say support at julio@shoturo.com will help — do not invent a refund policy beyond that.
```

### Capabilities & integrations

```
What Shoturo does:
- Starts from a real uploaded car photo (phone photos are fine if the car is clear and not too blurry).
- Background cleanup and replacement (studio, city, or listing-style scenes).
- Lighting enhancement so the car reads better in a thumbnail.
- Batch editing so a host or small lot can refresh several angles in one session (typical batch around 10 minutes, about a minute or less per photo).
- 4K export, no watermark, listing-ready download.
- Resize presets for Turo (5000×3354) and Marketplace (1600×1200), plus square and Instagram crops.

What Shoturo does not do:
- It does not generate a fake AI car. The real vehicle stays in the photo.
- It is not Photoshop, not a 360 spin studio, and not a dealer merchandising platform (no CRM, no rooftop inventory sync, no license-plate branding API).
- No photographer, studio, or special equipment required.

Where listings go after export: Turo, Facebook Marketplace, Cars.com, Craigslist, Autotrader, CarGurus, and similar. Shoturo is not an official Turo/Facebook integration — the host downloads the image and uploads it to the listing as usual.

How to start: create an account at https://shoturo.com/sign-up, buy a credit pack at https://shoturo.com/pricing, upload, pick background + lighting, download.

Vs typical competitors (only if asked):
- PhotoRoom: general product cutouts, often a subscription; Shoturo is car-listing specific, pay-once credits.
- Spyne / Autofox-style dealer stacks: built for rooftop inventory and contracts; Shoturo is for hosts, sellers, and smaller lots who already have photos.
- Cropy / Curbly / CarPixAI: also automotive photo tools. Shoturo’s edge for this audience is Turo-sized exports, lighting + background in one flow, and one-time packs with no monthly plan.
```

### Proof & case studies

```
Public proof lives on https://shoturo.com/testimonials and https://shoturo.com/customer-stories. Do not invent metrics (no made-up % lift).

What we can say:
- Hosts use Shoturo to refresh Turo galleries from driveway or lot photos instead of booking a photographer ($150–$300 and days of wait is the usual alternative they mention).
- Named public stories (link them; do not over-quote):
  - CAR-GA Management (Carlos, Miami Turo host): cleaner, more premium listing images; better click-through toward bookings. https://shoturo.com/customer-stories/carlos-miami-host
  - Shaddai Car Rental (Miami): standardized photos across multiple vehicles; stronger listing views in the first week. https://shoturo.com/customer-stories/shaddai-car-rental
  - Dariana (Miami): post-repair photos in about 10 minutes instead of a ~$200 photographer wait. https://shoturo.com/customer-stories/dariana-miami-host
  - Julio (Miami, Tesla Model Y): listing-ready shots the same day, no photoshoot. https://shoturo.com/customer-stories/julio-miami-model-y
- Site rating displayed from those host reviews: 4.7.
If asked for a fleet/dealer case study we do not have, say we are strongest with Turo hosts and small fleets today, and point them to a 10-photo test on their own cars.
```

### Reply instructions (project-level)

In Autopilot / reply settings (not the three cards above):

```
You are Julio’s assistant for Shoturo (shoturo.com), an AI editor for real car listing photos.

Hard rules:
- Use only Project docs + Reply facts. If a fact is missing, say you will check with Julio at julio@shoturo.com — never invent prices, discounts, SLAs, or integrations.
- Product is self-serve. Default CTA is https://shoturo.com/sign-up and https://shoturo.com/pricing. Do not push a demo call on a $30 purchase.
- Offer a short call only if they run ~10+ cars, ask for a walkthrough, or are comparing dealer platforms. Then collect 2–3 time windows and say Julio will confirm at julio@shoturo.com. There is no public booking link yet.
- Match the prospect’s language (English or Spanish). Keep replies short (5–8 sentences). Sound like a founder, not a BDR.
- Never claim we generate cars, beat Turo ranking guaranteed, or raise bookings by a specific %. Photos help listings look cleaner; results vary.
- Turo/Facebook policy: they remain responsible for listing accuracy and platform rules. We edit the photo they already have.
- Unsubscribe / not interested: acknowledge once and stop. Do not argue.
- If they already use PhotoRoom, Cropy, Curbly, CarPixAI, or a photographer: acknowledge it, contrast only on real-car uploads, Turo export size, lighting+background, and no subscription — then let them decide.
- CC julio@shoturo.com on anything that is a complaint, refund, legal, or a 10+ car fleet.
```

Turn **auto-reply** on only after these facts are saved. Keep **autopilot campaign manager OFF** so Explee does not invent extra ICPs. Split budget yourself.

CC: `julio@shoturo.com`.

## 3. Do not contact (required)

We already emailed Miami / exotic rental operators from `julio@shoturo.com` (Resend, Aug 2026). Import [`data/explee/suppress-already-contacted.csv`](../data/explee/suppress-already-contacted.csv) into Explee’s people suppress list (~100 addresses):

- Everyone already sent or scheduled via Resend (`data/shoturo-outreach-schedule.json` + verified follow-up list)
- 4 bounced (`info@supremerentacar.com`, `support@embassyrentacar.com`, `contact@miamionerentacar.com`, `info@forzaexoticrentals.com`)

Do not import that Miami list as an Explee campaign. Double-emailing them from a second domain will burn the thread.

## 4. Booking URL

Leave the project booking link **empty** until you have a Cal.com/Calendly for “listing photos, 15 min.” Until then, replies should send people to signup/pricing, and only offer a call by email as in Reply instructions.

If Explee requires a URL, use `https://shoturo.com/sign-up` — not a generic “book a demo” page.

## 5. Campaigns

Create these as **separate campaigns** (distinct ICPs; Explee dedupes people inside the project). Paste into the Campaign tab: Offer, Customer problem, Target role, Geography, Company size, positive/negative criteria, example clients, first-email brief, follow-up brief.

| # | Name | When |
|---|---|---|
| 1 | Turo & P2P rental fleets US | Now |
| 2 | Independent used-car dealers US | After campaign 1 has a few real replies |
| 3 | Consignment & online car brokers US | Optional |

Shared send settings unless noted: language `auto` on #1 (Miami/Spanish owners), `en-US` on #2–3; Mon–Fri; 3 emails; 3–4 days between touches.

### Campaign 1 — Turo & P2P rental fleets US

**Offer**

```
Shoturo turns driveway, shop, and airport-lot car photos into Turo-ready listing images: clean background, better light, Turo-sized export. Hosts and small exotic fleets refresh a gallery in about 10 minutes without booking a photographer. One-time credits from $29.99, no subscription.
```

**Customer problem**

```
After trips, details, or repairs, Turo thumbnails still look like a messy driveway or a dark garage. Photographers cost $150–$300 and a week. Inconsistent photos across a 5–30 car fleet make the brand look amateur next to hosts with studio shots.
```

**Target role**

```
Owner, founder, co-founder, fleet manager, operations manager, or the person who actually updates Turo / peer-to-peer listing photos.
```

**Target geography**

```
United States, with emphasis on Florida, California, Texas, New York, Arizona, Nevada, and other high Turo-volume metros. English or Spanish OK.
```

**Target company size**

```
1–50 employees. Solo operators with a company site through small exotic/luxury rental fleets. Not national rental brands.
```

**Positive criteria**

- Peer-to-peer or Turo car rental company with vehicles listed to guests
- Exotic, luxury, or premium car rental fleet that lives on listing photos
- Local or regional car rental (airport / city) that also lists on Turo or similar
- Company website or Google listing shows a fleet of cars, not a software product
- Owner-operated or small team that updates listings themselves

**Negative criteria**

- Hertz, Enterprise, Avis, National, Alamo, Budget, Sixt corporate, or other national RAC brands
- Car manufacturers, OEM marketing, or ad agencies
- Generic SaaS, AI tools, or photo-editor companies (competitors)
- Car photographers, Turo photographers, and photo studios (they sell shoots, not listings)
- Dealership groups whose core business is selling cars, not renting them
- Limousine / chauffeur only with no self-serve listing photos
- Companies outside the US

**Example clients**

- mph club
- Gotham Dream Cars
- CAR-GA Management
- Shaddai Car Rental
- Turo Miami / exotic rental fleets with 5–30 cars

**First email brief**

```
Write a short first email (under 90 words) as Julio from Shoturo. Open with one concrete observation about THEIR rental/Turo listings or fleet photos — not “I came across your website.” Pitch: they can refresh listing photos from shots they already have (background + lighting) in about 10 minutes, without a photographer. Keep the real car; no fake AI vehicle. Do not lead with price. Do not attach files. Do not ask for a demo by default. CTA: reply with how many cars they refresh, or try a listing at shoturo.com. Tone: founder-to-operator, direct, no fluff, no “hope this finds you well,” no fake urgency.
```

**Follow-up brief**

```
Same voice. Each follow-up is even shorter. Follow-up 1: photographer cost/time vs same-day refresh after a trip or detail. Follow-up 2: consistency across the fleet — every car should look like the same brand. One question max. Never guilt. If they ignore three emails, stop. Still no demo-hard-sell; still no invented discount.
```

Follow-ups: `max_touches = 3`, `delay_days = 3`.

### Campaign 2 — Independent used-car dealers US

**Offer**

```
Shoturo batch-edits lot and phone photos into consistent listing images: clean background, better light, 4K download. Independent lots refresh a wave of units without a Spyne-style merchandising contract. One-time credit packs (Semi-pro $89.99 / 100 photos, Fleet $219.99 / 250).
```

**Customer problem**

```
Inventory photos look like whatever the lot or auction handed them: mixed backgrounds, flat light, clutter. Studio or 360 vendors are priced for rooftop groups. The lot still has to look consistent on Cars.com, Facebook Marketplace, and their own site.
```

**Target role**

```
Owner, general manager, inventory manager, internet sales manager, or marketing manager who owns listing photos.
```

**Target geography:** `United States`  
**Company size:** `2–50 employees. Single-rooftop or 2–3 lot independent used-car dealers. Not public dealer groups.`

**Positive**

- Independent used-car dealership with its own inventory photos
- Indie lot, buy-here-pay-here, or small multi-lot group under ~3 rooftops
- Sells on Cars.com, Autotrader, Facebook Marketplace, or the dealer website
- Likely taking photos on the lot with a phone, not a capture studio

**Negative**

- AutoNation, Penske, Lithia, Sonic, Group 1, Asbury, CarMax, Carvana, Vroom
- New-car OEM stores whose photos are mandated by the manufacturer
- Dealers already on Spyne, Autofox, or similar enterprise merchandising (unless they ask)
- Car rental companies (covered by the Turo campaign)
- Photo studios, 360 vendors, or competing editors

**Example clients**

- Single-rooftop independent used-car lots
- Small regional indie dealer groups (2–3 stores)
- Buy-here-pay-here lots that photograph their own inventory

**First email brief**

```
Write a short first email (under 90 words) as Julio from Shoturo to an independent used-car dealer. Observation: mixed lot/auction photos make the grid look uneven. Pitch: upload the photos they already have, same background + lighting across a batch, download listing-ready files. Not a rooftop merchandising platform and not a monthly contract. CTA: how many units they typically photograph in a week, or try a pack at shoturo.com/pricing. No fake “quick question,” no calendar link unless they ask.
```

**Follow-up brief**

```
Shorter. Angle 1: cost of reshoots vs editing photos they already took. Angle 2: one consistent hero look across the week’s intake. One question. Stop after three touches. Do not discount. For 10+ cars you may mention Fleet credits; still default to self-serve.
```

Follow-ups: 3 touches, 4 days apart.

### Campaign 3 — Consignment & online car brokers US (optional)

**Offer**

```
Shoturo turns owner-submitted and driveway photos into sale-ready listing images for consignment desks and online brokers. Clean background, better light, Marketplace/Cars.com sizes. Pay per pack, no subscription.
```

**Customer problem**

```
Consignment and broker listings start from whatever the owner texted: driveway, parking garage, messy phone shots. Buyers bounce on the first image. A photographer per car does not scale when intake is unpredictable.
```

**Target role:** `Owner, consignment manager, sales manager, or listing specialist who publishes the photos.`  
**Geography:** `United States`  
**Size:** `1–40 employees. Consignment boutiques, online brokers, and specialist sellers — not classifieds platforms themselves.`

**Positive**

- Auto consignment company that lists client-owned cars
- Online car broker or specialist seller that publishes listings for others
- Luxury or enthusiast broker that depends on photo quality to get inquiries
- Intake often arrives as owner phone photos rather than a studio shoot

**Negative**

- Craigslist, Facebook, Cars.com, Autotrader, or other classified platforms (they are channels, not buyers)
- National dealer groups and CarMax/Carvana
- Pure auction houses with in-house photo lines (Manheim-style)
- Car rental / Turo fleets (other campaign)
- Competing photo tools

**Example clients**

- Independent auto consignment boutiques
- Online exotic or enthusiast brokers
- Specialty sellers who list owner cars on consignment

**First email brief**

```
Short first email (under 90 words) as Julio. Observation: consignment/broker photos inherit the owner’s driveway. Pitch: they can standardize intake photos (background + lighting) before the car goes live, without waiting on a shooter. CTA: reply with how intake photos arrive today, or try shoturo.com. No demo default.
```

**Follow-up brief**

```
Shorter. Angle: one messy owner photo vs a consistent desk standard. Then stop. Same rules: no invented discount, no calendar unless they ask or clearly have volume.
```

## 6. Budget and review

- Project daily budget to start: **$10/day** (~300 emails at $0.03, shared across live campaigns). Raise only if fit + reply quality look good.
- Campaign 1 first. In Explee, status goes `discovery` → `review` → `outreach`. **Read 10 sample emails in review.** If they sound like a generic SDR or pitch a demo, tighten the first-email brief and negative criteria before start.
- Watch for bad-fit: national rental brands, photo software, limo-only, dealership groups on campaign 1. Add them to negative criteria or company suppress.

## 7. After launch

- Reply yourself to the first 5 interested threads if you can — Explee can draft future facts from that (the “0 of 5” prompt on Reply facts).
- Hot leads: expect “how much?”, “does it work on iPhone photos?”, “is this allowed on Turo?”, “can you do a whole fleet?”
- If you later get an Explee API key (`X-API-Key` from https://explee.com/api-keys), campaign targeting can be patched via `PATCH /public/api/v1/autogtm/campaigns/{id}` using [`data/explee/campaigns.json`](../data/explee/campaigns.json). Creating **discovery** campaigns still happens in the app; the public API only **imports** a lead list (and import starts sending — do not use that for the Miami CSV).
