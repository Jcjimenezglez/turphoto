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
OUT_MD = ROOT / "docs" / "shoturo-prospect-emails-100-messages.md"
SIGN = "Julio\nShoturo\nhttps://shoturo.com"
CARLOS = "https://turo.com/us/en/host/27374628"

# Simple spoken notes. Only problems that follow from their actual business.
EMAILS: dict[int, tuple[str, str]] = {
    1: (
        "Amped listing photos between trips",
        f"""Hi,

Amped puts cars on Turo. When a car comes back, the photos on the listing are often just whatever you took where it was parked. People click that photo first.

Shoturo takes that photo of the real car and gives it a clean background, so the listing is the car, not the parking spot.

Here's a Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    2: (
        "BluStreet listing photos",
        """Hi BluStreet,

People pick BluStreet from the photos. Those photos are usually taken at the shop, because that's where the cars are.

If you have a regular photo of the car, Shoturo can clean up the background so the listing shows the car, not the shop.""",
    ),
    3: (
        "Rizz photos when a car changes",
        f"""Hi Rizz,

You turn cars a lot. When something changes, Turo can still show the old photos until someone has time to reshoot.

Shoturo lets you update the listing from a photo of the car as it is now.

Miami host with 15 cars doing that: {CARLOS}""",
    ),
    4: (
        "Forza photos on the site",
        """Hi Forza,

People book Forza from the first photo. That photo is usually taken next to the other cars, because that's how a shop works.

Shoturo takes your photo of that Forza car and cleans the background so the first photo is the car.""",
    ),
    5: (
        "Miami Exotic Autos photos",
        f"""Hi,

On a fleet site, some cars look worse than others just because of the photo, not the car.

Shoturo uses the photo you already have of that car and cleans the background so it matches the rest.

Carlos in Miami has 15 cars on Turo: {CARLOS}""",
    ),
    6: (
        "Royal photos at MIA",
        """Hi,

Royal is at the airport. The cars get photographed there. Airport lots don't look great on a website.

Shoturo takes a photo of the real Royal car and puts a cleaner background on it for the listing.""",
    ),
    7: (
        "Miami One airport photos",
        """Hi Miami One,

Your cars live at the airport, so the photos look like the airport. That's normal. It's also what people see before they book.

Shoturo takes that same photo of the Miami One car and cleans the background.""",
    ),
    8: (
        "Car photos from the MIA garage",
        """Hi,

If the cars sit in the garage at MIA, the photos will look like a garage. That's what guests see.

Shoturo starts from a normal photo of the car and gives the listing a cleaner background.""",
    ),
    9: (
        "Embassy website photos",
        """Hi Embassy,

A lot of people looking at rentals now compare you with Turo listings, where the photos are a big deal.

If you have a photo of an Embassy car, Shoturo can make a cleaner listing photo from it.""",
    ),
    10: (
        "Supreme listing photos",
        """Hi Supreme,

The cars are fine. Shop photos on a website often make them look smaller than they are.

Shoturo takes your photo of the Supreme car and cleans the background for the listing.""",
    ),
    11: (
        "Amani photos",
        f"""Hi Amani,

Amani is the cars. If the listing photo was taken in the lot, people look at the lot.

Shoturo uses your photo of the Amani car and cleans that background.

Miami host, 15 cars on Turo: {CARLOS}""",
    ),
    12: (
        "Miami Lusso photos",
        """Hi,

Lusso cars get photographed where they park. On a listing, that can look like a garage, and people wonder if it's the same car.

Shoturo takes that photo of the real Lusso car and cleans the background.""",
    ),
    13: (
        "Exotic Car Rentals Miami photos",
        """Hi,

A lot of Miami exotic shops use the same kind of shop photo. The cars are different. The pictures often aren't.

If you send Shoturo a photo of that specific car, the listing can look like that car, not a generic lot.""",
    ),
    14: (
        "Rent & Paradise photos",
        f"""Hi,

The name is about a nice place. The photos are often just where the car was parked that day.

Shoturo takes the real Rent & Paradise car from your photo and puts a cleaner scene behind it.

Miami Turo host with 15 cars: {CARLOS}""",
    ),
    15: (
        "Lux Rentals, new car, no new photos yet",
        """Hi,

When Lux adds a car, it either waits for a shoot or goes up with a quick shop photo.

If you have any photo of that car, Shoturo can turn it into a listing photo so it doesn't have to wait.""",
    ),
    16: (
        "mph club photos",
        """Hi,

mph club is the cars. Listing photos taken in the parking area show the parking area.

A regular photo of the mph car is enough. Shoturo cleans the background.""",
    ),
    17: (
        "iRent photos",
        """Hi iRent,

There are a lot of rental sites in Miami. If the first photo looks like a generic lot, people don't remember it's iRent.

Shoturo takes your photo of the iRent car and cleans the background so the listing is that car.""",
    ),
    18: (
        "Flo photos after a return",
        f"""Hi Flo,

Some cars only have the photo from the last return. That's the real car. It just isn't a great listing photo.

Shoturo can use that return photo and clean the background.

Miami host with 15 cars: {CARLOS}""",
    ),
    19: (
        "New car in the inbox, no listing photos yet",
        """Hi,

Sometimes the car is ready before the photos are. The listing waits, or it goes up with a rushed shot.

If there's a photo of that car on a phone, Shoturo can make the listing from it.""",
    ),
    20: (
        "Miami VIP Exotics photos",
        """Hi,

The site is selling Miami / the beach. The photos are often taken where you store the cars.

Shoturo takes your photo of the real car and cleans the background for the listing.""",
    ),
    21: (
        "Unique Exotics photos",
        """Hi Unique,

A lot of shops around you use the same kind of lot photo. Hard to look unique that way.

Your photo of the Unique car, with Shoturo on the background, is a simple fix.""",
    ),
    22: (
        "OZ-Miami photos",
        """Hi OZ,

OZ photographs cars between jobs, where the cars actually sit. Fine for ops. Weak on a website.

Shoturo takes that OZ photo and makes a cleaner listing photo of the same car.""",
    ),
    23: (
        "305 Rent A Car photos",
        """Hi,

You shoot the cars where they park. Makes sense. Other shops already clean those photos up before they post.

Shoturo can do that with a normal 305 / MIA Auto photo of the car.""",
    ),
    24: (
        "Fotos de MEX en Aventura",
        f"""Hola,

En Aventura las fotos salen del lugar donde entregan el carro. El cliente ve eso primero.

Con esa misma foto, Shoturo deja el carro de MEX y limpia el fondo del anuncio.

Un host en Miami con 15 autos en Turo: {CARLOS}""",
    ),
    25: (
        "Colusa photos",
        """Hi COLRAC,

At a busy desk, photos happen between customers. That's the photo that ends up on the site.

Shoturo can take that Colusa photo of the car and clean the background for colrac.com.""",
    ),
    26: (
        "United Miami website photos",
        """Hi,

If the main photo on the site is a quick lot shot, United looks smaller than it is.

A photo of the United car is enough. Shoturo cleans the background.""",
    ),
    27: (
        "HDC photos",
        """Hi HDC,

People look at the first photo, then they call. A messy lot photo doesn't help that call.

Shoturo starts from your HDC photo of the car and cleans the background.""",
    ),
    28: (
        "Boutique Cars photos",
        """Hi,

Boutique means one car at a time. Shop photos with other cars in the back don't feel like that.

One photo of the Boutique Cars Miami car is enough. Shoturo cleans the background.""",
    ),
    29: (
        "Miami Life Cars photos",
        """Hi MLC,

The site talks about a lifestyle. The photos are often just the street or the lot where the car was.

Shoturo takes your Miami Life Cars photo and cleans the background.""",
    ),
    30: (
        "Rushing photos after a return",
        f"""Hi Rushing,

If a car comes back at night and has to be live in the morning, Turo gets the return photo.

That's the real car. Shoturo can turn it into a cleaner listing photo.

Carlos does this with 15 cars in Miami: {CARLOS}""",
    ),
    31: (
        "NexGen Luxe photos",
        """Hi NexGen,

The name is NexGen Luxe. Shop photos can make the cars look like any other lot.

Shoturo takes your photo of the NexGen car and cleans the background.""",
    ),
    32: (
        "Sunset Exotics photos",
        """Hi,

Most shops shoot cars in the lot during the day. That's the photo guests get.

You don't need a perfect time of day. A normal photo of the Sunset car is enough for Shoturo to clean the background.""",
    ),
    33: (
        "Kristin, Lou La Vie photos",
        """Hi Kristin,

Lou La Vie is a specific shop. A generic lot photo doesn't match that.

If you have a photo of the Lou La Vie car, Shoturo can clean the background for the listing.""",
    ),
    34: (
        "Miami Exotic Cars photos",
        """Hi,

People google Miami Exotic Cars, then they look at the first picture. If that picture is a quick parking shot, that's all they remember.

Shoturo takes your photo of that car and cleans the background.""",
    ),
    35: (
        "AGEMBRAND photos",
        """Hi,

AGEMBRAND looks like a brand. Then a quick ops photo goes on the site.

That photo still has the real car. Shoturo can clean the background so it fits the rest.""",
    ),
    36: (
        "I95 Exotics photos",
        """Hi I95,

Pickup photos are for getting the car out. They're not great listing photos.

Shoturo can use that I95 photo of the real car and clean the background.""",
    ),
    37: (
        "Eddy, Archie's listing photos",
        f"""Eddy,

You see the cars every day, so the Turo photo is often just the last shot you took. Either the listing waits, or that shot goes up.

If the car is in the photo, Shoturo can make a cleaner Turo photo.

Miami host with 15 cars: {CARLOS}""",
    ),
    38: (
        "WS Auto photos",
        """Hi WS,

A lot of shops in that part of Miami use the same kind of lot photo. Easy to scroll past.

If you have a photo of the WS car, Shoturo can clean the background.""",
    ),
    39: (
        "Jason, Rovou photos",
        """Jason,

If a Rovou photo isn't one you'd send a client, and it's still on the site, the site feels unfinished.

If it's the real car, Shoturo can make a cleaner version of that photo.""",
    ),
    40: (
        "Alpha Exotics photos",
        """Hi Alpha,

Photos land in Gmail. The first photo is what people click. A rushed shot of a good car still loses the click.

Shoturo can take that Alpha photo and clean the background.""",
    ),
    41: (
        "VIP Miami Auto photos",
        """Hi,

When you need a car live today, the photo is whatever you can take right now. Then people ask if the car looks like the listing.

Shoturo uses that same photo of the real car and cleans the background.""",
    ),
    42: (
        "Drive Autohouse photos",
        """Hi Drive Autohouse,

Sales and rental share photos, so the first photo of a car often stays up for a long time.

Shoturo can take that photo of the Drive Autohouse car and clean the background.""",
    ),
    43: (
        "Liv Exotic photos",
        """Hi Liv,

On a small site, the photos are the whole brand. If one listing looks worse, people notice.

If that listing still has the Liv car in the photo, Shoturo can clean the background.""",
    ),
    44: (
        "Apex Exotics photos",
        """Hi Apex,

In South Florida a lot of cars get photographed on a regular street or lot. That's what ends up on the listing.

Shoturo takes your Apex photo of the car and cleans the background.""",
    ),
    45: (
        "Flex Exotics photos",
        """Hi Flex,

The shop grew. Some photos on the site are still old lot shots.

A current photo of the Flex car is enough. Shoturo cleans the background.""",
    ),
    46: (
        "Velocity listing photos",
        f"""Hi Velocity,

You're careful with licenses and insurance. Listing photos are often still just shop photos, and in LA people compare those first.

Shoturo takes your photo of the Velocity car and cleans the background.

Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    47: (
        "777 photos in LA and Vegas",
        """Hi 777,

You have LA and Vegas. Photos get taken in whichever city the car is in, so the two sites can look different.

One photo of the 777 car, through Shoturo, is a cleaner listing for both.""",
    ),
    48: (
        "DT Exotics photos",
        """Hi DT,

You rent cars in Las Vegas. The photos are usually taken where you keep the cars, not where people imagine driving.

Shoturo takes your DT photo of the real car and cleans the background.""",
    ),
    49: (
        "VSSR photos",
        """Hi VSSR,

The desk runs late. The website photos don't always keep up.

Whatever photo you can get of that VSSR car, Shoturo can turn into a cleaner listing photo.""",
    ),
    50: (
        "LVC photos people ask for",
        """Hi LVC,

Someone asks for pics. You send what you have, usually a parking-lot shot.

That's the LVC car. Shoturo can clean the background so the pic is easier to send.""",
    ),
    51: (
        "Gotham fleet photos",
        f"""Hi Gotham,

When a car is added, the first photo on the site is often a delivery or lot shot.

That's the real Gotham car. Shoturo can make a cleaner fleet photo from it.

Miami host, 15 Turo cars: {CARLOS}""",
    ),
    52: (
        "AAXOTICS photos from different places",
        """Hi AAXOTICS,

Cars sit in different places depending on the week. The website still has to look like one company.

Whatever photo you have of the AAXOTICS car, Shoturo can clean the background so it fits the rest.""",
    ),
    53: (
        "Modus photos",
        """Hi Modus,

Some weeks the car is a supercar and the photo still looks like a regular pickup photo.

Shoturo takes that Modus photo of the real car and cleans the background.""",
    ),
    54: (
        "Royal International photos at MCO",
        f"""Hi,

You drop cars at the airport and hotels. The easy photo is from the drop-off. That's what can end up on the site.

Shoturo takes that Royal International photo of the car and cleans the background.

Miami Turo host with 15 cars: {CARLOS}""",
    ),
    55: (
        "Axel car photos",
        """Hi Axel,

You also do jets and yachts. The car photos have to hold up next to that.

A regular photo of the Axel car is enough. Shoturo cleans the background.""",
    ),
    56: (
        "CHI Exotic photos next to the prices",
        """Hi CHI Exotic,

You show prices next to photos. If the photo is a quick phone shot, the price looks worse too.

Shoturo can take the CHI car photo on your phone and clean the background.""",
    ),
    57: (
        "Royal Exotics Houston photos",
        """Hi,

People compare Houston and Dallas shops by the photos. A lot shot doesn't help.

Shoturo takes your Royal Exotics photo of the car and cleans the background.""",
    ),
    58: (
        "Pacific Luxe photos",
        f"""Hi,

Pacific Luxe is a small fleet. Shop or driveway photos don't match that.

A photo of the Pacific Luxe car is enough. Shoturo cleans the background.

Miami host with 15 Turo cars: {CARLOS}""",
    ),
    59: (
        "MTB photos",
        """Hi MTB,

You're a real shop. Photos happen when there's a gap in the day. That's the photo that goes public.

Shoturo can take that MTB photo of the car and clean the background.""",
    ),
    60: (
        "Roma photos for a quote",
        """Hi Roma,

Someone wants pics of a car. You send what you have from the shop.

That's Roma's car. Shoturo can clean the background on that photo.""",
    ),
    61: (
        "Apex Scottsdale photos",
        """Hi Apex,

You photograph cars when they're free, often in the middle of the day or after a return.

Both are the real Apex car. Shoturo can clean the background for the listing.""",
    ),
    62: (
        "Vertex quote photos",
        """Hi Vertex,

The same few photos go out with quotes. If other cars are in the shot, you're sending the lot.

Shoturo can clean those Vertex photos so the quote is that car.""",
    ),
    63: (
        "Elite Tampa photos",
        """Hi Elite,

A car has to go on the site before the weekend. The photo you have is whatever you took at the shop.

That's the Elite car. Shoturo can clean the background so it can go up now.""",
    ),
    64: (
        "Seattle Exotic photos",
        f"""Hi,

Seattle light isn't LA. You still post cars. The photos are often just where the car sits that day.

A photo of the Seattle Exotic car plus Shoturo is a cleaner listing.

Miami host with 15 Turo cars: {CARLOS}""",
    ),
    65: (
        "SD Exotic car photos",
        """Hi SD Exotic,

You also do yachts. Car photos can get less time.

If you have a photo of the SD Exotic car, Shoturo can clean the background.""",
    ),
    66: (
        "Rent Exotics photos",
        """Hi,

You're in La Jolla. The photos are still often a quick shot from the last return.

That's the Rent Exotics car. Shoturo can clean the background.""",
    ),
    67: (
        "Pablo, hosts who list when you're in another city",
        f"""Pablo,

You shoot in Tampa, Miami, and Phoenix. A host adds a car when you're in another city. They still list it, usually with a phone photo from the driveway.

Shoturo is for that photo: their real car, cleaner background.

A Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    68: (
        "Kenneth, hosts who list without a shoot",
        """Kenneth,

You're a Turo photographer. Some hosts still list a car this week without booking you. That listing sits next to the cars you already shot.

Shoturo is for their phone photo of the real car.""",
    ),
    69: (
        "Cyrus, leftover Turo listings",
        """Cyrus,

Hosts have your email. Some still list without a shoot. Those listings show up in the same search as your work.

Shoturo is for those leftover phone photos of their car.""",
    ),
    70: (
        "Chris, hosts who list tonight",
        """Chris,

Some hosts will list tonight with whatever photo they have.

Shoturo is for that photo of their car, so Turo isn't just the driveway.""",
    ),
    71: (
        "Ed, iPhone photos already on Turo",
        """Ed,

They send an iPhone shot after the car is already live. Next week's shoot doesn't fix this week's listing.

Shoturo is for this week's photo of their car.""",
    ),
    72: (
        "Shawn, you're booked Saturday",
        """Shawn,

A host adds a car. You're booked Saturday. They still need it live.

Shoturo is for the photo they have now, until they can shoot with you.""",
    ),
    73: (
        "Yasar, please fix this, I already listed it",
        """Yasar,

"Please fix this, I already listed it" means the car is live with a bad photo. They want a rescue on a file you didn't shoot.

Shoturo is for that photo of their car.""",
    ),
    74: (
        "Bernice, hosts who publish anyway",
        """Bernice,

Hosts who book you will keep booking you. Hosts who publish anyway still show up in the same search.

Shoturo is for the photo they were going to publish.""",
    ),
    75: (
        "Chase, the other listing is a phone photo",
        """Chase,

The other listing next to yours is often just a phone photo, live.

Shoturo is for that phone photo of their car.""",
    ),
    76: (
        "Ed Serecky, they list anyway",
        """Ed,

Some hosts wait for you. Some list anyway.

Shoturo is for the photo the second group already has.""",
    ),
    77: (
        "Erik, Texas hosts and driveway photos",
        """Erik,

Texas hosts add cars a lot and often shoot them in the driveway, then ask you to fix it.

Shoturo is for that driveway photo of their car.""",
    ),
    78: (
        "Raymond, iPhone photos to the studio inbox",
        """Raymond,

The studio inbox still gets iPhone photos at night, car already live.

Shoturo is for those photos of their car.""",
    ),
    79: (
        "Antoni, they need it live tonight",
        """Antoni,

If the car has to be live tonight, they publish the photo they have.

Shoturo is for that photo of their car.""",
    ),
    80: (
        "Tom, driveway listings next to your shoot",
        """Tom,

Search puts a quick driveway listing next to a car you actually shot.

If they have a photo of their car, Shoturo can clean it up so that listing isn't just the driveway.""",
    ),
    81: (
        "Guido, leftovers while you're booked",
        """Guido,

When you're booked, other hosts still list. Those listings sit in the same search.

Shoturo is for their phone photo of the car.""",
    ),
    82: (
        "Carlos Ramos, Miami hosts listing from a garage",
        f"""Carlos,

Miami hosts often photograph cars in a garage and go live. You shoot in that same city.

Shoturo is for that garage photo of their car.

A Miami host with 15 cars: {CARLOS}""",
    ),
    83: (
        "Brook, week one before the shoot",
        """Brook,

If they list first and shoot later, week one is the phone photos. That's when people click.

Shoturo is for those photos of their car.""",
    ),
    84: (
        "Jimin, noon driveway photos",
        """Jimin,

A quick noon photo in the driveway still goes live next to your work.

Shoturo is for that photo of their car.""",
    ),
    85: (
        "John, after the listing is already up",
        """John,

Sometimes the studio only hears after the listing is already up with weak photos.

Shoturo is for those first photos of their car.""",
    ),
    86: (
        "Pablo, the city you're not in",
        """Pablo,

Tampa, Miami, Phoenix. They list in the city you're not in this week. They have a phone photo.

Shoturo is for that photo of their car.""",
    ),
    87: (
        "Evan, they skip photos until it doesn't book",
        """Evan,

Some hosts skip a shoot, list anyway, then worry about photos when it doesn't book. By then the listing is already those photos.

Shoturo is for that photo of their car.""",
    ),
    88: (
        "Tomas, they used the photo anyway",
        """Tomas,

You told them not to use a photo. They used it. It's on Turo.

Shoturo can make a listing from another photo of the same car.""",
    ),
    89: (
        "Dave, they list this week without a shoot",
        """Dave,

Some hosts won't book this week and will still list.

Shoturo is for the photo they have of their car.""",
    ),
    90: (
        "Jahshua, can you make this iPhone photo work",
        """Jahshua,

"Can you make this work" on an iPhone photo is usually a live listing you didn't shoot.

Shoturo is for that iPhone photo of their car.""",
    ),
    91: (
        "Jed, files you didn't shoot",
        """Jed,

Shooting is one job. Fixing a live listing with files you didn't make is another.

Shoturo is for those files of their car.""",
    ),
    92: (
        "Sid, two photos, already the gallery",
        """Sid,

Sometimes the whole Turo gallery is two phone photos. That still shows up next to a real shoot.

Shoturo can clean those photos of their car.""",
    ),
    93: (
        "Katie, the first gallery",
        """Katie,

If they list before they book you, the first gallery isn't yours. That's the one people click.

Shoturo is for the photos they already have of the car.""",
    ),
    94: (
        "Timothy, live before production",
        """Timothy,

The car has to be live. A shoot isn't booked yet. Live becomes a quick phone photo.

Shoturo is for that photo of their car.""",
    ),
    95: (
        "Ryan, garage listings in search",
        """Ryan,

A garage listing in search sits next to yours.

Shoturo is for that photo of their car.""",
    ),
    96: (
        "Amanda, listed last night",
        """Amanda,

They listed last night with phone photos. They're not waiting on a session.

Those photos still have the car. Shoturo can clean the background.""",
    ),
    97: (
        "Jeremy, they will publish anyway",
        """Jeremy,

They will publish without you. Right now that's usually a driveway photo next to your work.

Shoturo is for that photo of their car.""",
    ),
    98: (
        "Jessica, week one",
        """Jessica,

If they list first, week one isn't your shoot yet. Week one is still what people see.

Shoturo is for the photos they already have of the car.""",
    ),
    99: (
        "Mohammad, leftovers in SNK's market",
        """Mohammad,

If SNK already shoots the market, other hosts still list without a shoot. Those listings sit next to SNK work.

Shoturo is for their photo of the car.""",
    ),
    100: (
        "Rod, they are going to post",
        """Rod,

Hosts who won't wait are going to post. Right now that's often a garage photo next to cars you shot.

Shoturo is for their photo of the real car.""",
    ),
}

INVENTED = re.compile(
    r"\b(cones?|dumpster|civic|trash cans?|mailbox|porte-cochere|crime scene|bachelor|teaneck|west loop)\b",
    re.I,
)
SELL = re.compile(
    r"paid credits|no subscription|on your dime|demo call|hop on a|would you pay|buy credits|complimentary|I am not offering|no free|founder rate",
    re.I,
)
SLOP = re.compile(
    r"hope this (email )?finds you|I('d| would) love to|game-?chang|unlock your|leverage |circling back|just following up|as an AI|delve |elevate your|we're excited|synergy|cutting-edge|circle back",
    re.I,
)


def write_readable_md(rows: list[dict]) -> None:
    parts = [
        "# 100 emails (como se envían)\n",
        "Un bloque por contacto: para, asunto, mensaje.\n",
    ]
    for r in rows:
        parts.append(f"## {r['id']}. {r['name']}\n")
        parts.append(f"**Para:** {r['email']}  \n**Asunto:** {r['subject']}\n")
        parts.append("```")
        parts.append(r["body"].strip())
        parts.append("```\n")
    OUT_MD.write_text("\n".join(parts), encoding="utf-8")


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
        if "Shoturo" not in body:
            raise SystemExit(f"missing Shoturo id={i}")
        blob = subj + "\n" + body
        if INVENTED.search(blob):
            raise SystemExit(f"invented detail id={i}: {INVENTED.search(blob)}")
        if SELL.search(blob):
            raise SystemExit(f"sell-voice id={i}")
        if SLOP.search(blob):
            raise SystemExit(f"slop id={i}")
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
    heads = [b[:55] for b in bodies]
    if len(set(heads)) != 100:
        raise SystemExit("duplicate body openings")

    carlos_ids = [r["id"] for r in rows if "27374628" in r["body"]]
    print(f"wrote {len(rows)} Carlos={carlos_ids}")
    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    write_readable_md(rows)


if __name__ == "__main__":
    main()
