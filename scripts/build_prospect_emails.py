#!/usr/bin/env python3
"""Build customized Shoturo outreach emails for the 100-prospect list."""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROSPECTS = ROOT / "data" / "shoturo-prospects-100.csv"
OUT_CSV = ROOT / "data" / "shoturo-prospect-emails-100.csv"
OUT_JSON = ROOT / "data" / "shoturo-prospect-emails-100.json"
SIGN = "Julio\nShoturo\nhttps://shoturo.com"

# Each body is written for one company. Do not offer free work, trials, or credits.
EMAILS: dict[int, tuple[str, str]] = {
    1: (
        "Amped's Turo galleries still look like the lot",
        """Hi — I run Shoturo. I was looking at Amped / Turo Miami Rentals because you actually operate like a host business, not a one-car side hustle.

When cars rotate through MIA, the photos that go live are usually the ones someone took between returns: wet pavement, other inventory in frame, that yellow garage light. Guests bounce before they read the description.

Shoturo takes a real photo of the car and puts it on a clean background with listing lighting. Paid credits, no subscription. I am not asking you to reshoot the fleet.

If you have one car whose Turo photos you already hate, would you rather keep posting those or spend a few minutes replacing them?""",
    ),
    2: (
        "BluStreet Miami listings vs the actual cars",
        """Hi BluStreet —

Your Miami inventory is the kind of fleet people screenshot. The photos on the site do not always match that.

I built Shoturo for operators who cannot wait on a photographer every time a car comes off a trip. Upload the phone photo, keep the car, change the scene.

No free pack, no demo call theater. If a BluStreet listing is underperforming because the first three photos look like a warehouse, that is the job.

Worth running one car through it, on your dime?""",
    ),
    3: (
        "Rizz Rentals photos between trips",
        """Hi Rizz team,

Rizz is clearly in the exotic-for-the-weekend business. That means listings get stale the week you swap a wrap or a plate.

Shoturo is a paid editor for those in-between photos. Not a marketplace, not a photographer. You keep the real car; we fix the driveway.

If you already have a shooter you like, ignore this. If you have been posting iPhone shots of a Huracan next to a dumpster, I would look at shoturo.com before the next listing refresh.""",
    ),
    4: (
        "Forza Miami: the car is fine, the parking lot is not",
        """Hi Forza,

Exotic rentals in Miami live and die on the first thumbnail. Forza's cars are the product; the lot behind them is not.

Shoturo is built for that gap. Real vehicle, new background, listing-ready file. You buy credits when you need them.

I am not going to pretend I sat in your showroom. I am saying if Forza's site photos were shot wherever the car happened to be parked, you already know which ones.

If that is a weekly headache, the tool is shoturo.com.""",
    ),
    5: (
        "Miami Exotic Autos VIP photos that look VIP",
        """Hi —

Miami Exotic Autos sells a VIP story. A lot of VIP sites still use photos with cones, other cars, and that gray South Florida sky.

Shoturo is a paid car-photo editor for listings. Keep the vehicle, drop the mess. No monthly plan.

If VIP@ is the inbox that actually handles the fleet, you already know which car on the site looks cheapest because of the photo, not the MSRP.

Would you pay to fix that one gallery, or is photography already handled in-house?""",
    ),
    6: (
        "Royal Rent A Car vs the Hertz-looking hero shot",
        """Hi reservations team,

Royal has been around MIA long enough that the brand should not look like a counter photo from 2014.

Shoturo is for operators who need the car to look bookable without hiring a studio for every refresh. Paid credits only.

If Royal's site still leads with a lot shot, guests assume airport-counter energy even when the car is better than that.

If someone on your side owns the website photos, they can decide in ten minutes whether Shoturo is useful. Link is shoturo.com.""",
    ),
    7: (
        "Miami One: airport cars that do not look like airport cars",
        """Hi Miami One,

Airport rentals have a photo problem: everything looks like it was taken in Economy parking.

Shoturo keeps the actual car and replaces the background so a listing or a landing page does not scream "lot C." You pay per finished edit. No subscription.

If Miami One's site is only a booking form, this may not matter. If you post cars anywhere public (Turo, Instagram, a fleet page), it does.

Who owns those photos on your side?""",
    ),
    8: (
        "Cars at MIA that should not look like garage level 4",
        """Hi,

Car Rental Airport LLC sits in the least photogenic real estate in Miami. That is not a knock. The light in those garages is what it is.

Shoturo is a paid tool: upload the real car, get a listing photo that is not fluorescent concrete.

I would not use it for insurance photos. I would use it for anything a guest sees before they put down a deposit.

If you publish fleet pictures at all, shoturo.com is the short version.""",
    ),
    9: (
        "Embassy Rent-A-Car site photos",
        """Hi Embassy support,

Embassy is a real rental company, not a three-car Instagram page. The photos still have to compete with Turo hosts who obsess over galleries.

Shoturo is paid software for turning a phone photo of the actual car into something you can put on a site. No trial pack attached to this email.

If your web photos are already shot by a studio, you do not need us. If they are "the car in front of the office," you might.

shoturo.com — Julio""",
    ),
    10: (
        "Supreme Rent A Car listings that look cheap on purpose",
        """Hi Supreme,

Supreme's name does the opposite of a washed-out lot photo. Guests notice the mismatch in about a second.

I built Shoturo so small and mid-size rental shops can refresh listing photos without waiting on a photographer. Credits, not a subscription.

Not offering a complimentary anything. If Supreme already pays someone to shoot every car, delete this.

If you have been listing cars with the office door in the background, look at shoturo.com before the next site update.""",
    ),
    11: (
        "Amani Miami: the cars are the brand",
        """Hi Amani,

Amani's fleet is the marketing. When a listing photo has a chain-link fence, you are arguing with yourself.

Shoturo edits real car photos for listings: background, light, the driveway problem. You pay when you use it.

I am not pitching a rebrand. I am pitching not publishing the worst photo of a good car.

If Amani already has a photographer on retainer, this is noise. If photos are whoever is on shift with an iPhone, it is not.""",
    ),
    12: (
        "Miami Lusso photos that match the name",
        """Hi,

"Lusso" and a photo taken between two SUVs in a Brickell garage do not belong in the same listing.

Shoturo is a paid editor for car listing photos. Real car stays. Scene changes.

If rent@miamilusso.com is where bookings come in, you have seen guests ask "is this the actual car?" because the photos look like a different operation.

Would you rather keep answering that, or replace the gallery on the next refresh? shoturo.com""",
    ),
    13: (
        "Exotic Car Rentals Miami thumbnail problem",
        """Hi,

A lot of Miami exotic sites could be the same WordPress theme. The cars are not the same. The photos often are: front 3/4, parking lot, harsh noon sun.

Shoturo is for getting a usable listing image from the photo you already have. Paid credits. No monthly.

If Exotic Car Rentals Miami already shoots at golden hour on purpose, you will not care. If the site was last updated whenever a new car landed, you might.

shoturo.com if that sounds familiar.""",
    ),
    14: (
        "Rent & Paradise vs the actual driveway",
        """Hi Rent & Paradise,

The name promises a setting. Most Miami rental photos deliver a storage lot.

Shoturo keeps the vehicle and changes the background so a listing does not look like it was shot behind the shop. You buy credits; there is no "free first car" in this note.

If your bookings already come from Instagram and the photos there are tight, ignore me.

If Turo or the website still has cars sitting on stained concrete, that is the product gap.""",
    ),
    15: (
        "Lux Rentals Miami, LLC photos",
        """Hi,

I am emailing the Lux Rentals Miami inbox because the site is a fleet business, not a hobby host.

When LLCs list exotics, the weak point is usually not insurance. It is the first photo looking like the car is still at the warehouse.

Shoturo is paid. Upload a real photo, get a listing version. I will not send a coupon.

If you have one car you cannot show properly until the next shoot, that is the use case. shoturo.com""",
    ),
    16: (
        "mph club cars should not share a parking stripe with a Civic",
        """Hi mph club,

mph club's whole pitch is the club, not the asphalt. Site photos that include neighboring cars undercut that in one glance.

Shoturo is a listing-photo editor for the actual vehicle. Credits, no subscription, nothing complimentary in this email.

If your production already looks like a magazine, you are fine. If ops photos leak onto the booking page, they should not.

Someone on the mph side owns those files. They can decide in a look at shoturo.com.""",
    ),
    17: (
        "iRent photos that do not look like a lot app",
        """Hi iRent,

iRent is easy to confuse with a dozen other Miami rental sites until the photos are specific.

Shoturo is for making the car in the photo look like the car you actually hand over, without the lot clutter. Paid per edit.

I am not asking for a partnership deck. If iRent publishes cars online, the question is whether those files help or hurt the click.

If they hurt, the tool is at shoturo.com.""",
    ),
    18: (
        "Flo Car Rental: JRivera probably already knows which photos are bad",
        """Hi Flo team,

Flo is small enough that someone on the desk has strong opinions about which cars photograph well. Those opinions are usually right.

Shoturo exists for the cars that do not: gray primer sky, wet ground, another Flo car in the back.

Paid credits. No trial. If you already shoot everything on a rooftop, this is a miss.

If you have been delaying a listing because the only photo is from the last return at night, look at shoturo.com.""",
    ),
    19: (
        "Miami Exotic Rentals LLC gallery refresh",
        """Hi,

LLC exotic shops in Miami tend to add cars faster than they add photoshoots. The Gmail inbox is usually where that chaos lands.

Shoturo is a paid editor so a new car can go live without waiting for a Saturday shoot. Real car, cleaner scene.

I will not send unused credits. If the current galleries already convert, leave them.

If a car sat unlisted because the only picture has a ladder in it, that is the job.""",
    ),
    20: (
        "Miami VIP Exotics: Beach in the name, lot in the photo",
        """Hi,

Miami VIP Exotics / the Beach inbox is selling a location. A lot of the photos still look inland and fluorescent.

Shoturo replaces the background on a real car photo so a listing can look like South Beach without faking the vehicle. You pay for the edits you keep.

If you already shoot on Ocean Drive, you do not need this.

If the cars live in a warehouse and only visit the beach in copy, the photos should not advertise the warehouse.""",
    ),
    21: (
        "Unique Exotics Miami should not look like every other unique",
        """Hi Unique Exotics,

Palm Beach / Miami exotics all claim unique. The photos are what actually differentiate, and most do not.

Shoturo is paid listing-photo software. Keep the car, lose the clutter.

I am not pitching a brand campaign. I am pitching not using the same gray sky and white wall as the shop two streets over.

If Unique already has a photographer you trust, stay there. If listings go up from whoever is at the office, shoturo.com.""",
    ),
    22: (
        "OZ-Miami Luxury: 800-number brand, iPhone lot photos",
        """Hi OZ,

An 800 number plus "luxury" sets a bar. Photos taken between deliveries do not meet it.

Shoturo is a credit-based editor for car listings. No subscription. No free bundle in this email.

If OZ's site photos were done by a studio, you can stop reading. If they were done in the same place you store keys, you already know.

shoturo.com if you want the car to look like the phone number sounds.""",
    ),
    23: (
        "305 Rent A Car / MIA Auto photos",
        """Hi,

305rentacar / MIA Auto is a local operation. Local operations usually photograph cars where they park them.

That is honest. It is also why guests pick the competitor with the cleaner thumbnail.

Shoturo is paid. It does not invent a car. It stops the parking lot from being the subject.

If you do not put cars on Turo or a public fleet page, skip this. If you do, look at shoturo.com before the next upload.""",
    ),
    24: (
        "MEX Rent-A-Car Aventura: las fotos del lote",
        """Hola equipo MEX,

Les escribo por las fotos de la sucursal de Aventura, no por un paquete de marketing.

Shoturo es un editor de fotos de autos para anuncios: se queda el carro real, se cambia el fondo y la luz. Se pagan creditos. No hay prueba gratis en este correo.

Si ya disparan las unidades en estudio, ignoren esto. Si las fotos salen del estacionamiento entre entregas, vale la pena mirar shoturo.com.

Julio""",
    ),
    25: (
        "Colusa / COLRAC site photos",
        """Hi COLRAC support,

Colusa's Fort Lauderdale shop is a working rental desk. Working desks take photos between customers.

Shoturo is for turning those photos into something you can put on colrac.com without the lot winning the frame. Paid credits, no subscription.

If support@ is the wrong inbox for website assets, forward it to whoever owns the pictures.

I am not attaching a rate card. The product is at shoturo.com.""",
    ),
    26: (
        "United Rent a Car Miami customer-care photos",
        """Hi customer care,

United's Miami site has to look like a company, not a Facebook Marketplace post. A lot of independent MIA shops blur that line in the hero image.

Shoturo edits real car photos for listings and websites. You pay per finished image.

If United already has a photo vendor, this is not a replacement for wrap shots or damage reports.

If the public fleet images were taken next to the fence, they are costing you clicks. shoturo.com""",
    ),
    27: (
        "HDC Rent A Car: the 800 line vs the thumbnail",
        """Hi HDC,

Toll-free number, local lot. Guests reconcile those two things with the first photo.

Shoturo is a paid car-photo editor. Real vehicle, listing background. No monthly fee, and I am not giving away edits.

If HDC does not publish individual cars, you can ignore this.

If you do, and those files still show traffic cones, that is the whole email. shoturo.com""",
    ),
    28: (
        "Boutique Cars Miami should look boutique",
        """Hi,

Boutique Cars Miami is a specific promise. A photo with three other rentals in the background breaks it.

Shoturo is built for listing photos of the actual car. Credits when you need them. Nothing free here.

If the boutique part is already in the photography, you are set. If the photography is "pull it out of the row and shoot," it is not boutique yet.

shoturo.com — Julio""",
    ),
    29: (
        "Miami Life Cars / MLC photos",
        """Hi MLC,

Miami Life Cars is selling a lifestyle. Lifestyle dies when the photo is a side street with trash cans.

Shoturo keeps the car you own and changes the scene for listing use. Paid, no subscription.

I will not ask for a Zoom. If someone at MLC already hates a gallery, they can run that car through shoturo.com and decide.

If every photo is already locked and on-brand, delete this.""",
    ),
    30: (
        "Rushing Rentals: Florida host photos between bookings",
        """Hi Rushing,

Rushing looks like a host operation that actually turns cars, which means photos go stale every time a car comes back dirty or a new one joins.

Shoturo is a paid editor for Turo-style listing photos. Not a replacement for a real shoot on a hero car. Useful the week you cannot get a photographer.

No free credits in this email. If Rushing already reshoots every unit, you will not need it.

If you have listed a car with yesterday's return photo, you already know the problem.""",
    ),
    31: (
        "NexGen Luxe listings",
        """Hi NexGen,

NexGen Luxe sounds like a future-fleet brand. The photos on a lot of Miami "luxe" sites still look like 2018 Craigslist.

Shoturo is paid software for car listing photos. Upload the real car.

If info@ is only a form dump, someone still decides what goes on the site.

I am not offering a complimentary test. If a NexGen car is live with a bad first image, that is the conversation. shoturo.com""",
    ),
    32: (
        "Sunset Exotics Miami: name vs the parking lot",
        """Hi,

Sunset Exotics is a strong name. It implies a time of day most operators do not wait for.

Shoturo will not give you a real sunset on demand in a magical way I will oversell. It will take the actual car and get it off the stained concrete for a listing.

Paid credits. No gift.

If you already shoot at the causeway at 6:30, you do not need us. If the Gmail inbox is full of "can you send better pics," you might.""",
    ),
    33: (
        "Kristin / Lou La Vie listing photos",
        """Hi Kristin,

Lou La Vie is not a generic Miami exotic shop, which is why a generic lot photo is a worse mismatch than it is for the shops that are generic.

Shoturo is a paid editor for real car photos used in listings. I am emailing you because your name is on the public contact, not because I scraped a staff directory.

No free work. If Lou La Vie already produces its own imagery, say so and I will stop.

If a car is sitting unpublished because the only files are from intake, shoturo.com is built for that gap.""",
    ),
    34: (
        "Miami Exotic Cars info@ photos",
        """Hi,

Miami Exotic Cars is a name people search. Searchers then judge the thumbnail.

Shoturo is for operators who need listing photos of the real car without a full production. Credits, not a subscription. Nothing complimentary attached.

If your current site photography already looks like a lookbook, you are done.

If it looks like the last place the car was parked, that is the gap.""",
    ),
    35: (
        "AGEMBRAND support: the cars vs the website files",
        """Hi AGEMBRAND support,

AGEMBRAND reads like a label, not a rental desk. Labels usually have a photo problem when ops uploads beat the brand folder.

Shoturo is a paid listing-photo editor. Keep the vehicle, change the scene.

I am not looking for a collab post. If support handles site content, you already know which images you wince at.

Those are the ones to run through shoturo.com, on your own credits.""",
    ),
    36: (
        "I95 Exotics: highway name, warehouse photos",
        """Hi I95 Exotics,

I95 is a Florida logistics name. Guests still want the car to look like a weekend, not a shoulder.

Shoturo takes a real photo and makes a listing image that is not the warehouse. You pay for edits. I am not sending a starter pack.

If I95 already shoots every car the day it arrives, skip this.

If cars go live with whatever was on the phone from pickup, look at shoturo.com.""",
    ),
    37: (
        "Eddy — Archie's Rentals MIA photos",
        """Eddy,

Archie's is a named shop, which usually means you are close to the cars and the photos. That is good until the photos are whatever happened between returns.

Shoturo is paid. It keeps the actual car and cleans the scene for Turo / site listings.

I am not offering you a free run. If you already have a photographer you like in Miami, keep them for the cars that matter.

If a car is sitting because you do not want to post the garage shot, that is the tool: shoturo.com

Julio""",
    ),
    38: (
        "WS Auto Rental Miami site images",
        """Hi WS Auto,

WS Auto Rental is easy to scroll past if the first image looks like every other NW Miami lot.

Shoturo is a credit-based editor for car photos you already have. No subscription, no freebie.

If info@ does not own the website, forward this to whoever uploads the cars.

If you do own it, you already know the photo you hesitate to crop. That is the one.""",
    ),
    39: (
        "Jason — Rovou galleries",
        """Jason,

Rovou is a name people remember. The photos have to keep up or the site feels like a holding page.

Shoturo is a paid editor for listing photos of the real car. I am writing you because Jason@rovou.com is public, not because I have a clever sequence.

No complimentary credits. If Rovou already invests in production, stay there.

If a car is live with a photo you would not send a client, shoturo.com is the faster fix than waiting on a full shoot.""",
    ),
    40: (
        "Alpha Exotics: the Gmail inbox and the listings",
        """Hi Alpha,

Alpha Exotics Rental is the kind of shop where the Gmail inbox is also the photo inbox.

Shoturo is for getting a car listed without waiting for a weekend shooter. Real car, listing scene. You pay.

I will not pretend Alpha is the only Miami exotic shop. I will say the shops that win the click usually win the first image.

If that is already you, ignore this. If not, shoturo.com.""",
    ),
    41: (
        "VIP Miami Auto photos that look VIP",
        """Hi,

VIP Miami Auto's Gmail is public. The photos on a lot of "VIP" shops are not.

Shoturo is paid listing-photo software. It does not replace a photographer for a campaign. It replaces the "we needed it live today" driveway shot.

No trial buried in a P.S.

If VIP already shoots cars properly, you will not need it. If guests have asked whether the car is as clean as the listing, that is a photo problem as often as a detailing problem.""",
    ),
    42: (
        "Drive Autohouse inventory photos",
        """Hi Drive Autohouse,

Autohouse usually means sales plus rental, which means photos do double duty and get neglected on both.

Shoturo is a paid editor for the actual vehicle. Listing background, not a studio fantasy of a car you do not have.

If Drive already has a process for every VIN, skip this.

If cars sit on the site with the same three-quarter shot from intake day, look at shoturo.com.""",
    ),
    43: (
        "Liv Exotic Rentals contact photos",
        """Hi Liv,

Liv Exotic Rentals is a small enough name that the photos are the brand whether you planned that or not.

Shoturo: real car photo in, listing photo out. Credits. No subscription. No gift.

If contact@ is a black hole, sorry. If a human reads it, you know which listing you would not send to a friend.

That listing is the test. shoturo.com""",
    ),
    44: (
        "Apex Exotics 561 photos",
        """Hi Apex,

South Florida Apex / 561 is a different market than Miami Beach shops. More residential lots, worse backgrounds.

Shoturo is paid software for turning those photos into listings. I am not attaching a discount.

If Apex already shoots at a park on purpose, you are fine.

If the public photos still include mailboxes and neighboring driveways, guests notice. shoturo.com""",
    ),
    45: (
        "Flex Exotics: the two email problem, and the photos",
        """Hi Flex,

Your site has had more than one email on it, which usually means the operation grew faster than the paperwork. Photos often lag the same way.

Shoturo is a paid editor for car listing photos. Real vehicle, cleaner scene.

I am not here to sort the domain. I am here because Flex cars still have to win a thumbnail against shops that obsess over galleries.

If you already obsess, ignore me. If not, shoturo.com.""",
    ),
    46: (
        "Velocity LA: FAQ is tight, photos have to be",
        """Hi Velocity,

I read the Velocity Exotic FAQs. You already make people email license and insurance to info@. The bar for "send us files" is high. The bar for public car photos should match.

Shoturo is a paid listing-photo editor. Keep the real car. Change the lot.

Los Angeles guests compare you to every Beverly Hills thumbnail. A photo with another customer’s car in it loses that comparison immediately.

No free edits. If Velocity already produces clean fleet images, you will not need this. If ops photos leak onto the site, you will.""",
    ),
    47: (
        "777 Exotics: one brand, two cities, same lot problem",
        """Hi 777,

777 running LA and Las Vegas is a coordination problem. Photos get taken wherever the car is that afternoon, then reused on both sites.

Shoturo is paid. It lets you publish the same real car in a listing-ready scene without flying a photographer between Robertson and Highland.

I am not offering a two-city bundle. If 777 already has a production person, stay with them.

If Vegas photos look like a warehouse and LA photos look like a different company, that is the gap. shoturo.com""",
    ),
    48: (
        "DT Exotics LV: Strip cars, industrial photos",
        """Hi DT Exotics,

Las Vegas exotic shops sell the Strip. A lot of the photography is still the industrial park off the 15.

Shoturo keeps the actual car and changes the background for listing use. Credits, no subscription, nothing free in this email.

If DT already shoots cars on Las Vegas Blvd, you do not need us.

If bachelor-party traffic is booking off photos that look like a warehouse, those photos are leaving money on the table.""",
    ),
    49: (
        "VSSR: 24/7 desk, leftover photos",
        """Hi VSSR,

A 24/7 exotic desk in Vegas means cars move at 2am. The photos on the site do not.

Shoturo is for refreshing a listing from the photo you can actually get, not the photo you wish you scheduled. Paid per edit.

I will not pretend VSSR is a Turo host. You still show cars online.

If those files were shot once and never touched, look at shoturo.com before the next peak weekend.""",
    ),
    50: (
        "LVC Exotics Gmail and the fleet page",
        """Hi LVC,

lvcexotics@gmail.com is a working inbox. Working inboxes get "can you send pics" at the worst time.

Shoturo is a paid editor so the pics you send are not the parking-lot originals. Real car stays in the frame.

No complimentary pack. If LVC already has a shooter on call, keep them.

If you have sent a guest a photo you were embarrassed by, you already know why I am writing.""",
    ),
    51: (
        "Gotham Dream Cars: 20 years, some photos still look like intake",
        """Hi Gotham,

Gotham Dream Cars has been doing this long enough that the brand should not share a visual language with a new Instagram rental page.

Shoturo is paid listing-photo software. It will not replace a Dream Car Tour film. It will stop a hero car from going on the site with a Teaneck parking stripe as the setting.

No trial attached. If Gotham’s production is already in-house and tight, this is a miss.

If a car was added to the fleet page from a delivery photo, that is the miss on your side.""",
    ),
    52: (
        "AAXOTICS: NY/NJ/CT delivery, one photo language",
        """Hi AAXOTICS,

You sell delivery across NY, NJ, CT, the Hamptons. The cars are in different places. The website still needs one standard of photo.

Shoturo is a paid editor for the real car so a Montauk delivery photo and a Teaneck lot photo do not look like two companies.

I am not offering a regional deal. If AAXOTICS already shoots a catalog, ignore this.

If ops photos become listing photos because the car is on the East End this week, look at shoturo.com.""",
    ),
    53: (
        "Modus NYC: chauffeur brand, rental photos",
        """Hi Modus,

Modus sits in that NYC mix of chauffeur and exotic rental. The photography often leans chauffeur (black car, hotel curb) even when the product is a supercar.

Shoturo is for listing photos of the actual vehicle in a scene that matches what you are selling that week. Credits, no subscription.

Nothing free. If Modus already has a photographer on the books, stay there.

If the site mixes Sprinter energy with Huracan energy in the same grid, guests feel it.""",
    ),
    54: (
        "Royal International Orlando: MCO delivery, hotel-lot photos",
        """Hi Royal International,

You deliver to MCO and the parks. Those handoffs happen in the least photogenic places in Orlando.

Shoturo is a paid editor so the listing does not look like Terminal B parking. The car in the photo is still yours.

rental@ is a serious inbox, so I will not waste it on a "quick gift." If Royal already produces catalog images, you are fine.

If a Ferrari went live with a photo from the hotel porte-cochere, you already know the problem. shoturo.com""",
    ),
    55: (
        "Axel Luxury Chicago: cars, jets, and leftover car photos",
        """Hi Axel,

Axel sells cars, jets, yachts. The car photos have to hold up next to the other two, and they often do not.

Shoturo is listing-photo software for the actual car. Paid credits. No subscription.

I am not pitching aviation. If the exotic grid on axelluxury.com was shot properly, ignore this.

If a Urus is sitting on the site with a West Loop garage wall behind it, that image is losing to every other Chicago exotic shop.""",
    ),
    56: (
        "CHI Exotic Performance: the Gmail grid",
        """Hi CHI Exotic,

Your site lists daily rates in a simple grid. That only works if the thumbnail does not look like a Facebook Marketplace C8.

Shoturo is paid. Real car, listing scene.

chiexoticperformance@gmail.com suggests a tight team. Tight teams skip photoshoots when the calendar fills.

If that has happened, shoturo.com is the fix for the next car, not a rebrand.""",
    ),
    57: (
        "Royal Exotics Houston sales photos",
        """Hi sales,

Houston exotic shops compete with Dallas shops on Instagram whether they want to or not. The photos are the fight.

Shoturo is a paid editor for listing images of the real vehicle. No monthly, no free pack in this email.

If Royal Exotics already shoots catalog-style, sales@ does not need this.

If a car is being sold off a photo from the lot lights, that is a listing problem. shoturo.com""",
    ),
    58: (
        "Pacific Luxe: Santa Monica boutique, not a lot photo",
        """Hi Pacific Luxe,

The contact page is clear: boutique fleet, Santa Monica, text first. That positioning dies if the Porsche photos look like a shared driveway.

Shoturo is paid listing-photo software for the car you actually have. I am not offering a complimentary edit to "see if we like each other."

If Pacific Luxe already photographs every car the way the site reads, you are good.

If a car went live from a phone photo after a Malibu drop, you know. shoturo.com""",
    ),
    59: (
        "MTB Exotics Dallas: showroom hours, website photos",
        """Hi MTB,

You put the Carpenter Fwy address and the hours on the contact page. That is a real shop. Real shops photograph cars in the worst light because that is when they have time.

Shoturo is a paid editor for those files. Keep the car, change the scene.

No free credits. If MTB already walks cars outside for photos, you may still want a cleaner background than the frontage road.

If a listing is underperforming, look at the first image before you look at the rate. shoturo.com""",
    ),
    60: (
        "Roma Exotics Dallas bookings",
        """Hi Roma,

bookings@romaexoticrentals.com is the inbox that gets "got any pics of the Urus?" at 9pm.

Shoturo is for answering with a listing-quality image of the real car instead of a fluorescent showroom shot. You pay for the edits.

I will not send a sample pack. If Roma already has a content person, keep them.

If you have ever hesitated before attaching a photo to a quote, that hesitation is the product.""",
    ),
    61: (
        "Apex Scottsdale: reservations photos",
        """Hi Apex,

Scottsdale / Phoenix light is either perfect or brutal. A lot of exotic shops shoot at noon anyway because the car is free then.

Shoturo is a paid listing editor for the real vehicle when the photo you have is the wrong hour. Credits, no subscription.

Nothing complimentary. If Apex already waits for better light, you may not need this.

If reservations@ is sending guests photos from the last return in a garage, those photos are doing the selling. They should be better.""",
    ),
    62: (
        "Vertex Exotics sales images",
        """Hi Vertex sales,

sales@vertexexotics.com is a commercial inbox. Commercial inboxes usually attach the same three photos to every quote.

Shoturo is paid software to make those three photos look like listings instead of lot surveillance.

I am not offering a demo hour. If Vertex already has a photographer, stay there.

If the files you send still include other inventory, you are selling the lot, not the car. shoturo.com""",
    ),
    63: (
        "Elite Exotics Tampa Gmail listings",
        """Hi Elite Tampa,

Tampa exotic inventory turns for events and weekends. Photos lag.

Shoturo is a paid editor for Turo-style and site listings of the actual car. No free credits, no "founder rate."

If Elite already shoots every car on Bayshore, you are fine.

If a car hit the site with a photo from the shop lights, look at shoturo.com before the next bachelor weekend.""",
    ),
    64: (
        "Seattle Exotic Rentals: Renton light, listing photos",
        """Hi Seattle Exotic,

Renton / Seattle light is gray more days than not. That is the photo. Guests still compare you to LA shops.

Shoturo is paid listing-photo software. Real car, scene that is not a wet industrial park.

contact@ is public, so this is not a mystery sequence. I am not giving away edits.

If you already wait for a clear day, you will wait a lot. If you list anyway, the tool is shoturo.com.""",
    ),
    65: (
        "SD Exotic: cars and yachts, car photos last",
        """Hi SD Exotic,

You sell cars and yachts. The yacht photos usually win. The car photos get whatever time is left.

Shoturo is a paid editor for the car side: keep the vehicle, fix the lot. No subscription.

I will not pitch the yacht business. If the San Diego car grid already looks finished, ignore this.

If a Lambo is on the site with a marina parking stripe, that image is doing the brand a disservice.""",
    ),
    66: (
        "Rent Exotics La Jolla: Torrey Pines address, lot photos",
        """Hi Rent Exotics,

La Jolla / Torrey Pines is a location people pay for. A photo that looks like any San Diego industrial court wastes it.

Shoturo is paid. Listing photo from the real car. Nothing free.

If rent@ already sends catalog images, you do not need this.

If quotes go out with a phone photo from the last return, that is the file to stop using. shoturo.com""",
    ),
    67: (
        "Pablo — Shoturo is not a Turo shoot replacement",
        """Pablo,

I am emailing staff@turophotographer.com because you already shoot Turo cars in Tampa, Miami, and Phoenix. I am not asking you to stop.

Hosts add a car on a Wednesday and want it live Thursday. You are booked. They post a driveway photo. That listing then competes with the work you did on their other cars.

Shoturo is a paid editor for that ugly gap. It is not a $175 on-site session and I will not pretend it is.

If hosts already wait for you, good. If they keep asking you to "just fix the background" on files you did not shoot, that is a different job — and it is paid on our side, not a free sample.

shoturo.com

Julio""",
    ),
    68: (
        "Kenneth — Turo photographer note, not a poach",
        """Kenneth,

You are listed on Turo's host photographer page. I am not trying to take those jobs.

I built Shoturo for the week a host cannot book you: new car, bad light, they still hit publish. Paid credits. No free pack.

If you already tell hosts to wait, keep doing that. If they send you iPhone shots asking you to "make it look like your work" for nothing, that is unpaid editing.

I would rather they buy the tool than dump that on you. If that is a non-issue in your city, ignore this.

Julio, Shoturo""",
    ),
    69: (
        "Cyrus — between Turo shoots",
        """Cyrus,

Your Turo photographer listing uses picsilated@gmail.com, so this is going to the address hosts already have.

Shoturo is paid software for listing photos when there is no shoot on the calendar. It keeps the real car. It is not a substitute for you.

I am not offering free anything, including a "partner rate."

If hosts in your area already wait for you, you will not care. If they publish junk between sessions and then blame "photos" when the car does not book, that junk is the problem I am building for.""",
    ),
    70: (
        "Chris — mac.com and Turo hosts who will not wait",
        """Chris,

chrisdegail@mac.com is on Turo's photographer list. Hosts who email a Mac.com address are usually the ones who still care about files.

Shoturo is for the hosts who do not wait: they have a driveway photo and a listing that needs to go live. They pay for credits. I am not giving them a trial via this email either.

If that undercuts your shoot, say so. My view is the driveway listing already undercuts you.

If you want to see what the tool does to a file you did not shoot, the site is shoturo.com. Paid.""",
    ),
    71: (
        "Ed Koziarski — Turo list, listing software",
        """Ed,

edmkoz@gmail.com is on the Turo photographer directory. Short note.

Hosts will keep publishing bad photos when they cannot book you. Shoturo is a paid editor for that. It is not a photographer.

No complimentary credits, no affiliate pitch unless you ask.

If you already refuse to retouch host iPhone photos, good. Point them at a tool or keep refusing. I built the tool.""",
    ),
    72: (
        "Shawn Silver — Turo hosts and midweek cars",
        """Shawn,

You are on Turo's photographer page. Midweek inventory is the failure mode: host adds a car, you are booked Saturday, listing goes up with a garage shot.

Shoturo is paid. Real car, listing scene.

I will not offer you a free seat. If you want hosts to stop competing with your work using junk photos, they need something in between "book Shawn" and "publish the driveway."

That is all this is. shoturo.com""",
    ),
    73: (
        "Yasar — onceawanatime, Turo listings",
        """Yasar,

Your Turo photographer contact is public. I am using it once.

Shoturo is a paid listing-photo editor for hosts who will not wait for a shoot. I do not want your calendar. I want those hosts to stop going live with a wet driveway.

No free credits. If you already handle every car in your city, this is irrelevant.

If you have a folder of "please fix this, I already listed it," that folder is the product.""",
    ),
    74: (
        "Bernice — bjaking@me.com, Turo photographer",
        """Bernice,

You are listed as a Turo photographer. I am not hiring, and I am not asking you to reshoot on spec.

Shoturo is paid software for hosts who publish between sessions. The car stays real. The scene gets usable.

Nothing complimentary in this email.

If your hosts already treat photography as a real line item, they will keep booking you. The ones who do not are already hurting both of you with bad thumbnails.""",
    ),
    75: (
        "Chase Hoffman — Turo directory",
        """Chase,

c.n.hoffman@gmail.com is on Turo's photographer list. Direct note.

I built Shoturo so a host can pay to turn a phone photo into a listing image when they cannot book a photographer. Credits. No subscription. No freebie.

If that sounds like it cheapens the work, the cheap version already exists: they publish the phone photo.

If you have a view on whether hosts should even do that, I will read a reply. Otherwise shoturo.com is the product.""",
    ),
    76: (
        "Ed Serecky — Turo photographer",
        """Ed,

ed.serecky@gmail.com showed up on Turo's host photographer page. That is the only reason you are getting this.

Shoturo is a paid editor, not a photography service. Hosts use it when they refuse to wait.

I am not offering a joint webinar or free credits.

If you already tell hosts "wait until we can shoot," keep telling them. The ones who do not wait are the ones I built this for.""",
    ),
    77: (
        "Erik — Texas Turo photographer inbox",
        """Erik,

erikmarroquintx@gmail.com reads like a Texas Turo photographer inbox, which matches the directory listing.

Texas hosts add trucks and SUVs constantly. They also photograph them in the worst suburban light.

Shoturo is paid listing-photo software for that. Not a replacement for you.

No trial attached. If Texas hosts already book you for every unit, you will not need to think about this.

If they send you "can you just swap the background" on a file from their driveway, that is unpaid work I would rather they pay a tool for.""",
    ),
    78: (
        "Raymond — RS Photography LLC / Turo",
        """Raymond,

rsauceda@rsphotographyllc.com is a business domain on Turo's photographer list, so I am treating this as a studio inbox.

Shoturo is paid software hosts use between shoots. I am not asking RS Photography to white-label it.

No complimentary package.

If your Turo clients already stay in their lane (you shoot, they list), good. If they forward you iPhone photos at night, that is the gap.""",
    ),
    79: (
        "Antoni — Outlook address on Turo's list",
        """Antoni,

antonimdabrowski@outlook.com is on the Turo photographer directory.

Shoturo is a paid editor for listing photos of a real car when there is no shoot. I will not dress that up.

Nothing free. If you want hosts to only use professional files, they need a reason not to publish the garage shot.

I built one. shoturo.com""",
    ),
    80: (
        "Tom Rueby — Turo photographer",
        """Tom,

whatthepuck@gmail.com is a memorable Turo photographer contact. Short version:

Hosts will list cars with bad photos. Shoturo is paid software for making those photos listing-shaped without booking you. It will not look like your shoot. It will look better than the driveway.

I am not giving away credits.

If that is a threat to your work, I doubt it. The driveway listing is the threat.""",
    ),
    81: (
        "Guido — Turo photographer directory",
        """Guido,

budaniguido@gmail.com is on Turo's photographer page.

Shoturo is for hosts who publish anyway. Paid credits. No subscription. No free sample hiding in a P.S.

If you already have more Turo work than you want, you can ignore a product built for the leftover listings.

If those leftover listings make the whole category look sloppy, that is why I am building it.""",
    ),
    82: (
        "Carlos — Miami Turo photographer",
        """Carlos,

miamifever@gmail.com plus the Turo photographer list is a Miami inbox. Miami hosts add cars constantly and photograph them in parking garages.

Shoturo is paid listing-photo software for that garage photo. It is not a Brickell shoot.

I will not offer free edits to "try it."

If your hosts already wait for you, they are the good ones. The rest are live on Turo with concrete and fluorescent lights. That is the set I am after.""",
    ),
    83: (
        "Brook Harris Photography / Turo",
        """Brook,

brookharrisphotography@gmail.com is on Turo's photographer directory.

Shoturo is a paid tool hosts use when they cannot book Brook Harris Photography. I am saying the name on purpose so this does not read like a mail merge.

No free credits. I am not asking you to promote it.

If hosts already treat your shoot as required, nothing changes. If they list first and shoot later, the first week of photos is what I am targeting.""",
    ),
    84: (
        "Jimin — Turo photographer",
        """Jimin,

shutterspeedjz@gmail.com is on Turo's host photographer page.

Shoturo is paid software: real car, listing scene, credits. It will not match a photographer who cares about shutter speed. It will beat a host who shoots at noon in a driveway.

Nothing complimentary.

If you want hosts to only use your files, they still need a stopgap that is not "publish the driveway." That stopgap is the product.""",
    ),
    85: (
        "John Baldwin — hello@johnybaldwin.com",
        """John,

hello@johnybaldwin.com is a proper studio contact on Turo's photographer list.

Shoturo is not a studio. It is a paid listing editor for hosts who will list a car tonight.

I am not offering a partnership or free work.

If your Turo clients already come to you before they publish, you are fine. If they publish, underperform, then call you, the underperformance started with the photos they already posted.""",
    ),
    86: (
        "Pablo (personal) — same note, different inbox",
        """Pablo,

pfrobles@yahoo.com is on Turo's photographer directory in addition to the turophotographer.com inbox. Sending this once here so it is not only on staff@.

You cover Tampa, Miami, Phoenix. Hosts in those cities add cars when you are in another city.

Shoturo is paid software for the listing they will publish anyway. It is not your $175 session.

No free credits. If you want them to wait, tell them to wait. The ones who will not wait are going to post something. I would rather it not be a garage.""",
    ),
    87: (
        "Evan — Turo photographer",
        """Evan,

ekrammephotos@gmail.com is listed for Turo hosts.

Shoturo is a paid editor for listing photos between shoots. Real car. No subscription.

I will not send a free test image.

If your hosts already treat photography as non-negotiable, this email is wasted. If they treat it as optional until the car does not book, they are the user.""",
    ),
    88: (
        "Tomas Patlan — Turo directory",
        """Tomas,

patlantomas@gmail.com is on the Turo photographer page.

Shoturo is paid listing-photo software for hosts who publish without you. I am not asking for a shoutout.

No complimentary anything.

If you have told a host "do not use that photo" and they used it anyway, that is the behavior I am building around.""",
    ),
    89: (
        "Dave — Legacy Images / Turo",
        """Dave,

dave@legacyimagesphotography.com is a studio domain on Turo's photographer list.

Legacy Images is the wrong place to pitch "AI will replace your shoot." I am not pitching that.

Shoturo is paid software for hosts who will not book Legacy Images this week but will still list the car. The car in the file is real.

Nothing free. If that user is not someone you want existing, I still think they exist. shoturo.com""",
    ),
    90: (
        "Jahshua — Turo photographer",
        """Jahshua,

jahshuaphotography@icloud.com is on Turo's photographer directory.

Shoturo is a paid editor. Hosts use it when they cannot get a photographer on the calendar. I am not giving iCloud a trial code.

If you already have more Turo work than you want, skip this.

If hosts keep sending iPhone photos with "can you make this work," that is editing labor. Charge them or send them to a tool. I built the tool.""",
    ),
    91: (
        "Jed — jedsmedia, Turo hosts",
        """Jed,

jedsmedia@gmail.com is on Turo's photographer list.

Shoturo is paid listing-photo software. It is closer to a media workflow than to a photoshoot, which is why I am writing a media inbox.

No free credits. No "we'd love to collab."

If Turo hosts already pay you to shoot, keep that. If they also ask you to rescue a listing with files you did not make, that rescue is a product now. shoturo.com""",
    ),
    92: (
        "Sid — vnksm.photo, Turo",
        """Sid,

vnksm.photo@gmail.com is on the Turo photographer directory.

Shoturo is a paid editor for the listing a host will publish without a shoot. Real car, different scene.

Nothing complimentary.

If your Turo work is already the full gallery, you do not need this in your life. If hosts list a car with two photos from a parking garage, those two photos are the market.""",
    ),
    93: (
        "Katie Fisher Photography / Turo hosts",
        """Katie,

katiefisherphotography@gmail.com is listed for Turo hosts.

Shoturo is paid software for hosts who skip a photographer and still list. I will not call it "just as good as Katie Fisher Photography." It is not.

It is better than the driveway. They pay. I am not giving a free round.

If your hosts already book you first, nothing to do. If they list first, that first gallery is what I am after.""",
    ),
    94: (
        "Timothy Wong — tkwongdesigns, Turo",
        """Timothy,

tkwongdesigns@gmail.com sits on Turo's photographer page, which reads more design than "weekend shooter."

Shoturo is a paid listing editor. Hosts use it when design is not on the calendar.

No free credits. I am not asking you to add it to a services page.

If Turo hosts already treat you as production, good. If they treat production as optional, their live listings are the problem.""",
    ),
    95: (
        "Ryan Bula — Turo photographer",
        """Ryan,

bula.ryan@gmail.com is on Turo's photographer directory.

Shoturo is paid. Listing photos from a real car when the host will not wait. No subscription.

I will not offer a free batch.

If you want a one-line version: I would rather a host pay a tool than go live with a garage photo that makes the next host think photography is optional.""",
    ),
    96: (
        "Amanda — amandamariephoto, Turo list",
        """Amanda,

amanda@amandamariephoto.com is a studio address on Turo's photographer list.

Shoturo is not a photography studio. It is a paid editor for hosts who list anyway.

Nothing free, including "a few test images for the portfolio."

If your Turo clients already wait for a session, they are not the user. The user is the host who listed last night with three photos from the apartment garage.""",
    ),
    97: (
        "Jeremy Townsend — Turo photographer",
        """Jeremy,

thejeremytownsend@gmail.com is on Turo's photographer page.

Shoturo is paid listing-photo software. I am not asking you to change how you shoot.

I am saying hosts will publish without you. The photos they use should not look like a crime scene in a driveway.

No complimentary credits. If that host is not your problem, fair. They are still on Turo next to your work.""",
    ),
    98: (
        "Jessica Shaw Photo / Turo",
        """Jessica,

jessicashawphoto@gmail.com is listed for Turo hosts.

Shoturo is a paid editor for listing photos between shoots. I will not claim it replaces Jessica Shaw Photo.

I will claim a host with a garage photo is already replacing you with something worse.

No trial attached. If your hosts book you before they list, you can ignore the product. If they list first, that first week is the product.""",
    ),
    99: (
        "Mohammad / SNK Works — Turo photographer",
        """Mohammad,

info@snkworks.com is on Turo's photographer directory, so this is going to a company inbox.

Shoturo is paid software hosts use when they cannot book a photographer. Real car, listing scene. Credits, no subscription.

I am not offering SNK a free seat or a white-label deal in this email.

If SNK already owns the Turo photography in your market, the leftover listings are still live. Those leftovers are what I am building for. shoturo.com""",
    ),
    100: (
        "Rod Erickson — Turo photographer",
        """Rod,

rod.m.erickson@gmail.com is on Turo's host photographer page.

Shoturo is a paid editor for hosts who will list a car without a shoot. That is the whole pitch.

No free credits, no calendar invite, no PDF.

If you already tell hosts to wait, keep telling them. The ones who will not wait are going to post something. I built the paid something that is not a garage wall.""",
    ),
}

OFFER_FREE = re.compile(
    r"(get a free|enjoy a free|try (it )?free|free trial|on the house|no cost to you)",
    re.I,
)
SLOP = re.compile(
    r"hope this (email )?finds you|I('d| would) love to|game-?chang|unlock your|leverage |circling back|just following up|as an AI|delve |elevate your|we're excited|synergy|cutting-edge|circle back",
    re.I,
)


def main() -> None:
    prospects = {int(r["id"]): r for r in csv.DictReader(PROSPECTS.open())}
    missing = sorted(set(prospects) - set(EMAILS))
    extra = sorted(set(EMAILS) - set(prospects))
    if missing or extra:
        raise SystemExit(f"id mismatch missing={missing} extra={extra}")

    rows = []
    subjects = []
    bodies = []
    for i in range(1, 101):
        subj, body = EMAILS[i]
        body = body.strip() + "\n\n" + SIGN
        if OFFER_FREE.search(subj) or OFFER_FREE.search(body):
            raise SystemExit(f"free-offer language in id={i}: {OFFER_FREE.search(subj) or OFFER_FREE.search(body)}")
        if SLOP.search(subj) or SLOP.search(body):
            raise SystemExit(f"slop phrase in id={i}: {SLOP.search(subj) or SLOP.search(body)}")
        # Allow 'free' only inside 'free then' etc - already banned
        p = prospects[i]
        rows.append(
            {
                "id": i,
                "name": p["name"],
                "email": p["email"],
                "segment": p["segment"],
                "metro": p["metro"],
                "subject": subj,
                "body": body,
            }
        )
        subjects.append(subj.strip().lower())
        bodies.append(re.sub(r"\s+", " ", body).lower())

    if len(set(subjects)) != 100:
        raise SystemExit("duplicate subjects")
    # first 80 chars of body should be unique enough
    heads = [b[:90] for b in bodies]
    if len(set(heads)) != 100:
        raise SystemExit("duplicate body openings")

    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {len(rows)} emails -> {OUT_CSV.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
